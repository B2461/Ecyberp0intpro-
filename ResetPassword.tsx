import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { auth } from '../firebase';
import { Eye, EyeOff, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const oobCode = searchParams.get('oobCode');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [notification, setNotification] = useState<{ type: 'error' | 'success', message: string } | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!oobCode) {
      setNotification({ type: 'error', message: 'INVALID OR MISSING RESET CODE.' });
      setIsVerifying(false);
      return;
    }

    verifyPasswordResetCode(auth, oobCode)
      .then((email) => {
        setEmail(email);
        setIsVerifying(false);
      })
      .catch((error) => {
        setNotification({ type: 'error', message: 'INVALID OR EXPIRED RESET CODE. PLEASE REQUEST A NEW ONE.' });
        setIsVerifying(false);
      });
  }, [oobCode]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oobCode) return;

    if (password !== confirmPassword) {
      setNotification({ type: 'error', message: 'PASSWORDS DO NOT MATCH.' });
      return;
    }

    if (password.length < 6) {
      setNotification({ type: 'error', message: 'PASSWORD MUST BE AT LEAST 6 CHARACTERS.' });
      return;
    }

    try {
      setIsLoading(true);
      await confirmPasswordReset(auth, oobCode, password);
      setNotification({ type: 'success', message: 'PASSWORD HAS BEEN RESET SUCCESSFULLY. YOU CAN NOW LOGIN.' });
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error: any) {
      setNotification({ type: 'error', message: error.message?.toUpperCase() || 'FAILED TO RESET PASSWORD.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-[#0f1014] flex flex-col items-center justify-center p-4 font-hand">
        <Loader2 className="w-8 h-8 text-[#b829ff] animate-spin" />
        <p className="text-zinc-400 mt-4 tracking-widest uppercase">VERIFYING LINK...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1014] flex flex-col items-center justify-center p-4 font-hand pt-20">
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 bg-[#10b981] rounded-2xl flex items-center justify-center mb-3">
          <ShieldCheck className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-white text-2xl tracking-wider font-bold">SECUREDOC</h1>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md bg-[#16161e] rounded-[2rem] border border-zinc-800/50 overflow-hidden shadow-2xl pb-6">
        <div className="p-6 sm:p-8">
          {/* Notification Banner */}
          <AnimatePresence mode="wait">
            {notification && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mb-6 p-4 rounded-xl border ${notification.type === 'error' ? 'bg-[#3a1c1c] border-[#5c2b2b]' : 'bg-[#1c3a24] border-[#2b5c36]'}`}
              >
                <div className="flex gap-3">
                  <AlertCircle className={`w-5 h-5 shrink-0 mt-0.5 ${notification.type === 'error' ? 'text-[#ef4444]' : 'text-[#10b981]'}`} />
                  <div>
                    <h3 className={`text-sm font-bold tracking-wide uppercase ${notification.type === 'error' ? 'text-[#ef4444]' : 'text-[#10b981]'}`}>
                      {notification.type === 'error' ? 'ERROR' : 'SUCCESS'}
                    </h3>
                    <p className={`text-xs mt-1 uppercase leading-relaxed ${notification.type === 'error' ? 'text-[#ef4444]/90' : 'text-[#10b981]/90'}`}>
                      {notification.message}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Title */}
          <h2 className="text-white text-2xl text-center font-bold tracking-widest mb-2 uppercase">
            SET NEW PASSWORD
          </h2>
          {email && (
            <p className="text-zinc-400 text-center text-sm mb-6 uppercase tracking-wider">
              FOR {email}
            </p>
          )}

          {/* Form */}
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="NEW PASSWORD"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={!oobCode || notification?.type === 'success'}
                className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 pr-12 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={!oobCode || notification?.type === 'success'}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white transition-colors disabled:opacity-50"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="CONFIRM NEW PASSWORD"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={!oobCode || notification?.type === 'success'}
                className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 pr-12 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={!oobCode || notification?.type === 'success'}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white transition-colors disabled:opacity-50"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading || !oobCode || notification?.type === 'success'}
              className="w-full py-4 bg-[#b829ff] hover:bg-[#a819ef] text-white font-bold rounded-full transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-8 text-lg tracking-widest uppercase"
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                'RESET PASSWORD'
              )}
            </button>

            <div className="text-center mt-6">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors uppercase tracking-widest"
              >
                BACK TO LOGIN
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-4 pb-4 text-center space-y-3">
          <p className="text-[10px] text-zinc-600 tracking-[0.2em] uppercase">ENCRYPTED END-TO-END</p>
          <div className="flex justify-center gap-6 text-[10px] text-zinc-600 tracking-[0.2em] uppercase">
            <span>TERMS</span>
            <span>PRIVACY</span>
          </div>
        </div>
      </div>
      
      <p className="mt-8 text-[10px] text-zinc-700 tracking-[0.2em] uppercase">SECURE ENVIRONMENT V2.1.0</p>
    </div>
  );
};
