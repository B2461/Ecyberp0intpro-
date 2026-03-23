import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { XCircle } from 'lucide-react';
import { useThemeStore, useAuthStore } from './store';

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (address: any) => void;
  productName: string;
}

export const AddressModal: React.FC<AddressModalProps> = ({ isOpen, onClose, onSubmit, productName }) => {
  const { isDarkMode } = useThemeStore();
  const { user } = useAuthStore();
  const [address, setAddress] = useState({
    name: '',
    phone: '',
    address: '',
    state: '',
    city: '',
    pincode: '',
    nearbyFamousPlace: ''
  });

  useEffect(() => {
    if (isOpen && user) {
      setAddress({
        name: user.fullName || '',
        phone: user.phoneNumber || '',
        address: user.address || '',
        state: user.state || '',
        city: user.city || '',
        pincode: user.pincode || '',
        nearbyFamousPlace: user.nearbyFamousPlace || ''
      });
    }
  }, [isOpen, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(address);
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className={`relative w-full max-w-md p-6 sm:p-8 rounded-3xl border my-8 ${isDarkMode ? 'bg-[#1a1a1a] border-emerald-500/20' : 'bg-white border-gray-100 shadow-xl'}`}
        onClick={e => e.stopPropagation()}
      >
        <h2 className={`text-2xl font-bold mb-2 text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>Shipping Details</h2>
        <p className={`text-center text-sm mb-6 font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>For product: <span className="font-bold text-emerald-500">{productName}</span></p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Full Name</label>
            <input type="text" name="name" value={address.name} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
          </div>
          
          <div>
            <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Phone Number</label>
            <input type="text" name="phone" value={address.phone} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
          </div>
          
          <div>
            <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Full Address</label>
            <textarea name="address" value={address.address} onChange={handleChange} rows={3} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium resize-none ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>State</label>
              <input type="text" name="state" value={address.state} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
            </div>
            <div>
              <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>City</label>
              <input type="text" name="city" value={address.city} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Pincode</label>
              <input type="text" name="pincode" value={address.pincode} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
            </div>
            <div>
              <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Nearby Famous Place</label>
              <input type="text" name="nearbyFamousPlace" value={address.nearbyFamousPlace} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-6">
            <button 
              type="button" 
              onClick={onClose}
              className={`w-full py-4 rounded-xl font-bold transition-all ${isDarkMode ? 'bg-[#2a2a2a] text-white hover:bg-[#333]' : 'bg-gray-200 text-black hover:bg-gray-300'}`}
            >
              CANCEL
            </button>
            <button 
              type="submit" 
              className={`w-full py-4 rounded-xl font-bold transition-all ${isDarkMode ? 'bg-[#00d26a] text-black hover:bg-[#00e676]' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
            >
              SAVE CHANGES
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
