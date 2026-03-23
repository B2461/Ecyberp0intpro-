import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useAuthStore } from '../store';
import { Eye, EyeOff, Loader2, AlertCircle, ShieldCheck, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type ViewState = 'login' | 'signup' | 'forgot-password';

export const Auth = () => {
  const [view, setView] = useState<ViewState>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [notification, setNotification] = useState<{ type: 'error' | 'success', message: string } | null>(null);
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [nearbyFamousPlace, setNearbyFamousPlace] = useState('');

  const [isAppLoading, setIsAppLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsAppLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const clearForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setPhoneNumber('');
    setAddress('');
    setState('');
    setCity('');
    setPincode('');
    setNearbyFamousPlace('');
    setNotification(null);
  };

  const handleTabSwitch = (newView: ViewState) => {
    setView(newView);
    clearForm();
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setNotification({ type: 'error', message: 'PLEASE ENTER YOUR EMAIL ADDRESS FIRST.' });
      return;
    }
    try {
      setIsLoading(true);
      await sendPasswordResetEmail(auth, email);
      setNotification({ type: 'success', message: `SUCCESS: RESET EMAIL SENT TO ${email.toUpperCase()}. PLEASE CHECK YOUR SPAM FOLDER IF YOU DON'T SEE IT IN 2 MINUTES.` });
      setView('login');
    } catch (error: any) {
      setNotification({ type: 'error', message: error.message?.toUpperCase() || 'FAILED TO SEND RESET EMAIL.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setNotification(null);

    try {
      if (view === 'login') {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const token = await userCredential.user.getIdToken();
        navigate('/');
      } else if (view === 'signup') {
        if (password !== confirmPassword) {
          throw new Error('PASSWORDS DO NOT MATCH.');
        }
        if (!/^\d{10}$/.test(phoneNumber)) {
          throw new Error('PHONE NUMBER MUST BE EXACTLY 10 DIGITS.');
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const token = await user.getIdToken();

        const isAdmin = email.toLowerCase() === 'bp9305968@gmail.com';
        const newProfile = {
          fullName,
          email,
          phoneNumber,
          address,
          state,
          city,
          pincode,
          nearbyFamousPlace,
          photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}`,
          userId: user.uid,
          role: isAdmin ? 'admin' : 'user',
          updatedAt: new Date().toISOString()
        };

        await setDoc(doc(db, 'profiles', user.uid), newProfile);
        
        setAuth({
          id: user.uid,
          ...newProfile
        }, token);

        navigate('/');
      }
    } catch (error: any) {
      if (view === 'login') {
        setNotification({ type: 'error', message: "INVALID EMAIL OR PASSWORD. IF YOU DON'T HAVE AN ACCOUNT, PLEASE SIGN UP FIRST." });
      } else {
        setNotification({ type: 'error', message: error.message?.toUpperCase() || 'AUTHENTICATION FAILED.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isAppLoading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1014]"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-[#10b981] rounded-3xl flex items-center justify-center mb-6 shadow-lg shadow-[#10b981]/20">
                <ShieldCheck className="w-10 h-10 text-white" />
              </div>
              <div className="h-2 w-48 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-[#b829ff]"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-[#0f1014] flex flex-col items-center justify-center p-4 font-hand pt-20">
        {/* Main Card */}
        <div className="w-full max-w-[320px] bg-[#16161e] rounded-[1.5rem] border border-zinc-800/50 overflow-hidden shadow-2xl pb-4">
        
        {/* Header Icon & Title */}
        <div className="flex flex-col items-center pt-8 pb-6">
          <div className="w-12 h-12 bg-[#10b981] rounded-2xl flex items-center justify-center mb-3 shadow-lg shadow-[#10b981]/20">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-white text-xl font-bold tracking-widest uppercase">E CYBER POINT</h1>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-zinc-800/50 w-full">
          <button 
            type="button"
            onClick={() => handleTabSwitch('login')}
            className={`flex-1 py-4 text-xs font-bold tracking-widest transition-colors relative flex items-center justify-center ${view === 'login' || view === 'forgot-password' ? 'text-white' : 'text-zinc-600'}`}
          >
            LOGIN
            {(view === 'login' || view === 'forgot-password') && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#b829ff]" />}
          </button>
          <button 
            type="button"
            onClick={() => handleTabSwitch('signup')}
            className={`flex-1 py-4 text-xs font-bold tracking-widest transition-colors relative flex items-center justify-center ${view === 'signup' ? 'text-white' : 'text-zinc-600'}`}
          >
            SIGN UP
            {view === 'signup' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#b829ff]" />}
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {/* Notification Banner */}
          <AnimatePresence mode="wait">
            {notification && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mb-6 p-4 rounded-xl border ${notification.type === 'error' ? 'bg-[#3a1c1c] border-[#5c2b2b]' : 'bg-[#3a1c1c] border-[#5c2b2b]'}`}
              >
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-[#ef4444] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-[#ef4444] text-sm font-bold tracking-wide uppercase">AUTHENTICATION ISSUE</h3>
                    <p className="text-[#ef4444]/90 text-xs mt-1 uppercase leading-relaxed">
                      {notification.message}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Yellow Info Banner (Only on Login) */}
          {view === 'login' && (
            <div className="mb-8 p-4 bg-[#2a2416] border border-[#4a3f26] rounded-xl flex gap-3">
              <span className="text-xl">👋</span>
              <div>
                <h3 className="text-[#facc15] text-sm font-bold">नये यूजर हैं?</h3>
                <p className="text-zinc-300 text-xs mt-1">सीधे लॉगिन न करें। अगर आपका खाता नहीं है, तो पहले <button type="button" onClick={() => handleTabSwitch('signup')} className="text-[#facc15] underline underline-offset-2">नया खाता (SIGN UP) करे</button></p>
              </div>
            </div>
          )}

          {/* Sign Up Banner */}
          {view === 'signup' && (
            <div className="mb-6 p-3 bg-[#062c19] border border-[#0f5132] rounded-xl text-center">
              <p className="text-[#10b981] text-xs font-bold uppercase tracking-wider">REGISTER BY FILLING YOUR DETAILS HERE</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={view === 'forgot-password' ? handleForgotPassword : handleAuth} className="space-y-4">
            
            {view === 'signup' && (
              <>
                <input
                  type="text"
                  placeholder="FULL NAME"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                />
                <input
                  type="email"
                  placeholder="EMAIL"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                />
                <input
                  type="tel"
                  placeholder="10-DIGIT PHONE NUMBER"
                  required
                  pattern="\d{10}"
                  title="Phone number must be exactly 10 digits"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                />
                <input
                  type="text"
                  placeholder="FULL ADDRESS"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="STATE"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                  />
                  <input
                    type="text"
                    placeholder="CITY"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="PINCODE"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                  />
                  <input
                    type="text"
                    placeholder="NEARBY FAMOUS PLACE"
                    required
                    value={nearbyFamousPlace}
                    onChange={(e) => setNearbyFamousPlace(e.target.value)}
                    className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                  />
                </div>
              </>
            )}

            {view === 'login' && (
              <input
                type="email"
                placeholder="EMAIL"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
              />
            )}

            {view === 'forgot-password' && (
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  type="email"
                  placeholder="EMAIL"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 pl-12 pr-5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                />
              </div>
            )}

            {view !== 'forgot-password' && (
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="PASSWORD"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 pr-12 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            )}

            {view === 'signup' && (
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="CONFIRM PASSWORD"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#1e1e24] border border-zinc-800 rounded-xl py-4 px-5 pr-12 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b829ff] transition-colors uppercase text-sm tracking-wider"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-[#b829ff] hover:bg-[#a819ef] text-white font-bold rounded-full transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-8 text-lg tracking-widest uppercase"
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                view === 'login' ? 'LOGIN' : view === 'signup' ? 'SIGN UP' : 'SEND RESET LINK'
              )}
            </button>

            {view === 'login' && (
              <div className="text-center mt-6">
                <button
                  type="button"
                  onClick={() => handleTabSwitch('forgot-password')}
                  className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors uppercase tracking-widest"
                >
                  FORGOT PASSWORD?
                </button>
              </div>
            )}

            {view === 'forgot-password' && (
              <div className="text-center mt-6">
                <button
                  type="button"
                  onClick={() => handleTabSwitch('login')}
                  className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors uppercase tracking-widest"
                >
                  BACK TO LOGIN
                </button>
              </div>
            )}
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
    </>
  );
};
