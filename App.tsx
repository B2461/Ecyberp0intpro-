import React, { useState, useEffect } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useNavigate, 
  useLocation,
  Navigate,
  useSearchParams
} from 'react-router-dom';
import { 
  Briefcase, 
  ClipboardList, 
  ShoppingCart,
  User, 
  Search, 
  Bell, 
  Menu, 
  Sun, 
  Moon, 
  LogOut,
  ChevronRight,
  Plus,
  Trash2,
  Package,
  CheckCircle,
  Clock,
  XCircle,
  LayoutDashboard,
  Settings,
  Smartphone,
  CreditCard,
  FileText,
  Car,
  UserCheck,
  IndianRupee,
  Users,
  ExternalLink,
  Headphones,
  MessageCircle,
  Truck,
  ShieldCheck,
  Percent,
  RefreshCw,
  Shield,
  Zap,
  Heart,
  Star,
  Wrench,
  Globe,
  Tag,
  Phone,
  Home as HomeIcon,
  Book,
  Activity,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Linkedin,
  Github,
  Info,
  Share2,
  MapPin,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore, useThemeStore, useSocialStore, useOrderStore } from './store';
import toast, { Toaster } from 'react-hot-toast';
import { AddressModal } from './AddressModal';
import { Auth } from './components/Auth';
import { ResetPassword } from './components/ResetPassword';

const safeParseJSON = (str: any, fallback: any = []) => {
  if (Array.isArray(str)) return str;
  if (typeof str === 'object' && str !== null) return str;
  try {
    return JSON.parse(str);
  } catch (e) {
    if (typeof str === 'string' && str.trim() !== '') {
      return [str];
    }
    return fallback;
  }
};
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  getDoc,
  setDoc,
  increment,
  writeBatch
} from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  onAuthStateChanged,
  updatePassword
} from 'firebase/auth';
import { db, auth } from './firebase';

// --- Utilities ---
const getYoutubeId = (url: string) => {
  if (!url) return null;
  const regExp = /^.*(?:(?:youtu\.be\/|v\/|vi\/|u\/\w\/|embed\/|shorts\/|live\/)|(?:(?:watch)?\?v(?:i)?=|\&v(?:i)?=))([^#\&\?]{11}).*/;
  const match = url.match(regExp);
  return match ? match[1] : null;
};

const getYoutubeThumbnail = (url: string) => {
  const id = getYoutubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/maxresdefault.jpg` : null;
};

const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = e.target as HTMLImageElement;
  const currentSrc = target.src;
  if (currentSrc.includes('maxresdefault.jpg')) {
    target.src = currentSrc.replace('maxresdefault.jpg', 'hqdefault.jpg');
  } else if (currentSrc.includes('hqdefault.jpg')) {
    target.src = currentSrc.replace('hqdefault.jpg', 'mqdefault.jpg');
  } else if (!currentSrc.includes('picsum.photos')) {
    target.src = 'https://picsum.photos/seed/error/400/400';
  }
};

const getWhatsAppProductUrl = (baseUrl: string | undefined, product: any) => {
  if (!baseUrl) return '';
  const finalPrice = product.mrp - ((product.mrp * product.discount) / 100);
  const message = `Hi, I'm interested in this product:\n\n*${product.name}*\nPrice: ₹${finalPrice}\n\nPlease provide more details.`;
  const encodedMessage = encodeURIComponent(message);
  
  if (baseUrl.includes('api.whatsapp.com/send') || baseUrl.includes('wa.me')) {
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}text=${encodedMessage}`;
  }
  return baseUrl;
};

// --- Components ---

const Navbar = () => {
  const { isDarkMode, toggleTheme } = useThemeStore();
  const { user, logout } = useAuthStore();
  const { orderCount, setOrderCount } = useOrderStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!user) {
      setOrderCount(0);
      return;
    }
    const fetchPendingOrders = async () => {
      try {
        const q = query(collection(db, 'orders'), where('userId', '==', user.id), where('status', '==', 'pending'));
        const querySnapshot = await getDocs(q);
        setOrderCount(querySnapshot.docs.length);
      } catch (error) {
        console.error("Error fetching pending orders count:", error);
      }
    };
    fetchPendingOrders();
  }, [user, location.pathname, setOrderCount]);

  const navItems = [
    { label: 'Home', path: '/', icon: HomeIcon },
    { label: 'Services', path: '/services', icon: Briefcase },
    { label: 'Products', path: '/products', icon: Package },
    ...(user ? [
      { label: 'Orders', path: '/orders', badge: orderCount, icon: ShoppingCart },
      { label: 'Track Order', path: '/track-order', icon: MapPin },
      { label: 'Profile', path: '/profile', icon: User },
    ] : []),
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isDarkMode ? 'bg-black/90 border-b border-emerald-500/20' : 'bg-white/90 border-b border-gray-200'} backdrop-blur-md`}>
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2">
            <span className={`text-xl font-bold tracking-tighter ${isDarkMode ? 'text-white' : 'text-black'}`}>
              E-cyber-point
            </span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <div className="flex items-center gap-8 mr-4">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link 
                  key={item.path} 
                  to={item.path} 
                  className={`relative flex flex-col items-center gap-1 text-[10px] font-bold transition-colors ${isActive ? (isDarkMode ? 'text-emerald-400' : 'text-emerald-600') : (isDarkMode ? 'text-zinc-400 hover:text-white' : 'text-gray-600 hover:text-black')}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[8px] font-bold px-1 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
          <form onSubmit={handleSearch} className={`relative flex items-center px-3 py-1.5 rounded-full ${isDarkMode ? 'bg-zinc-900 border border-emerald-500/30' : 'bg-gray-100 border border-gray-300'}`}>
            <Search className={`w-5 h-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-900'}`} />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`bg-transparent border-none outline-none text-sm ml-2 w-48 font-bold ${isDarkMode ? 'text-white placeholder-gray-500' : 'text-black placeholder-gray-600'}`}
            />
          </form>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={() => setIsSearchOpen(!isSearchOpen)} 
            className="md:hidden p-2 rounded-full hover:bg-emerald-500/10 transition-colors"
          >
            <Search className={`w-6 h-6 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`} />
          </button>

          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-emerald-500/10 transition-colors">
            {isDarkMode ? <Sun className="w-6 h-6 text-emerald-400" /> : <Moon className="w-6 h-6 text-emerald-700" />}
          </button>
          
          {user && user.role === 'admin' && (
            <Link to="/admin-dashboard" className="p-2 rounded-full hover:bg-emerald-500/10 transition-colors">
              <LayoutDashboard className={`w-6 h-6 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`} />
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => { logout(); navigate('/login'); }} 
                className={`p-2 rounded-full hover:bg-red-500/10 transition-colors md:flex`}
              >
                <LogOut className="w-5 h-5 text-red-500" />
              </button>
            </div>
          ) : (
            <Link to="/login" className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${isDarkMode ? 'bg-emerald-500 text-black hover:bg-emerald-400' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}>
              Login
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Navigation Bar - Always Visible */}
      <div className={`md:hidden border-t ${isDarkMode ? 'bg-black/95 border-emerald-500/10' : 'bg-white/95 border-gray-100'}`}>
        <div className="flex items-center justify-between px-1 py-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`relative flex flex-col items-center gap-0.5 flex-1 min-w-0 transition-colors ${isActive ? (isDarkMode ? 'text-emerald-400' : 'text-emerald-600') : (isDarkMode ? 'text-zinc-400 hover:text-white' : 'text-gray-600 hover:text-black')}`}
              >
                <item.icon className="w-4 h-4" />
                <span className="text-[8px] font-bold truncate w-full text-center">{item.label}</span>
                {item.badge && item.badge > 0 ? (
                  <span className="absolute top-0 right-1/4 bg-red-500 text-white text-[7px] font-bold px-1 rounded-full">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Mobile Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`md:hidden overflow-hidden border-b ${isDarkMode ? 'bg-zinc-900 border-emerald-500/20' : 'bg-white border-gray-200'}`}
          >
            <form onSubmit={handleSearch} className="p-4">
              <div className={`flex items-center px-4 py-2 rounded-xl ${isDarkMode ? 'bg-black border border-emerald-500/30' : 'bg-gray-100 border border-gray-300'}`}>
                <Search className={`w-4 h-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-700'}`} />
                <input 
                  type="text" 
                  autoFocus
                  placeholder="Search products..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`bg-transparent border-none outline-none text-sm ml-2 w-full font-medium ${isDarkMode ? 'text-white' : 'text-black'}`}
                />
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`md:hidden overflow-hidden border-b ${isDarkMode ? 'bg-zinc-900 border-emerald-500/20' : 'bg-white border-gray-200'}`}
          >
            <div className="flex flex-col px-4 py-4 space-y-4">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link 
                    key={item.path} 
                    to={item.path} 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`relative flex items-center gap-3 text-lg font-bold transition-colors ${isActive ? (isDarkMode ? 'text-emerald-400' : 'text-emerald-600') : (isDarkMode ? 'text-zinc-400 hover:text-white' : 'text-gray-600 hover:text-black')}`}
                  >
                    <item.icon className="w-6 h-6" />
                    <span>{item.label}</span>
                    {item.badge && item.badge > 0 ? (
                      <span className="ml-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
              
              <div className="pt-4 border-t border-gray-200 dark:border-zinc-800">
                {user ? (
                  <button 
                    onClick={() => { logout(); navigate('/login'); setIsMobileMenuOpen(false); }} 
                    className="flex items-center gap-2 text-red-500 font-bold"
                  >
                    <LogOut className="w-5 h-5" /> Logout
                  </button>
                ) : (
                  <Link 
                    to="/login" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`block w-full text-center px-4 py-2 rounded-xl text-sm font-bold transition-all ${isDarkMode ? 'bg-emerald-500 text-black' : 'bg-emerald-600 text-white'}`}
                  >
                    Login
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Slider = () => {
  const [slides, setSlides] = useState<any[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const q = query(collection(db, 'slides'), orderBy('created_at', 'desc'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setSlides(data);
      } catch (error) {
        console.error("Failed to fetch slides", error);
      }
    };
    fetchSlides();
  }, []);

  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) {
    return (
      <div className="relative w-full h-48 md:h-80 overflow-hidden rounded-2xl mb-8 bg-zinc-900 animate-pulse">
        {/* Placeholder */}
      </div>
    );
  }

  return (
    <div className="relative w-full h-48 md:h-80 overflow-hidden rounded-2xl mb-8">
      <AnimatePresence>
        {slides.map((slide, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: index === current ? 1 : 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <img 
              src={slide.thumbnail_url || getYoutubeThumbnail(slide.youtube_url) || 'https://picsum.photos/seed/slide/1200/600'} 
              alt={slide.title} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={handleImageError}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-6 md:p-10">
              <h2 className="text-2xl md:text-5xl font-bold text-white tracking-tight">{slide.title}</h2>
              <p className="text-sm md:text-xl text-zinc-300 max-w-2xl leading-relaxed">{slide.description}</p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, i) => (
          <div 
            key={i} 
            className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-emerald-400 w-6' : 'bg-white/50'}`}
          />
        ))}
      </div>
    </div>
  );
};

const Services = () => {
  const { isDarkMode } = useThemeStore();
  const { user, token, setAuth } = useAuthStore();
  const navigate = useNavigate();
  const [services, setServices] = useState<any[]>([]);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const q = query(collection(db, 'services'), where('enabled', '==', 1));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setServices(data);
      } catch (error) {
        console.error("Error fetching services:", error);
      }
    };
    fetchServices();
  }, []);

  const handleApplyService = (service: any) => {
    if (!user) {
      toast.error('Please login to apply');
      navigate('/login');
      return;
    }
    setSelectedService(service);
    setIsAddressModalOpen(true);
  };

  const handleAddressSubmit = async (address: any) => {
    if (!user || !selectedService) return;

    try {
      // Auto-save address to profile if not already set
      if (!user.address || !user.pincode || !user.phoneNumber) {
        const userRef = doc(db, 'profiles', user.id.toString());
        const updates: any = {};
        if (!user.address) updates.address = address.address;
        if (!user.pincode) updates.pincode = address.pincode;
        if (!user.phoneNumber) updates.phoneNumber = address.phone;
        
        if (Object.keys(updates).length > 0) {
          await updateDoc(userRef, updates);
          setAuth({ ...user, ...updates }, token);
        }
      }

      const orderData = {
        userId: user.id,
        userEmail: user.email,
        items: [{ name: selectedService.name, price: selectedService.price, quantity: 1 }],
        total: selectedService.price,
        payment_method: 'Service Application',
        service_details: { service_id: selectedService.id, service_name: selectedService.name },
        user_name: user.fullName || user.email.split('@')[0],
        user_phone: address.phone,
        shipping_address: JSON.stringify(address),
        status: 'pending',
        created_at: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'orders'), orderData);

      if (docRef.id) {
        const message = `*New Service Application*\n\nOrder ID: #${docRef.id}\n*Service:* ${selectedService.name}\n*Price:* ₹${selectedService.price}\n\n*User Details:*\nName: ${address.name}\nPhone: ${address.phone}\nAddress: ${address.address}\nPincode: ${address.pincode}\n\nI want to apply for this service.`;
        window.open(`https://wa.me/9517647952?text=${encodeURIComponent(message)}`, '_blank');
        toast.success(
          <div className="flex flex-col gap-1">
            <span className="font-bold text-sm">Application recorded!</span>
            <span className="text-xs">हमारे नजदीकी shop पर आकर प्रोडक्ट खरीद सकते हैं या अपने घर पर प्रोडक्ट मांगना चाहते हैं तो प्रत्येक रविवार को डिलीवर होता है</span>
          </div>,
          { duration: 8000 }
        );
        setIsAddressModalOpen(false);
      }
    } catch (error) {
      console.error("Error submitting service application:", error);
      toast.error('Failed to record application');
    }
  };

  const serviceIcons: any = {
    CreditCard: CreditCard,
    FileText: FileText,
    Car: Car,
    UserCheck: UserCheck,
    IndianRupee: IndianRupee,
    Users: Users,
    Home: HomeIcon
  };

  return (
    <div className="pb-10 pt-32 px-4 max-w-7xl mx-auto">
      <h2 className={`text-3xl font-bold mb-8 ${isDarkMode ? 'text-white' : 'text-black'}`}>Government Services</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {services.map((service) => {
          const Icon = serviceIcons[service.icon] || Briefcase;
          return (
            <div 
              key={service.id} 
              className={`p-8 rounded-3xl border transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-emerald-500/20 hover:border-emerald-500/50' : 'bg-white border-gray-100 hover:shadow-xl'}`}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${isDarkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-100 text-emerald-700 shadow-sm'}`}>
                <Icon className="w-8 h-8" />
              </div>
              <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-black'}`}>{service.name}</h3>
              <p className={`text-sm mb-6 font-medium ${isDarkMode ? 'text-zinc-500' : 'text-zinc-800'}`}>{service.description || `Professional assistance for ${service.name} applications and corrections.`}</p>
              <div className="flex items-center justify-between">
                <span className="text-emerald-500 font-bold">₹{service.price}</span>
                <button 
                  onClick={() => handleApplyService(service)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold ${isDarkMode ? 'bg-emerald-500 text-black' : 'bg-emerald-600 text-white'}`}
                >
                  Apply Now
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <AddressModal 
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onSubmit={handleAddressSubmit}
        productName={selectedService?.name || ''}
      />
    </div>
  );
};

const Products = () => {
  const { isDarkMode } = useThemeStore();
  const [products, setProducts] = useState<any[]>([]);
  const [searchParams] = useSearchParams();
  const categoryFilter = searchParams.get('category');
  const searchQuery = searchParams.get('search')?.toLowerCase();
  
  const categories = categoryFilter 
    ? [categoryFilter] 
    : ["Our service", "Mobile fone", "Mobile accessories"];

  useEffect(() => {
    const fetchProducts = async () => {
      const q = query(collection(db, 'products'), where('hidden', '==', 0));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProducts(data);
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => {
    if (searchQuery) {
      return p.name.toLowerCase().includes(searchQuery) || 
             p.description?.toLowerCase().includes(searchQuery) ||
             p.category?.toLowerCase().includes(searchQuery);
    }
    return true;
  });

  return (
    <div className="pb-10 pt-32 px-4 max-w-7xl mx-auto space-y-16">
      {(categoryFilter || searchQuery) && (
        <div className="flex items-center gap-2 mb-[-2rem]">
          <Link to="/products" className="text-emerald-500 hover:text-emerald-400 font-medium">All Products</Link>
          <span className="text-zinc-500">/</span>
          <span className="text-zinc-400">{searchQuery ? `Search: ${searchQuery}` : categoryFilter}</span>
        </div>
      )}
      
      {!categoryFilter && !searchQuery ? (
        <div className="space-y-8">
          <div className="flex items-center gap-4">
            <h2 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>
              All Products
            </h2>
            <div className="h-[2px] flex-1 bg-emerald-500/20 rounded-full"></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      ) : searchQuery ? (
        <div className="space-y-8">
          <div className="flex items-center gap-4">
            <h2 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>
              Search Results
            </h2>
            <div className="h-[2px] flex-1 bg-emerald-500/20 rounded-full"></div>
          </div>
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center text-zinc-500">
              No products found matching your search.
            </div>
          )}
        </div>
      ) : (
        categories.map(category => {
          const categoryProducts = filteredProducts.filter(p => p.category === category);
          if (categoryProducts.length === 0) return null;

          return (
            <div key={category} className="space-y-8">
              <div className="flex items-center gap-4">
                <h2 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>
                  {category}
                </h2>
                <div className="h-[2px] flex-1 bg-emerald-500/20 rounded-full"></div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {categoryProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

const Profile = () => {
  const { user, token, setAuth, logout } = useAuthStore();
  const { isDarkMode } = useThemeStore();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    address: user?.address || '',
    state: user?.state || '',
    city: user?.city || '',
    pincode: user?.pincode || '',
    nearbyFamousPlace: user?.nearbyFamousPlace || ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        phoneNumber: user.phoneNumber || '',
        address: user.address || '',
        state: user.state || '',
        city: user.city || '',
        pincode: user.pincode || '',
        nearbyFamousPlace: user.nearbyFamousPlace || ''
      });
    }
  }, [user]);

  if (!user) return <Navigate to="/login" />;

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const userRef = doc(db, 'profiles', user.id.toString());
      await updateDoc(userRef, {
        fullName: formData.fullName,
        phoneNumber: formData.phoneNumber,
        address: formData.address,
        state: formData.state,
        city: formData.city,
        pincode: formData.pincode,
        nearbyFamousPlace: formData.nearbyFamousPlace
      });
      
      setAuth({
        ...user,
        ...formData
      }, token);
      
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error('Failed to update profile');
    }
  };

  return (
    <div className="pb-10 pt-32 px-4 max-w-md mx-auto">
      <div className={`p-8 rounded-3xl border ${isDarkMode ? 'bg-zinc-900 border-emerald-500/20' : 'bg-white border-gray-100 shadow-xl'}`}>
        <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <User className="w-12 h-12 text-emerald-400" />
        </div>
        
        {!isEditing ? (
          <div className="text-center">
            <h2 className={`text-2xl font-bold mb-1 ${isDarkMode ? 'text-white' : 'text-black'}`}>{user.fullName}</h2>
            <p className={`text-sm mb-6 font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>{user.email}</p>
            
            <div className={`text-left space-y-4 mb-8 p-4 rounded-2xl ${isDarkMode ? 'bg-black/40' : 'bg-gray-50'}`}>
              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Phone Number</label>
                <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-black'}`}>{user.phoneNumber || 'Not set'}</p>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Address</label>
                <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-black'}`}>{user.address || 'Not set'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">State</label>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-black'}`}>{user.state || 'Not set'}</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">City</label>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-black'}`}>{user.city || 'Not set'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Pincode</label>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-black'}`}>{user.pincode || 'Not set'}</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Nearby Famous Place</label>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-black'}`}>{user.nearbyFamousPlace || 'Not set'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button 
                onClick={() => setIsEditing(true)}
                className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 ${isDarkMode ? 'bg-emerald-500 text-black' : 'bg-emerald-600 text-white'}`}
              >
                <Settings className="w-5 h-5" /> Edit Profile
              </button>
              {user.role === 'admin' && (
                <Link to="/admin-dashboard" className="w-full py-4 rounded-xl font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center gap-2">
                  <LayoutDashboard className="w-5 h-5" /> Go to Admin Panel
                </Link>
              )}
              <Link to="/orders" className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-gray-100 text-black'}`}>
                <ClipboardList className="w-5 h-5" /> My Orders
              </Link>
              <button 
                onClick={() => { logout(); navigate('/login'); }}
                className="w-full py-4 rounded-xl font-bold bg-red-500/10 text-red-500 flex items-center justify-center gap-2"
              >
                <LogOut className="w-5 h-5" /> Logout
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <h2 className={`text-xl font-bold mb-6 text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>Edit Profile</h2>
            <div>
              <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Full Name</label>
              <input type="text" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
            </div>
            <div>
              <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Phone Number</label>
              <input type="text" value={formData.phoneNumber} onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
            </div>
            <div>
              <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Full Address</label>
              <textarea value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>State</label>
                <input type="text" value={formData.state} onChange={(e) => setFormData({...formData, state: e.target.value})} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
              </div>
              <div>
                <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>City</label>
                <input type="text" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Pincode</label>
                <input type="text" value={formData.pincode} onChange={(e) => setFormData({...formData, pincode: e.target.value})} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
              </div>
              <div>
                <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Nearby Famous Place</label>
                <input type="text" value={formData.nearbyFamousPlace} onChange={(e) => setFormData({...formData, nearbyFamousPlace: e.target.value})} className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`} required />
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <button type="button" onClick={() => setIsEditing(false)} className={`flex-1 py-4 rounded-xl font-bold ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-gray-100 text-black'}`}>Cancel</button>
              <button type="submit" className="flex-1 py-4 rounded-xl font-bold bg-emerald-500 text-black">Save Changes</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

const Home = () => {
  const { isDarkMode } = useThemeStore();
  const { user, token, setAuth } = useAuthStore();
  const navigate = useNavigate();
  const [services, setServices] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      const servicesQuery = query(collection(db, 'services'), where('enabled', '==', 1));
      const productsQuery = query(collection(db, 'products'), where('hidden', '==', 0));

      const [servicesSnap, productsSnap] = await Promise.all([
        getDocs(servicesQuery),
        getDocs(productsQuery)
      ]);

      setServices(servicesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setProducts(productsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    
    fetchData();
  }, []);

  const handleApplyService = (service: any) => {
    if (!user) {
      toast.error('Please login to apply');
      navigate('/login');
      return;
    }
    setSelectedService(service);
    setIsAddressModalOpen(true);
  };

  const handleAddressSubmit = async (address: any) => {
    if (!user || !selectedService) return;

    try {
      // Auto-save address to profile if not already set
      if (!user.address || !user.pincode || !user.phoneNumber) {
        const userRef = doc(db, 'profiles', user.id.toString());
        const updates: any = {};
        if (!user.address) updates.address = address.address;
        if (!user.pincode) updates.pincode = address.pincode;
        if (!user.phoneNumber) updates.phoneNumber = address.phone;
        
        if (Object.keys(updates).length > 0) {
          await updateDoc(userRef, updates);
          setAuth({ ...user, ...updates }, token);
        }
      }

      const orderData = {
        userId: user.id,
        userEmail: user.email,
        items: [{ name: selectedService.name, price: selectedService.price, quantity: 1 }],
        total: selectedService.price,
        payment_method: 'Service Application',
        service_details: { service_id: selectedService.id, service_name: selectedService.name },
        user_name: user.fullName || user.email.split('@')[0],
        user_phone: address.phone,
        shipping_address: JSON.stringify(address),
        status: 'pending',
        created_at: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'orders'), orderData);

      if (docRef.id) {
        const message = `*New Service Application*\n\nOrder ID: #${docRef.id}\n*Service:* ${selectedService.name}\n*Price:* ₹${selectedService.price}\n\n*User Details:*\nName: ${address.name}\nPhone: ${address.phone}\nAddress: ${address.address}\nPincode: ${address.pincode}\n\nI want to apply for this service.`;
        window.open(`https://wa.me/9517647952?text=${encodeURIComponent(message)}`, '_blank');
        toast.success(
          <div className="flex flex-col gap-1">
            <span className="font-bold text-sm">Application recorded!</span>
            <span className="text-xs">हमारे नजदीकी shop पर आकर प्रोडक्ट खरीद सकते हैं या अपने घर पर प्रोडक्ट मांगना चाहते हैं तो प्रत्येक रविवार को डिलीवर होता है</span>
          </div>,
          { duration: 8000 }
        );
        setIsAddressModalOpen(false);
      }
    } catch (error) {
      console.error("Error submitting service application:", error);
      toast.error('Failed to record application');
    }
  };

  const serviceIcons: any = {
    CreditCard: CreditCard,
    FileText: FileText,
    Car: Car,
    UserCheck: UserCheck,
    IndianRupee: IndianRupee,
    Users: Users,
    Home: HomeIcon,
    Book: Book,
    Activity: Activity,
    Shield: Shield,
    Globe: Globe,
    Briefcase: Briefcase
  };

  return (
    <div className="pb-10 pt-32 px-4 max-w-7xl mx-auto">
      <Slider />

      {/* Category Icons */}
      <div className="grid grid-cols-4 gap-2 md:gap-4 mb-12">
        {[
          { icon: Briefcase, label: "Our service", path: "/services", color: "bg-blue-500" },
          { icon: Smartphone, label: "Mobile fone", path: "/products?category=Mobile fone", color: "bg-emerald-500" },
          { icon: Headphones, label: "Accessories", path: "/products?category=Mobile accessories", color: "bg-purple-500" },
          { 
            icon: Zap, 
            label: "Download App", 
            isExternal: true,
            path: "https://www.appcreator24.com/app3940809-rkwjd7", 
            color: "bg-green-600" 
          },
        ].map((cat, i) => {
          const content = (
            <>
              <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center mb-2 text-white ${cat.color} shadow-lg`}>
                <cat.icon className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <span className={`text-[8px] md:text-xs font-bold uppercase tracking-wider text-center ${isDarkMode ? 'text-zinc-400' : 'text-zinc-900'}`}>
                {cat.label}
              </span>
            </>
          );

          const className = `flex flex-col items-center p-2 md:p-4 rounded-2xl border transition-all hover:scale-105 ${
            isDarkMode ? 'bg-zinc-900 border-emerald-500/10' : 'bg-white border-gray-100 shadow-sm'
          }`;

          if (cat.isExternal) {
            return (
              <a key={i} href={cat.path} target="_blank" rel="noopener noreferrer" className={className}>
                {content}
              </a>
            );
          }

          return (
            <Link key={i} to={cat.path} className={className}>
              {content}
            </Link>
          );
        })}
      </div>

      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>Mobile fone</h2>
          <Link to="/products" className="text-emerald-500 text-sm font-medium flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.filter(p => p.category === 'Mobile fone').map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
          {products.filter(p => p.category === 'Mobile fone').length === 0 && (
            <div className="col-span-full py-12 text-center border border-dashed border-zinc-800 rounded-3xl text-zinc-500">
              New mobile phones coming soon!
            </div>
          )}
        </div>
      </section>

      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>Mobile Accessories</h2>
          <Link to="/products" className="text-emerald-500 text-sm font-medium flex items-center gap-1">
            Shop Store <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.filter(p => p.category === 'Mobile accessories').map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>Our Services</h2>
          <Link to="/services" className="text-emerald-500 text-sm font-medium flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {services.map((service) => {
            const Icon = serviceIcons[service.icon] || Briefcase;
            return (
              <div 
                key={service.id} 
                className={`p-6 rounded-2xl border transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-emerald-500/20 hover:border-emerald-500/50' : 'bg-white border-gray-100 hover:shadow-lg'}`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${isDarkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600'}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className={`font-bold mb-1 ${isDarkMode ? 'text-white' : 'text-black'}`}>{service.name}</h3>
                <p className="text-xs text-zinc-500 mb-2 line-clamp-2">{service.description || `Professional assistance for ${service.name} applications.`}</p>
                <p className="text-xs font-bold text-emerald-500 mb-4">Starting from ₹{service.price}</p>
                <button 
                  onClick={() => handleApplyService(service)}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${isDarkMode ? 'bg-emerald-500 text-black hover:bg-emerald-400' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
                >
                  Apply Now
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* WhatsApp Floating Button */}
      <a 
        href="https://wa.me/9517647952" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-10 right-6 md:right-10 w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 z-40 hover:scale-110 transition-transform"
      >
        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.438 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
        </svg>
      </a>
      <AddressModal 
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onSubmit={handleAddressSubmit}
        productName={selectedService?.name || ''}
      />
    </div>
  );
};

const ProductCard = ({ product }: { product: any }) => {
  const { isDarkMode } = useThemeStore();
  const { user, token, setAuth } = useAuthStore();
  const { links: socialLinks } = useSocialStore();
  const navigate = useNavigate();
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showVideo, setShowVideo] = useState(false);
  
  const productSizes = safeParseJSON(product.sizes, []);
  const productColors = safeParseJSON(product.colors, []);
  
  const [selectedSize, setSelectedSize] = useState<string>(productSizes[0] || '');
  const [selectedColor, setSelectedColor] = useState<string>(productColors[0] || '');

  const discountAmount = (product.mrp * product.discount) / 100;
  const finalPrice = product.mrp - discountAmount;
  const youtubeId = product.youtube_link ? getYoutubeId(product.youtube_link) : null;
  const displayImage = product.image_url || (product.youtube_link ? getYoutubeThumbnail(product.youtube_link) : null) || `https://picsum.photos/seed/${product.id}/400/800`;

  const handleBuyNow = (product: any) => {
    if (!user) {
      toast.error('Please login to buy');
      navigate('/login');
      return;
    }
    
    if (product.stock <= 0) {
      toast.error('Product is out of stock');
      return;
    }
    
    if (productSizes.length > 0 && !selectedSize) {
      toast.error('Please select a size');
      return;
    }
    if (productColors.length > 0 && !selectedColor) {
      toast.error('Please select a color');
      return;
    }

    setSelectedProduct(product);
    setIsAddressModalOpen(true);
  };

  const handleAddressSubmit = async (address: any) => {
    if (!user || !selectedProduct) return;

    const discountAmount = (selectedProduct.mrp * selectedProduct.discount) / 100;
    const finalPrice = selectedProduct.mrp - discountAmount;

    try {
      // Auto-save address to profile if not already set
      if (!user.address || !user.pincode || !user.phoneNumber) {
        const userRef = doc(db, 'profiles', user.id.toString());
        const updates: any = {};
        if (!user.address) updates.address = address.address;
        if (!user.pincode) updates.pincode = address.pincode;
        if (!user.phoneNumber) updates.phoneNumber = address.phone;
        
        if (Object.keys(updates).length > 0) {
          await updateDoc(userRef, updates);
          setAuth({ ...user, ...updates }, token);
        }
      }

      const orderData = {
        userId: user.id,
        userEmail: user.email,
        items: [{ 
          ...selectedProduct, 
          price: finalPrice, 
          quantity: 1,
          selectedSize,
          selectedColor
        }],
        total: finalPrice,
        payment_method: 'WhatsApp Order',
        service_details: {},
        user_name: user.fullName || user.email.split('@')[0],
        user_phone: address.phone,
        shipping_address: JSON.stringify(address),
        status: 'pending',
        created_at: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'orders'), orderData);

      if (docRef.id) {
        const message = `*New Order Request*

Order ID: #${docRef.id}
*Product:* ${selectedProduct.name}
${selectedSize ? `*Size:* ${selectedSize}` : ''}
${selectedColor ? `*Color:* ${selectedColor}` : ''}
*Price:* ₹${finalPrice}

*Shipping Details:*
Name: ${address.name}
Phone: ${address.phone}
Address: ${address.address}
Pincode: ${address.pincode}

I am interested in buying this product.`;
        window.open(`https://wa.me/9517647952?text=${encodeURIComponent(message)}`, '_blank');
        toast.success(
          <div className="flex flex-col gap-1">
            <span className="font-bold text-sm">Order recorded!</span>
            <span className="text-xs">हमारे नजदीकी shop पर आकर प्रोडक्ट खरीद सकते हैं या अपने घर पर प्रोडक्ट मांगना चाहते हैं तो प्रत्येक रविवार को डिलीवर होता है</span>
          </div>,
          { duration: 8000 }
        );
        setIsAddressModalOpen(false);
      }
    } catch (error) {
      console.error("Error recording order:", error);
      toast.error('Failed to record order');
    }
  };



  return (
    <>
      <div className={`rounded-2xl border overflow-hidden transition-all hover:shadow-lg ${isDarkMode ? 'bg-zinc-900 border-emerald-500/20' : 'bg-white border-gray-100'}`}>
        <div className="relative aspect-[9/16] overflow-hidden group">
          <img 
            src={displayImage!} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform group-hover:scale-110"
            referrerPolicy="no-referrer"
            onError={handleImageError}
          />
          
          {youtubeId && (
            <button 
              onClick={() => setShowVideo(true)}
              className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </button>
          )}

          {product.discount > 0 && (
            <span className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
              {product.discount}% OFF
            </span>
          )}
          {product.stock <= 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
              <span className="bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-full uppercase tracking-widest shadow-lg">
                Out of Stock
              </span>
            </div>
          )}
        </div>
        <div className="p-4 space-y-3">
          <div>
            <h3 className={`font-bold text-sm mb-1 ${isDarkMode ? 'text-white' : 'text-black'}`}>{product.name}</h3>
            {product.description && (
              <p className={`text-[10px] line-clamp-2 leading-relaxed font-medium ${isDarkMode ? 'text-zinc-500' : 'text-zinc-800'}`}>{product.description}</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-emerald-500 font-bold">₹{finalPrice}</span>
              {product.discount > 0 && (
                <span className={`text-[10px] line-through font-medium ${isDarkMode ? 'text-zinc-500' : 'text-zinc-600'}`}>₹{product.mrp}</span>
              )}
            </div>
            <span className={`text-[10px] font-bold ${product.stock <= 5 ? 'text-red-500' : (isDarkMode ? 'text-zinc-500' : 'text-zinc-800')}`}>
              {product.stock > 0 ? `Stock: ${product.stock}` : 'Out of Stock'}
            </span>
          </div>

          {productSizes.length > 0 && (
            <div className="flex flex-wrap gap-1">
              <span className={`text-[8px] font-bold uppercase w-full ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Sizes:</span>
              {productSizes.map((s: string) => (
                <button 
                  key={s} 
                  onClick={() => setSelectedSize(s)}
                  className={`px-2 py-1 rounded text-[8px] font-bold transition-all border ${
                    selectedSize === s 
                      ? 'bg-emerald-500 text-black border-emerald-500' 
                      : isDarkMode ? 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-500' : 'bg-gray-100 text-black border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {productColors.length > 0 && (
            <div className="flex flex-wrap gap-1">
              <span className={`text-[8px] font-bold uppercase w-full ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Colors:</span>
              {productColors.map((c: string) => (
                <button 
                  key={c} 
                  onClick={() => setSelectedColor(c)}
                  className={`px-2 py-1 rounded text-[8px] font-bold transition-all border ${
                    selectedColor === c 
                      ? 'bg-emerald-500 text-black border-emerald-500' 
                      : isDarkMode ? 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-500' : 'bg-gray-100 text-black border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <button 
              onClick={() => handleBuyNow(product)}
              disabled={product.stock <= 0}
              className={`flex-1 py-3 rounded-full text-sm font-bold tracking-wide transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 ${
                product.stock <= 0 
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed shadow-none hover:translate-y-0' 
                  : isDarkMode ? 'bg-emerald-500 text-black hover:bg-emerald-400' : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <Zap className="w-4 h-4" /> {product.stock <= 0 ? 'Out of Stock' : 'Buy Now'}
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                const shareLink = socialLinks.find(l => l.platform.toLowerCase() === 'share');
                const shareUrl = shareLink ? shareLink.url : window.location.href;
                const shareData = {
                  title: product.name,
                  text: `Check out ${product.name} at E-cyber-point!`,
                  url: shareUrl
                };
                if (navigator.share) {
                  navigator.share(shareData).catch(err => {
                    if (err.name !== 'AbortError') {
                      navigator.clipboard.writeText(shareUrl).then(() => {
                        toast.success('Link copied to clipboard!');
                      }).catch(e => console.error('Clipboard error:', e));
                    }
                  });
                } else {
                  navigator.clipboard.writeText(shareUrl).then(() => {
                    toast.success('Link copied to clipboard!');
                  }).catch(e => console.error('Clipboard error:', e));
                }
              }}
              className={`p-2 rounded-xl transition-all ${isDarkMode ? 'bg-zinc-800 text-emerald-400 hover:bg-zinc-700' : 'bg-gray-100 text-emerald-600 hover:bg-gray-200'}`}
              title="Share Product"
            >
              <Share2 className="w-4 h-4" />
            </button>
            {socialLinks.find(l => l.platform.toLowerCase() === 'whatsapp') && (
              <a 
                href={getWhatsAppProductUrl(socialLinks.find(l => l.platform.toLowerCase() === 'whatsapp')?.url, product)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={`p-2 rounded-xl transition-all flex items-center justify-center ${isDarkMode ? 'bg-zinc-800 text-green-400 hover:bg-zinc-700' : 'bg-gray-100 text-green-600 hover:bg-gray-200'}`}
                title="Contact on WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      <AddressModal 
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onSubmit={handleAddressSubmit}
        productName={selectedProduct?.name || ''}
      />

      {/* Video Modal */}
      <AnimatePresence>
        {showVideo && youtubeId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
            onClick={() => setShowVideo(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-[400px] bg-black rounded-3xl shadow-2xl border border-white/10 flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              <div className="relative aspect-[9/16] w-full">
                <iframe 
                  src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1`}
                  className="w-full h-full rounded-t-3xl"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                <button 
                  onClick={() => setShowVideo(false)}
                  className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-red-500 transition-colors"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                {productSizes.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <span className={`text-[10px] font-bold uppercase w-full ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Select Size:</span>
                    {productSizes.map((s: string) => (
                      <button 
                        key={s} 
                        onClick={() => setSelectedSize(s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                          selectedSize === s 
                            ? 'bg-emerald-500 text-black border-emerald-500' 
                            : isDarkMode ? 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700' : 'bg-gray-100 text-black border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                {productColors.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <span className={`text-[10px] font-bold uppercase w-full ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Select Color:</span>
                    {productColors.map((c: string) => (
                      <button 
                        key={c} 
                        onClick={() => setSelectedColor(c)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                          selectedColor === c 
                            ? 'bg-emerald-500 text-black border-emerald-500' 
                            : isDarkMode ? 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700' : 'bg-gray-100 text-black border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <button 
                    onClick={() => handleBuyNow(product)}
                    className={`flex-1 py-4 rounded-full text-base font-bold tracking-wide transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 ${isDarkMode ? 'bg-emerald-500 text-black hover:bg-emerald-400' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
                  >
                    <Zap className="w-5 h-5" /> Buy Now
                  </button>
                  {socialLinks.find(l => l.platform.toLowerCase() === 'whatsapp') && (
                    <a 
                      href={getWhatsAppProductUrl(socialLinks.find(l => l.platform.toLowerCase() === 'whatsapp')?.url, product)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className={`px-5 py-4 rounded-full transition-all flex items-center justify-center shadow-lg hover:shadow-xl hover:-translate-y-0.5 ${isDarkMode ? 'bg-zinc-800 text-green-400 hover:bg-zinc-700' : 'bg-gray-100 text-green-600 hover:bg-gray-200'}`}
                      title="Contact on WhatsApp"
                    >
                      <MessageCircle className="w-6 h-6" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};



const Orders = () => {
  const { user, token, logout } = useAuthStore();
  const { isDarkMode } = useThemeStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('pending');
  const navigate = useNavigate();

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    try {
      await setDoc(doc(db, 'orders', orderId), { status: 'cancelled', updated_at: serverTimestamp() }, { merge: true });
      toast.success('Order cancelled successfully');
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
    } catch (error) {
      toast.error('Failed to cancel order');
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    const fetchOrders = async () => {
      try {
        const q = query(collection(db, 'orders'), where('userId', '==', user.id));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setOrders(data);
      } catch (error) {
        console.error("Error fetching orders:", error);
        toast.error('Failed to load orders.');
      }
    };

    fetchOrders();
  }, [user, navigate]);

  if (!user) return <Navigate to="/login" />;

  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'confirmed');
  const orderHistory = orders.filter(o => o.status === 'completed' || o.status === 'cancelled' || o.status === 'confirmed');

  return (
    <div className="pb-10 pt-32 px-4 max-w-4xl mx-auto">
      <h2 className={`text-3xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-black'}`}>My Orders</h2>
      
      <div className={`mb-8 p-4 rounded-2xl border flex items-start gap-3 ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <p className="text-sm leading-relaxed">हमारे नजदीकी shop पर आकर प्रोडक्ट खरीद सकते हैं या अपने घर पर प्रोडक्ट मांगना चाहते हैं तो प्रत्येक रविवार को डिलीवर होता है</p>
      </div>

      <div className={`flex gap-2 mb-8 p-1 rounded-2xl border w-full md:w-fit ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-gray-100 border-gray-200'}`}>
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-8 py-2.5 rounded-xl text-sm font-bold capitalize transition-all w-1/2 md:w-auto ${activeTab === 'pending' ? (isDarkMode ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-emerald-600 text-white') : (isDarkMode ? 'text-zinc-500 hover:text-white' : 'text-gray-500')}`}>
          Pending Orders
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-8 py-2.5 rounded-xl text-sm font-bold capitalize transition-all w-1/2 md:w-auto ${activeTab === 'history' ? (isDarkMode ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-emerald-600 text-white') : (isDarkMode ? 'text-zinc-500 hover:text-white' : 'text-gray-500')}`}>
          Order History
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'pending' && (
          <motion.div key="pending" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="space-y-6">
            {pendingOrders.length > 0 ? pendingOrders.map((order) => (
              <OrderCard key={order.id} order={order} onCancel={handleCancelOrder} />
            )) : (
              <div className={`p-12 rounded-3xl border text-center ${isDarkMode ? 'bg-zinc-900 border-emerald-500/20' : 'bg-white border-gray-100 shadow-xl'}`}>
                <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-black'}`}>No pending orders!</h3>
                <p className="text-zinc-500 mb-6">New orders you place will appear here.</p>
                <Link to="/" className={`px-6 py-3 rounded-xl font-bold ${isDarkMode ? 'bg-emerald-500 text-black' : 'bg-emerald-600 text-white'}`}>
                  Start Shopping
                </Link>
              </div>
            )}
          </motion.div>
        )}
        {activeTab === 'history' && (
          <motion.div key="history" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="space-y-6">
            {orderHistory.length > 0 ? orderHistory.map((order) => (
              <OrderCard key={order.id} order={order} onCancel={handleCancelOrder} />
            )) : (
              <div className={`p-12 rounded-3xl border text-center ${isDarkMode ? 'bg-zinc-900 border-emerald-500/20' : 'bg-white border-gray-100 shadow-xl'}`}>
                <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-black'}`}>No order history!</h3>
                <p className="text-zinc-500 mb-6">Completed or cancelled orders will appear here.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const OrderCard = ({ order, onCancel }: { order: any, onCancel?: (id: string) => void }) => {
  const { isDarkMode } = useThemeStore();
  const items = safeParseJSON(order.items, []);
  const [distance, setDistance] = useState<string | null>(null);

  useEffect(() => {
    const calculateDistance = async () => {
      const addressObj = safeParseJSON(order.shipping_address, {});
      const addressText = addressObj.address || '';
      const pincode = addressObj.pincode || '';
      
      if (!addressText && !pincode) return;

      const shopLat = 26.4748; // Shuklaganj
      const shopLon = 80.3743;
      
      const calculateHaversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
      };

      const formatDistance = (distKm: number) => {
        if (distKm < 1) {
          return `${Math.round(distKm * 1000)}m`;
        }
        return `${distKm.toFixed(1)}km`;
      };

      try {
        // Try multiple queries from most specific to least specific
        const queries = [
          `${addressText}, ${pincode}, Uttar Pradesh, India`,
          `${addressText}, India`,
          `${pincode}, Uttar Pradesh, India`
        ];

        let found = false;
        for (const query of queries) {
          if (!query.trim() || query.startsWith(',')) continue;
          
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
          const data = await res.json();
          
          if (data && data.length > 0) {
            const custLat = parseFloat(data[0].lat);
            const custLon = parseFloat(data[0].lon);
            const distKm = calculateHaversine(shopLat, shopLon, custLat, custLon);
            setDistance(formatDistance(distKm));
            found = true;
            break;
          }
        }

        if (!found) {
          // Fallback based on pincode if geocoding completely fails
          if (pincode === '209862') {
            setDistance('~1.5km');
          } else if (pincode.startsWith('208')) { // Kanpur area
            setDistance('~8.0km');
          } else {
            setDistance('~5.0km'); // Generic fallback
          }
        }
      } catch (e) {
        if (pincode === '209862') setDistance('~1.5km');
        else setDistance('~5.0km');
      }
    };

    if (order.status !== 'cancelled') {
      calculateDistance();
    }
  }, [order.shipping_address, order.status]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-emerald-500 bg-emerald-500/10';
      case 'cancelled': return 'text-red-500 bg-red-500/10';
      case 'confirmed': return 'text-blue-500 bg-blue-500/10';
      default: return 'text-yellow-500 bg-yellow-500/10';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'cancelled': return XCircle;
      case 'confirmed': return Truck;
      default: return Clock;
    }
  };
  
  const StatusIcon = getStatusIcon(order.status);

  const getStatusStep = (status: string) => {
    if (status === 'cancelled') return -1;
    if (status === 'pending') return 1;
    if (status === 'confirmed') return 2;
    if (status === 'completed') return 4;
    return 0;
  };

  const currentStep = getStatusStep(order.status);

  const steps = [
    { id: 1, name: 'Pending', icon: Clock },
    { id: 2, name: 'Shipped', icon: Truck },
    { id: 3, name: 'Track', icon: MapPin, isAction: true },
    { id: 4, name: 'Delivered', icon: CheckCircle }
  ];

  return (
    <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-emerald-500/20' : 'bg-white border-gray-100 shadow-sm'}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className={`text-xs uppercase font-bold mb-1 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Order #{order.id}</p>
          <p className={`text-sm font-bold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-800'}`}>
            {new Date(order.created_at).toLocaleDateString()}
          </p>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase ${getStatusColor(order.status)}`}>
          <StatusIcon className="w-3 h-3" />
          {order.status}
        </div>
      </div>

      {/* Order Tracking Roadmap */}
      {order.status !== 'cancelled' ? (
        <div className="relative mt-8 mb-8 px-2 sm:px-6">
          <div className={`absolute top-5 left-10 right-10 h-1 -translate-y-1/2 rounded-full z-0 ${isDarkMode ? 'bg-zinc-800' : 'bg-gray-200'}`}></div>
          <div 
            className="absolute top-5 left-10 h-1 bg-emerald-500 -translate-y-1/2 rounded-full z-0 transition-all duration-500"
            style={{ width: currentStep === 1 ? '0%' : currentStep === 2 ? '33%' : '100%' }}
          ></div>
          
          <div className="relative z-10 flex justify-between">
            {steps.map((step) => {
              const isCompleted = currentStep >= step.id || (step.id === 3 && currentStep >= 2); // Track is active if shipped or delivered
              const isCurrent = currentStep === step.id;
              const StepIcon = step.icon;
              
              if (step.isAction) {
                const addressObj = safeParseJSON(order.shipping_address, {});
                const customerAddress = `${addressObj.address || ''} ${addressObj.pincode || ''}`;
                const shopAddress = "बिंदा नगर पोनी रोड शुक्लागंज उन्नाव uttar pradesh 209862";
                const mapUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(customerAddress)}&destination=${encodeURIComponent(shopAddress)}`;
                
                const isActive = currentStep >= 2;
                
                return (
                  <div key={step.id} className="relative flex flex-col items-center gap-2">
                    {isActive && distance && (
                      <div className="absolute -top-6 whitespace-nowrap text-[10px] font-bold text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20 animate-bounce">
                        {distance}
                      </div>
                    )}
                    <a 
                      href={isActive ? mapUrl : undefined}
                      target={isActive ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className={`flex flex-col items-center gap-2 ${isActive ? 'cursor-pointer group' : 'cursor-not-allowed opacity-50'}`}
                      title={isActive ? "Track Route on Google Maps" : "Order not shipped yet"}
                    >
                      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${
                        isActive 
                          ? `bg-blue-500 border-blue-200 text-white shadow-[0_0_20px_rgba(59,130,246,0.6)] group-hover:scale-110 group-hover:bg-blue-600 animate-pulse` 
                          : `${isDarkMode ? 'bg-zinc-800 border-zinc-900 text-zinc-500' : 'bg-gray-200 border-white text-gray-400'}`
                      }`}>
                        <StepIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <span className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${
                        isActive ? 'text-blue-500 group-hover:text-blue-600' : (isDarkMode ? 'text-zinc-600' : 'text-gray-400')
                      }`}>
                        {step.name}
                      </span>
                    </a>
                  </div>
                );
              }

              return (
                <div key={step.id} className="flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${
                    isCompleted 
                      ? `bg-emerald-500 ${isDarkMode ? 'border-zinc-900 text-black' : 'border-white text-white'} shadow-[0_0_15px_rgba(16,185,129,0.4)]` 
                      : `${isDarkMode ? 'bg-zinc-800 border-zinc-900 text-zinc-500' : 'bg-gray-200 border-white text-gray-400'}`
                  }`}>
                    <StepIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <span className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${
                    isCurrent ? 'text-emerald-500' : isCompleted ? (isDarkMode ? 'text-zinc-300' : 'text-gray-700') : (isDarkMode ? 'text-zinc-600' : 'text-gray-400')
                  }`}>
                    {step.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-6 mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center gap-2 text-red-500">
          <XCircle className="w-5 h-5" />
          <span className="text-sm font-bold uppercase tracking-wider">Order Cancelled</span>
        </div>
      )}

      <div className="space-y-3 mb-4">
        {items.map((item: any, idx: number) => (
          <div key={idx} className="p-3 rounded-xl bg-zinc-800/50 border border-zinc-800">
            <div className="flex justify-between items-start mb-1">
              <span className={`font-bold ${isDarkMode ? 'text-zinc-200' : 'text-gray-800'}`}>{item.name}</span>
              <span className="font-bold text-emerald-500">₹{item.price * item.quantity}</span>
            </div>
            <div className={`flex flex-wrap gap-3 text-[10px] font-bold uppercase ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>
              <span>Qty: {item.quantity}</span>
              {item.selectedSize && <span>Size: {item.selectedSize}</span>}
              {item.selectedColor && <span>Color: {item.selectedColor}</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="pt-4 border-t border-zinc-800 space-y-3">
        {order.shipping_address && safeParseJSON(order.shipping_address, {}).address && (
          <div className={`text-[10px] ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>
            <p className="font-bold uppercase mb-1">Shipping to:</p>
            <p className="font-medium">{safeParseJSON(order.shipping_address, {}).address}, {safeParseJSON(order.shipping_address, {}).pincode}</p>
          </div>
        )}
        <div className="flex justify-between items-center">
          <span className={`text-sm font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Total Paid</span>
          <span className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>₹{order.total}</span>
        </div>
        <div className="flex justify-between items-center pt-4 mt-2 border-t border-zinc-800/50">
          <Link 
            to={`/track-order?id=${order.id}`}
            className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-emerald-400 hover:text-emerald-300' : 'text-emerald-600 hover:text-emerald-700'}`}
          >
            <MapPin className="w-4 h-4" />
            Track Status
          </Link>
          {order.status === 'pending' && onCancel && (
            <button
              onClick={() => onCancel(order.id)}
              className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${isDarkMode ? 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'}`}
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { setAuth } = useAuthStore();
  const { isDarkMode } = useThemeStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let userCredential;
      try {
        userCredential = await signInWithEmailAndPassword(auth, email.toLowerCase(), password);
      } catch (signInError: any) {
        // If login fails and it's the admin email, try to create the account automatically
        if (email.toLowerCase() === 'bp9305968@gmail.com') {
          try {
            userCredential = await createUserWithEmailAndPassword(auth, email.toLowerCase(), password);
            // Create the admin document in Firestore
            await setDoc(doc(db, 'profiles', userCredential.user.uid), {
              fullName: 'Admin',
              email: email.toLowerCase(),
              role: 'admin',
              updatedAt: new Date().toISOString()
            });
            toast.success('Admin account created & logged in!');
            navigate('/admin-dashboard');
            return;
          } catch (createError) {
            throw signInError; // Throw original error if creation also fails
          }
        } else {
          throw signInError;
        }
      }

      const userDocRef = doc(db, 'profiles', userCredential.user.uid);
      const userDoc = await getDoc(userDocRef);
      const token = await userCredential.user.getIdToken();
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        
        // Auto-upgrade bp9305968@gmail.com to admin
        if (email.toLowerCase() === 'bp9305968@gmail.com' && userData.role !== 'admin') {
          await setDoc(userDocRef, { role: 'admin' }, { merge: true });
          userData.role = 'admin';
          toast.success('Account upgraded to Admin automatically!');
        }

        if (userData.role !== 'admin') {
          await signOut(auth);
          toast.error('Access Denied: Admin only');
          return;
        }

        setAuth({
          id: userCredential.user.uid,
          email: userData.email,
          fullName: userData.fullName || '',
          phoneNumber: userData.phoneNumber || '',
          address: userData.address || '',
          state: userData.state || '',
          city: userData.city || '',
          pincode: userData.pincode || '',
          nearbyFamousPlace: userData.nearbyFamousPlace || '',
          photoURL: userData.photoURL || '',
          updatedAt: userData.updatedAt || '',
          role: 'admin'
        }, token);
        toast.success('Admin Login successful');
        navigate('/admin-dashboard');
      } else {
        // If user document doesn't exist but it's the admin email, create it
        if (email.toLowerCase() === 'bp9305968@gmail.com') {
          const adminData = {
            fullName: 'Admin',
            email: email.toLowerCase(),
            role: 'admin',
            updatedAt: new Date().toISOString()
          };
          await setDoc(userDocRef, adminData);
          setAuth({
            id: userCredential.user.uid,
            ...adminData,
            phoneNumber: '',
            address: '',
            state: '',
            city: '',
            pincode: '',
            nearbyFamousPlace: '',
            photoURL: ''
          }, token);
          toast.success('Admin Login successful');
          navigate('/admin-dashboard');
          return;
        }
        await signOut(auth);
        toast.error('User data not found');
      }
    } catch (error: any) {
      console.error("Admin Login error:", error);
      toast.error(error.message || 'Failed to login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-32 pb-10 bg-black">
      <div className={`w-full max-w-md p-8 rounded-3xl border border-emerald-500/30 bg-zinc-900 shadow-[0_0_50px_rgba(16,185,129,0.1)]`}>
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
            <LayoutDashboard className="w-8 h-8 text-emerald-400" />
          </div>
        </div>
        <h2 className="text-3xl font-bold mb-2 text-center text-white">Admin Access</h2>
        <p className="text-center text-zinc-500 text-sm mb-8">Enter your credentials to manage E-cyber-point</p>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Admin Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-black text-white outline-none focus:border-emerald-500 transition-all"
              placeholder="admin@ecyberpoint.com"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-black text-white outline-none focus:border-emerald-500 transition-all"
              placeholder="••••••••"
              required
            />
          </div>
          <button className="w-full py-4 rounded-xl font-bold bg-emerald-500 text-black hover:bg-emerald-400 transition-all mt-4 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            Login to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

const SettingsManager = ({ token }: { token: string | null }) => {
  const [socialLinks, setSocialLinks] = useState<any[]>([]);
  const [slides, setSlides] = useState<any[]>([]);
  const [newLink, setNewLink] = useState({ platform: 'Facebook', url: '' });
  const [newSlide, setNewSlide] = useState({ title: '', description: '', youtube_url: '', thumbnail_url: '' });
  const [editingSlide, setEditingSlide] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters long');
    }
    try {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPassword);
        toast.success('Admin password updated successfully!');
        setNewPassword('');
      } else {
        toast.error('No authenticated user found');
      }
    } catch (error: any) {
      console.error("Error updating password:", error);
      if (error.code === 'auth/requires-recent-login') {
        toast.error('Please logout and login again to change password');
      } else {
        toast.error('Failed to update password');
      }
    }
  };

  const fetchSettings = async () => {
    try {
      const linksSnapshot = await getDocs(collection(db, 'social_links'));
      const slidesSnapshot = await getDocs(collection(db, 'slides'));
      
      setSocialLinks(linksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setSlides(slidesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching settings:", error);
      toast.error('Failed to load settings.');
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleAddLink = async () => {
    if (!newLink.url) return toast.error('URL is required.');
    try {
      await addDoc(collection(db, 'social_links'), {
        platform: newLink.platform,
        url: newLink.url,
        created_at: serverTimestamp()
      });
      toast.success('Social link added!');
      setNewLink({ platform: 'Facebook', url: '' });
      fetchSettings();
      window.dispatchEvent(new Event('social-links-updated'));
    } catch (error) {
      toast.error('Error adding social link.');
    }
  };

  const handleDeleteLink = async (id: string) => {
    if (!confirm('Delete this social link?')) return;
    try {
      await deleteDoc(doc(db, 'social_links', id));
      toast.success('Social link deleted.');
      fetchSettings();
      window.dispatchEvent(new Event('social-links-updated'));
    } catch (error) {
      toast.error('Error deleting social link.');
    }
  };

  const handleAddSlide = async () => {
    if (!newSlide.title || !newSlide.youtube_url) return toast.error('Title and YouTube URL are required.');
    try {
      if (editingSlide) {
        await setDoc(doc(db, 'slides', editingSlide.id), {
          title: newSlide.title,
          description: newSlide.description,
          youtube_url: newSlide.youtube_url,
          thumbnail_url: newSlide.thumbnail_url,
          updated_at: serverTimestamp()
        }, { merge: true });
        toast.success('Slide updated!');
      } else {
        await addDoc(collection(db, 'slides'), {
          title: newSlide.title,
          description: newSlide.description,
          youtube_url: newSlide.youtube_url,
          thumbnail_url: newSlide.thumbnail_url,
          created_at: serverTimestamp()
        });
        toast.success('Slide added!');
      }
      setNewSlide({ title: '', description: '', youtube_url: '', thumbnail_url: '' });
      setEditingSlide(null);
      fetchSettings();
    } catch (error) {
      toast.error('Error saving slide.');
    }
  };

  const handleDeleteSlide = async (id: string) => {
    if (!confirm('Delete this slide?')) return;
    try {
      await deleteDoc(doc(db, 'slides', id));
      toast.success('Slide deleted.');
      fetchSettings();
    } catch (error) {
      toast.error('Error deleting slide.');
    }
  };

  return (
    <motion.div
      key="settings"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-8"
    >
      {/* Admin Password Manager */}
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50">
        <div className="p-6 border-b border-zinc-800">
          <h3 className="font-bold">Change Admin Password</h3>
        </div>
        <div className="p-6">
          <form onSubmit={handleChangePassword} className="flex flex-col md:flex-row gap-4">
            <input 
              type="password" 
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Enter new password (min 6 chars)"
              className="flex-1 px-4 py-3 rounded-xl border outline-none transition-all bg-black border-zinc-800 text-white focus:border-emerald-500"
              required
              minLength={6}
            />
            <button 
              type="submit"
              className="px-6 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all whitespace-nowrap"
            >
              Update Password
            </button>
          </form>
        </div>
      </div>

      {/* Social Links Manager */}
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50">
        <div className="p-6 border-b border-zinc-800">
          <h3 className="font-bold">Manage Social Media Links</h3>
        </div>
        <div className="p-6">
          {/* Form to add new link */}
          <div className="flex gap-4 mb-4">
            <select 
              value={newLink.platform}
              onChange={e => setNewLink({...newLink, platform: e.target.value})}
              className="flex-1 px-4 py-3 rounded-xl border outline-none transition-all bg-black border-zinc-800 text-white focus:border-emerald-500"
            >
              <option>Facebook</option>
              <option>Twitter</option>
              <option>Instagram</option>
              <option>YouTube</option>
              <option>LinkedIn</option>
              <option>GitHub</option>
              <option>WhatsApp</option>
              <option>Share</option>
            </select>
            <input 
              type="text" 
              placeholder="Enter URL" 
              value={newLink.url}
              onChange={e => setNewLink({...newLink, url: e.target.value})}
              className="flex-2 px-4 py-3 rounded-xl border outline-none transition-all bg-black border-zinc-800 text-white focus:border-emerald-500"
            />
            <button onClick={handleAddLink} className="px-6 py-3 rounded-xl font-bold transition-all bg-emerald-500 text-black hover:bg-emerald-400">Add Link</button>
          </div>
          <div className="space-y-2">
            {socialLinks.map(link => (
              <div key={link.id} className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-sm">{link.platform}</span>
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-xs text-zinc-400 hover:text-emerald-400 truncate">{link.url}</a>
                </div>
                <button onClick={() => handleDeleteLink(link.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-full">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Slider Manager */}
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50">
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
          <h3 className="font-bold">Manage Homepage Slider</h3>
          {editingSlide && (
            <button 
              onClick={() => {
                setEditingSlide(null);
                setNewSlide({ title: '', description: '', youtube_url: '', thumbnail_url: '' });
              }}
              className="text-xs font-bold text-red-500 hover:text-red-400"
            >
              CANCEL EDIT
            </button>
          )}
        </div>
        <div className="p-6">
          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input value={newSlide.title} onChange={e => setNewSlide({...newSlide, title: e.target.value})} type="text" placeholder="Title" className="w-full px-4 py-3 rounded-xl border outline-none transition-all bg-black border-zinc-800 text-white focus:border-emerald-500" />
              <input value={newSlide.description} onChange={e => setNewSlide({...newSlide, description: e.target.value})} type="text" placeholder="Description" className="w-full px-4 py-3 rounded-xl border outline-none transition-all bg-black border-zinc-800 text-white focus:border-emerald-500" />
            </div>
            <input value={newSlide.youtube_url} onChange={e => setNewSlide({...newSlide, youtube_url: e.target.value})} type="text" placeholder="YouTube Video URL" className="w-full px-4 py-3 rounded-xl border outline-none transition-all bg-black border-zinc-800 text-white focus:border-emerald-500" />
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-zinc-500 uppercase px-1">Custom Thumbnail URL (Optional)</label>
              <input value={newSlide.thumbnail_url} onChange={e => setNewSlide({...newSlide, thumbnail_url: e.target.value})} type="text" placeholder="https://... (Leave empty to auto-generate from YouTube)" className="w-full px-4 py-3 rounded-xl border outline-none transition-all bg-black border-zinc-800 text-white focus:border-emerald-500" />
            </div>
            <button onClick={handleAddSlide} className="w-full py-4 rounded-xl font-bold transition-all bg-emerald-500 text-black hover:bg-emerald-400">
              {editingSlide ? 'UPDATE SLIDE' : 'ADD SLIDE'}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {slides.map(slide => (
              <div key={slide.id} className="relative group bg-zinc-800/50 rounded-xl overflow-hidden aspect-video border border-zinc-800">
                <img 
                  src={slide.thumbnail_url || getYoutubeThumbnail(slide.youtube_url) || 'https://picsum.photos/seed/slide/1200/600'} 
                  alt={slide.title} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                  onError={handleImageError}
                />
                <div className="absolute inset-0 bg-black/60 p-4 flex flex-col justify-end">
                  <h4 className="font-bold text-sm text-white">{slide.title}</h4>
                  <p className="text-xs text-zinc-300 line-clamp-1">{slide.description}</p>
                </div>
                <div className="absolute top-2 right-2 flex gap-2">
                  <button 
                    onClick={() => {
                      setEditingSlide(slide);
                      setNewSlide({
                        title: slide.title,
                        description: slide.description || '',
                        youtube_url: slide.youtube_url,
                        thumbnail_url: slide.thumbnail_url || ''
                      });
                    }} 
                    className="p-2 bg-emerald-500 text-black rounded-full hover:bg-emerald-400 shadow-lg"
                    title="Edit Slide"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteSlide(slide.id)} 
                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-400 shadow-lg"
                    title="Delete Slide"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('inventory');
  const [inventoryType, setInventoryType] = useState('physical'); // 'physical' or 'digital'
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const { token, logout } = useAuthStore() as any;
  const { isDarkMode } = useThemeStore();
  const navigate = useNavigate();

  // Form State
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [newProduct, setNewProduct] = useState({
    name: '', description: '', mrp: '', discount: '', stock: '', 
    image_url: '', category: 'Mobile accessories', is_digital: false,
    sizes: [], colors: [], youtube_link: ''
  });

  const [editingService, setEditingService] = useState<any>(null);
  const [newService, setNewService] = useState({
    name: '', price: '', description: '', icon: 'Briefcase'
  });

  useEffect(() => {
    if (editingProduct) {
      setNewProduct({
        name: editingProduct.name || '',
        description: editingProduct.description || '',
        mrp: editingProduct.mrp?.toString() || '',
        discount: editingProduct.discount?.toString() || '',
        stock: editingProduct.stock?.toString() || '',
        image_url: editingProduct.image_url || '',
        category: editingProduct.category || 'Accessories',
        is_digital: !!editingProduct.is_digital,
        sizes: Array.isArray(editingProduct.sizes) ? editingProduct.sizes : safeParseJSON(editingProduct.sizes, []),
        colors: Array.isArray(editingProduct.colors) ? editingProduct.colors : safeParseJSON(editingProduct.colors, []),
        youtube_link: editingProduct.youtube_link || ''
      });
    } else {
      setNewProduct({
        name: '', description: '', mrp: '', discount: '', stock: '', 
        image_url: '', category: 'Mobile accessories', is_digital: false,
        sizes: [], colors: [], youtube_link: ''
      });
    }
  }, [editingProduct]);

  useEffect(() => {
    if (editingService) {
      setNewService({
        name: editingService.name || '',
        price: editingService.price?.toString() || '',
        description: editingService.description || '',
        icon: editingService.icon || 'Briefcase'
      });
    } else {
      setNewService({
        name: '', price: '', description: '', icon: 'Briefcase'
      });
    }
  }, [editingService]);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token, activeTab]);

  const fetchData = async () => {
    try {
      // Step 1: Fetch only essential data first for quick load
      const ordersSnap = await getDocs(collection(db, 'orders'));
      const o: any[] = ordersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      setOrders(o.sort((a: any, b: any) => {
        const dateA = a.created_at?.toDate ? a.created_at.toDate() : new Date(a.created_at);
        const dateB = b.created_at?.toDate ? b.created_at.toDate() : new Date(b.created_at);
        return dateB - dateA;
      }));

      // Step 2: Fetch other data in background
      const [productsSnap, servicesSnap, usersSnap] = await Promise.all([
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'services')),
        getDocs(collection(db, 'profiles'))
      ]);

      const p: any[] = productsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const sv: any[] = servicesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const users: any[] = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      const totalRevenue = o.filter(order => order.status === 'completed').reduce((sum, order) => sum + (Number(order.total) || 0), 0);
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayOrders = o.filter(order => {
        const orderDate = order.created_at?.toDate ? order.created_at.toDate() : new Date(order.created_at);
        return orderDate >= today;
      }).length;

      const completedOrders = o.filter(order => order.status === 'completed').length;

      setStats({
        totalUsers: users.length,
        totalOrders: o.length,
        todayOrders: todayOrders,
        completedOrders: completedOrders,
        revenue: totalRevenue,
        activeProducts: p.filter(prod => !prod.hidden).length
      });

      setProducts(p);
      setServices(sv);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Session expired or access denied');
      logout();
      navigate('/admin-login');
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const productData: any = {
        ...newProduct,
        mrp: Number(newProduct.mrp),
        discount: Number(newProduct.discount),
        stock: Number(newProduct.stock),
        hidden: 0,
        updated_at: serverTimestamp()
      };

      if (editingProduct) {
        await setDoc(doc(db, 'products', editingProduct.id), productData, { merge: true });
        toast.success('Product updated successfully!');
      } else {
        productData.created_at = serverTimestamp();
        await addDoc(collection(db, 'products'), productData);
        toast.success('Product published successfully!');
      }
      
      setEditingProduct(null);
      setNewProduct({
        name: '', description: '', mrp: '', discount: '', stock: '', 
        image_url: '', category: 'Mobile accessories', is_digital: false,
        sizes: [], colors: [], youtube_link: ''
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to save product');
    }
  };

  const toggleProductVisibility = async (id: string, currentHidden: number) => {
    try {
      await setDoc(doc(db, 'products', id), { hidden: currentHidden ? 0 : 1 }, { merge: true });
      toast.success(currentHidden ? 'Product unhidden' : 'Product hidden');
      fetchData();
    } catch (error) {
      toast.error('Failed to update product visibility');
    }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      toast.success('Product deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const serviceData: any = {
        ...newService,
        price: Number(newService.price),
        enabled: 1,
        updated_at: serverTimestamp()
      };

      if (editingService) {
        await setDoc(doc(db, 'services', editingService.id), serviceData, { merge: true });
        toast.success('Service updated!');
      } else {
        serviceData.created_at = serverTimestamp();
        await addDoc(collection(db, 'services'), serviceData);
        toast.success('Service added!');
      }
      
      setEditingService(null);
      setNewService({ name: '', price: '', description: '', icon: 'Briefcase' });
      fetchData();
    } catch (error) {
      toast.error('Failed to save service');
    }
  };

  const deleteService = async (id: string) => {
    if (!confirm('Delete this service?')) return;
    try {
      await deleteDoc(doc(db, 'services', id));
      toast.success('Service deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete service');
    }
  };

  const updateOrderStatus = async (id: string, status: string) => {
    try {
      const orderToUpdate = orders.find(o => o.id === id);
      
      if (status === 'confirmed' && orderToUpdate && orderToUpdate.status === 'pending') {
        const items = safeParseJSON(orderToUpdate.items, []);
        for (const item of items) {
          if (item.id) {
            const productRef = doc(db, 'products', item.id);
            const productSnap = await getDoc(productRef);
            if (productSnap.exists()) {
              const currentStock = Number(productSnap.data().stock) || 0;
              await setDoc(productRef, { stock: Math.max(0, currentStock - (item.quantity || 1)) }, { merge: true });
            }
          }
        }
      }

      await setDoc(doc(db, 'orders', id), { status, updated_at: serverTimestamp() }, { merge: true });
      toast.success(`Order marked as ${status}`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  if (!stats) return <div className="min-h-screen bg-black flex items-center justify-center text-emerald-400">Loading Admin Panel...</div>;

  return (
    <div className="min-h-screen bg-black text-white pb-10 pt-32 px-2 sm:px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold neon-text">Admin Control Panel</h1>
            <p className="text-zinc-500 text-sm">Manage inventory, orders and view analytics</p>
          </div>
          <button 
            onClick={() => { logout(); navigate('/'); }}
            className="flex items-center gap-2 px-6 py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl hover:bg-red-500 hover:text-white transition-all font-bold"
          >
            <LogOut className="w-4 h-4" /> EXIT
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Orders', value: stats.totalOrders, icon: Package, color: 'text-blue-400', bg: 'bg-blue-400/10' },
            { label: 'Today Orders', value: stats.todayOrders, icon: Clock, color: 'text-orange-400', bg: 'bg-orange-400/10' },
            { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
            { label: 'Revenue', value: `₹${stats.revenue}`, icon: IndianRupee, color: 'text-purple-400', bg: 'bg-purple-400/10' },
          ].map((stat, i) => (
            <div key={i} className={`p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm`}>
              <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-xs text-zinc-500 font-bold uppercase mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 bg-zinc-900/50 p-1 rounded-2xl border border-zinc-800 w-full md:w-fit">
          {['inventory', 'orders', 'history', 'settings'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-8 py-2.5 rounded-xl text-sm font-bold capitalize transition-all ${
                activeTab === tab ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'text-zinc-500 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'inventory' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Sub-toggle for Inventory Type */}
              <div className="flex items-center gap-4 p-1 bg-zinc-900 border border-zinc-800 rounded-2xl w-fit">
                <button 
                  onClick={() => setInventoryType('physical')}
                  className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${inventoryType === 'physical' ? 'bg-emerald-500 text-black' : 'text-zinc-500'}`}
                >
                  Physical Products
                </button>
                <button 
                  onClick={() => setInventoryType('digital')}
                  className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${inventoryType === 'digital' ? 'bg-emerald-500 text-black' : 'text-zinc-500'}`}
                >
                  Digital Services
                </button>
              </div>

              {inventoryType === 'physical' ? (
                <>
                  {/* Add Product Form */}
                  <div className="p-8 rounded-3xl border border-emerald-500/20 bg-zinc-900/50 backdrop-blur-md">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold flex items-center gap-2">
                        {editingProduct ? <Settings className="w-5 h-5 text-emerald-400" /> : <Plus className="w-5 h-5 text-emerald-400" />}
                        {editingProduct ? 'Edit Product' : 'Add New Product'}
                      </h3>
                      {editingProduct && (
                        <button 
                          onClick={() => setEditingProduct(null)}
                          className="text-xs font-bold text-red-500 hover:text-red-400 uppercase tracking-widest"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Product Name</label>
                        <input 
                          type="text" 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newProduct.name}
                          onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Category</label>
                        <select 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newProduct.category}
                          onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                        >
                          <option>Our service</option>
                          <option>Mobile fone</option>
                          <option>Mobile accessories</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Stock Qty</label>
                        <input 
                          type="number" 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newProduct.stock}
                          onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">MRP (₹)</label>
                        <input 
                          type="number" 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newProduct.mrp}
                          onChange={(e) => setNewProduct({...newProduct, mrp: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Discount (%)</label>
                        <input 
                          type="number" 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newProduct.discount}
                          onChange={(e) => setNewProduct({...newProduct, discount: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Image URL</label>
                        <input 
                          type="text" 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newProduct.image_url}
                          onChange={(e) => setNewProduct({...newProduct, image_url: e.target.value})}
                          placeholder="https://..."
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Sizes (comma-separated)</label>
                        <input 
                          type="text" 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newProduct.sizes}
                          onChange={(e) => setNewProduct({...newProduct, sizes: e.target.value.split(',')})}
                          placeholder="S, M, L, XL"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Colors (comma-separated)</label>
                        <input 
                          type="text" 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newProduct.colors}
                          onChange={(e) => setNewProduct({...newProduct, colors: e.target.value.split(',')})}
                          placeholder="Red, Blue, Green"
                        />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">YouTube Link</label>
                        <div className="flex gap-4">
                          <input 
                            type="text" 
                            className="flex-1 bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                            value={newProduct.youtube_link}
                            onChange={(e) => setNewProduct({...newProduct, youtube_link: e.target.value})}
                            placeholder="https://youtube.com/..."
                          />
                          {newProduct.youtube_link && getYoutubeThumbnail(newProduct.youtube_link) && (
                            <div className="w-24 h-14 rounded-lg overflow-hidden border border-zinc-800 shrink-0">
                              <img 
                                src={getYoutubeThumbnail(newProduct.youtube_link)!} 
                                className="w-full h-full object-cover"
                                alt="Preview"
                                onError={handleImageError}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="md:col-span-3 space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Description</label>
                        <textarea 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 h-24"
                          value={newProduct.description}
                          onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                        />
                      </div>
                      <div className="md:col-span-3 flex gap-4">
                        <button className="px-12 py-4 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)]">
                          {editingProduct ? 'UPDATE PRODUCT' : 'PUBLISH PRODUCT'}
                        </button>
                        {editingProduct && (
                          <button 
                            type="button"
                            onClick={() => setEditingProduct(null)}
                            className="px-8 py-4 bg-zinc-800 text-white font-bold rounded-xl hover:bg-zinc-700 transition-all"
                          >
                            CANCEL
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  {/* Product List */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {products.map((product) => {
                      const displayImage = product.image_url || (product.youtube_link ? getYoutubeThumbnail(product.youtube_link) : null) || `https://picsum.photos/seed/${product.id}/400/800`;
                      return (
                        <div key={product.id} className={`p-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm relative group ${product.hidden ? 'opacity-50' : ''}`}>
                          <div className="relative aspect-[9/16] rounded-xl overflow-hidden mb-4 group">
                            <img 
                              src={displayImage!} 
                              className="w-full h-full object-cover"
                              alt={product.name}
                              referrerPolicy="no-referrer"
                              onError={handleImageError}
                            />
                          {product.youtube_link && getYoutubeId(product.youtube_link) && (
                            <button 
                              onClick={() => setSelectedVideoId(getYoutubeId(product.youtube_link))}
                              className="absolute bottom-2 left-2 w-10 h-10 bg-red-600 rounded-full flex items-center justify-center shadow-lg hover:bg-red-700 transition-colors z-10"
                              title="Play Video"
                            >
                              <svg className="w-5 h-5 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </button>
                          )}
                          <div className="absolute top-2 right-2 flex flex-col gap-2 z-10">
                            <button 
                              onClick={() => toggleProductVisibility(product.id, product.hidden)}
                              className={`p-2.5 rounded-xl backdrop-blur-md shadow-lg transition-all ${product.hidden ? 'bg-emerald-500 text-black scale-110' : 'bg-black/60 text-white hover:bg-zinc-800'}`}
                              title={product.hidden ? 'Unhide Product' : 'Hide Product'}
                            >
                              {product.hidden ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                            </button>
                            <button 
                              onClick={() => {
                                setEditingProduct(product);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="p-2.5 bg-black/60 text-white rounded-xl backdrop-blur-md shadow-lg hover:bg-emerald-500 hover:text-black transition-all"
                              title="Edit Product"
                            >
                              <Settings className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => deleteProduct(product.id)}
                              className="p-2.5 bg-black/60 text-red-500 rounded-xl backdrop-blur-md shadow-lg hover:bg-red-500 hover:text-white transition-all"
                              title="Delete Product"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-bold text-sm leading-tight">{product.name}</h4>
                          {product.description && (
                            <p className="text-[10px] text-zinc-500 line-clamp-2">{product.description}</p>
                          )}
                          <div className="flex justify-between items-center">
                            <span className="text-emerald-400 font-bold">₹{product.mrp - (product.mrp * product.discount / 100)}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${product.stock > 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                              STOCK: {product.stock}
                            </span>
                          </div>
                          
                          {(product.sizes && safeParseJSON(product.sizes, []).length > 0) && (
                            <div className="flex flex-wrap gap-1">
                              <span className="text-[8px] font-bold text-zinc-500 uppercase">Sizes:</span>
                              {safeParseJSON(product.sizes, []).map((s: string) => (
                                <span key={s} className="px-1 py-0.5 rounded bg-zinc-800 text-[8px] text-zinc-400 border border-zinc-700">{s}</span>
                              ))}
                            </div>
                          )}

                          {(product.colors && safeParseJSON(product.colors, []).length > 0) && (
                            <div className="flex flex-wrap gap-1">
                              <span className="text-[8px] font-bold text-zinc-500 uppercase">Colors:</span>
                              {safeParseJSON(product.colors, []).map((c: string) => (
                                <span key={c} className="px-1 py-0.5 rounded bg-zinc-800 text-[8px] text-zinc-400 border border-zinc-700">{c}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  </div>
                </>
              ) : (
                <>
                  {/* Digital Services Form */}
                  <div className="p-8 rounded-3xl border border-emerald-500/20 bg-zinc-900/50 backdrop-blur-md">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-emerald-400" />
                      {editingService ? 'Edit Digital Service' : 'Add New Digital Service'}
                    </h3>
                    <form onSubmit={handleAddService} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Service Name</label>
                        <input 
                          type="text" 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newService.name}
                          onChange={(e) => setNewService({...newService, name: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Price (₹)</label>
                        <input 
                          type="number" 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newService.price}
                          onChange={(e) => setNewService({...newService, price: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Icon</label>
                        <select 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500"
                          value={newService.icon}
                          onChange={(e) => setNewService({...newService, icon: e.target.value})}
                        >
                          <option value="Briefcase">General Service</option>
                          <option value="CreditCard">Aadhaar/PAN Card</option>
                          <option value="Book">Passport Seva</option>
                          <option value="Activity">Abha Card (Health ID)</option>
                          <option value="Shield">Ayushman Card</option>
                          <option value="FileText">Certificates (Income/Caste)</option>
                          <option value="Car">Driving License</option>
                          <option value="UserCheck">Voter ID</option>
                          <option value="IndianRupee">Banking/Finance</option>
                          <option value="Users">Community Service</option>
                          <option value="Home">Residence/Housing</option>
                          <option value="Globe">Online/Digital Service</option>
                        </select>
                      </div>
                      <div className="md:col-span-3 space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase">Description</label>
                        <textarea 
                          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 h-24"
                          value={newService.description}
                          onChange={(e) => setNewService({...newService, description: e.target.value})}
                        />
                      </div>
                      <div className="md:col-span-3">
                        <button 
                          type="submit"
                          className="w-full py-4 bg-emerald-500 text-black rounded-xl font-bold uppercase tracking-widest hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
                        >
                          {editingService ? 'Update Service' : 'Add Service'}
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((service) => (
                      <div key={service.id} className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/50 relative group">
                        <div className="flex justify-between items-start mb-4">
                          <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
                            <Briefcase className="w-6 h-6" />
                          </div>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => setEditingService(service)}
                              className="p-2 bg-zinc-800 text-zinc-400 rounded-lg hover:bg-emerald-500 hover:text-black transition-all"
                            >
                              <Settings className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => deleteService(service.id)}
                              className="p-2 bg-zinc-800 text-zinc-400 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <h4 className="font-bold text-lg mb-1">{service.name}</h4>
                        <p className="text-emerald-400 font-bold mb-2">₹{service.price}</p>
                        <p className="text-sm text-zinc-500 line-clamp-2">{service.description}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          )}

          {activeTab === 'orders' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="rounded-3xl border border-zinc-800 bg-zinc-900/50 overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                  <thead>
                    <tr className="text-xs font-bold uppercase text-zinc-500 border-b border-zinc-800">
                      <th className="p-6">Order ID</th>
                      <th className="p-6">Customer & Address</th>
                      <th className="p-6">Items</th>
                      <th className="p-6">Total</th>
                      <th className="p-6">Status</th>
                      <th className="p-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {orders.filter(o => o.status === 'pending').map((order) => {
                      const items = safeParseJSON(order.items, []);
                      const address = safeParseJSON(order.shipping_address, {});
                      return (
                        <tr key={order.id} className="text-zinc-300 hover:bg-white/5 transition-colors">
                          <td className="p-6 font-mono">#{order.id}</td>
                          <td className="p-6">
                            <div className="font-bold text-white">{order.user_name}</div>
                            <div className="text-xs text-zinc-500 mb-2">{order.user_phone}</div>
                            {address.address && (
                              <div className="text-[10px] text-zinc-400 max-w-[200px] leading-tight">
                                {address.address}, {address.pincode}
                              </div>
                            )}
                          </td>
                          <td className="p-6">
                            <div className="space-y-1">
                              {items.map((item: any, i: number) => (
                                <div key={i} className="text-[10px]">
                                  <span className="font-bold text-white">{item.name}</span>
                                  <div className="text-zinc-500">
                                    Qty: {item.quantity} 
                                    {item.selectedSize && ` | Size: ${item.selectedSize}`}
                                    {item.selectedColor && ` | Color: ${item.selectedColor}`}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="p-6 font-bold text-emerald-400">₹{order.total}</td>
                        <td className="p-6">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                            order.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' : 
                            order.status === 'confirmed' ? 'bg-blue-500/10 text-blue-500' :
                            order.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' :
                            'bg-red-500/10 text-red-500'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="p-6">
                          <div className="flex gap-2">
                            <button 
                              onClick={() => updateOrderStatus(order.id, 'confirmed')}
                              className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white"
                              title="Confirm Order"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => updateOrderStatus(order.id, 'cancelled')}
                              className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white"
                              title="Cancel Order"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-8 rounded-3xl border border-zinc-800 bg-zinc-900/50">
                  <h4 className="text-zinc-500 text-xs font-bold uppercase mb-2">Total Sales</h4>
                  <p className="text-4xl font-bold text-emerald-400">₹{stats.revenue}</p>
                </div>
                <div className="p-8 rounded-3xl border border-zinc-800 bg-zinc-900/50">
                  <h4 className="text-zinc-500 text-xs font-bold uppercase mb-2">Completed Orders</h4>
                  <p className="text-4xl font-bold text-white">{stats.completedOrders}</p>
                </div>
                <div className="p-8 rounded-3xl border border-zinc-800 bg-zinc-900/50">
                  <h4 className="text-zinc-500 text-xs font-bold uppercase mb-2">Active Users</h4>
                  <p className="text-4xl font-bold text-white">{stats.totalUsers}</p>
                </div>
              </div>

              <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
                <div className="p-6 border-b border-zinc-800">
                  <h3 className="font-bold">Order History</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[700px]">
                  <thead>
                    <tr className="text-xs font-bold uppercase text-zinc-500 border-b border-zinc-800">
                      <th className="p-6">Order ID</th>
                      <th className="p-6">Customer & Address</th>
                      <th className="p-6">Items</th>
                      <th className="p-6">Total</th>
                      <th className="p-6">Status</th>
                      <th className="p-6">Date</th>
                      <th className="p-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {orders.filter(o => o.status !== 'pending').map((order) => {
                      const items = safeParseJSON(order.items, []);
                      const address = safeParseJSON(order.shipping_address, {});
                      return (
                        <tr key={order.id} className="text-zinc-300">
                          <td className="p-6 font-mono">#{order.id}</td>
                          <td className="p-6">
                            <div className="font-bold text-white">{order.user_name}</div>
                            <div className="text-xs text-zinc-500 mb-2">{order.user_phone}</div>
                            {address.address && (
                              <div className="text-[10px] text-zinc-400 max-w-[200px] leading-tight">
                                {address.address}, {address.pincode}
                              </div>
                            )}
                          </td>
                          <td className="p-6">
                            <div className="space-y-1">
                              {items.map((item: any, i: number) => (
                                <div key={i} className="text-[10px]">
                                  <span className="font-bold text-white">{item.name}</span>
                                  <div className="text-zinc-500">
                                    Qty: {item.quantity} 
                                    {item.selectedSize && ` | Size: ${item.selectedSize}`}
                                    {item.selectedColor && ` | Color: ${item.selectedColor}`}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="p-6 font-bold text-emerald-400">₹{order.total}</td>
                        <td className="p-6">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                            order.status === 'confirmed' ? 'bg-blue-500/10 text-blue-500' :
                            order.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' :
                            'bg-red-500/10 text-red-500'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="p-6 text-sm">{new Date(order.created_at).toLocaleDateString()}</td>
                        <td className="p-6">
                          <div className="flex gap-2">
                            {order.status === 'confirmed' && (
                              <button 
                                onClick={() => updateOrderStatus(order.id, 'completed')}
                                className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg hover:bg-emerald-500 hover:text-black"
                                title="Complete Order"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                            )}
                            <button 
                              onClick={async () => {
                                if(confirm('Delete this order?')) {
                                  const res = await fetch(`/api/admin/orders/${order.id}`, {
                                    method: 'DELETE',
                                    headers: { 'Authorization': `Bearer ${token}` }
                                  });
                                  if(res.ok) {
                                    toast.success('Order deleted');
                                    fetchData();
                                  }
                                }
                              }}
                              className="p-2 bg-zinc-800 text-zinc-400 rounded-lg hover:bg-red-500 hover:text-white"
                              title="Delete Order"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  </tbody>
                </table>
                </div>
              </div>
            </motion.div>
          )}
          {activeTab === 'settings' && <SettingsManager token={token} />}
        </AnimatePresence>

        {/* Admin Video Modal */}
        <AnimatePresence>
          {selectedVideoId && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
              onClick={() => setSelectedVideoId(null)}
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative w-full max-w-[400px] aspect-[9/16] bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10"
                onClick={e => e.stopPropagation()}
              >
                <iframe 
                  src={`https://www.youtube.com/embed/${selectedVideoId}?autoplay=1`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                <button 
                  onClick={() => setSelectedVideoId(null)}
                  className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-red-500 transition-colors"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};


// --- Main App ---

const Footer = () => {
  const { isDarkMode } = useThemeStore();
  const { links: socialLinks } = useSocialStore();

  return (
    <footer className={`py-12 border-t transition-colors duration-300 ${isDarkMode ? 'bg-zinc-950 border-emerald-500/10' : 'bg-white border-gray-200'}`}>
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            E-cyber-point
          </h3>
          <p className={`text-sm font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>Your one-stop digital service center for all government documents and mobile accessories.</p>
        </div>
        <div>
          <h4 className="font-bold mb-4">Quick Links</h4>
          <ul className={`space-y-2 text-sm font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/products">Accessories</Link></li>
            <li><Link to="/track-order">Track Order</Link></li>
            <li><Link to="/admin-login" className="opacity-50 hover:opacity-100 transition-opacity">Admin Login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Contact Us</h4>
          <ul className={`space-y-2 text-sm font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-900'}`}>
            <li>Call me: 9305968628</li>
            <li>WhatsApp: 9517647952</li>
            <li>Email: Shrimantprasad1@gmail.com</li>
            <li>Address: बिंदा नगर पोनी रोड शुक्लागंज उन्नाव uttar pradesh 209862 near by मिश्रा मैरिज लॉन या नागेश्वर महादेव मंदिर के पास दुकान है</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Follow Us</h4>
          <div className="flex gap-4">
            {socialLinks.filter(l => l.platform.toLowerCase() !== 'share').map(link => {
              const getIcon = (platform: string) => {
                switch (platform.toLowerCase()) {
                  case 'facebook': return Facebook;
                  case 'twitter': return Twitter;
                  case 'instagram': return Instagram;
                  case 'youtube': return Youtube;
                  case 'linkedin': return Linkedin;
                  case 'github': return Github;
                  case 'whatsapp': return MessageCircle;
                  default: return ExternalLink;
                }
              };
              const Icon = getIcon(link.platform);
              return (
                <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-zinc-900 text-emerald-400 hover:bg-emerald-400 hover:text-black transition-all">
                  <Icon className="w-5 h-5" />
                </a>
              );
            })}
            <button 
              onClick={() => {
                const shareLink = socialLinks.find(l => l.platform.toLowerCase() === 'share');
                const shareUrl = shareLink ? shareLink.url : window.location.href;
                const shareData = {
                  title: 'E-cyber-point',
                  text: 'Check out E-cyber-point for digital services and mobile accessories!',
                  url: shareUrl
                };
                if (navigator.share) {
                  navigator.share(shareData).catch(err => {
                    if (err.name !== 'AbortError') {
                      navigator.clipboard.writeText(shareUrl).then(() => {
                        toast.success('Link copied to clipboard!');
                      }).catch(e => console.error('Clipboard error:', e));
                    }
                  });
                } else {
                  navigator.clipboard.writeText(shareUrl).then(() => {
                    toast.success('Link copied to clipboard!');
                  }).catch(e => console.error('Clipboard error:', e));
                }
              }}
              className="p-2 rounded-full bg-zinc-900 text-emerald-400 hover:bg-emerald-400 hover:text-black transition-all"
              title="Share App"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-zinc-900 text-center text-zinc-600 text-xs flex flex-col items-center gap-2 pb-10 md:pb-0">
        <div className="flex gap-4 justify-center">
          <Link to="/track-order" className="hover:text-emerald-400 transition-colors">Track Order</Link>
          <span>|</span>
          <Link to="/terms" className="hover:text-emerald-400 transition-colors">Terms & Conditions</Link>
          <span>|</span>
          <Link to="/privacy" className="hover:text-emerald-400 transition-colors">Privacy Policy</Link>
        </div>
        <p>© {new Date().getFullYear()} E-cyber-point. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

const Terms = () => {
  const { isDarkMode } = useThemeStore();
  return (
    <div className="pb-10 pt-32 px-4 max-w-4xl mx-auto">
      <h2 className={`text-3xl font-bold mb-8 ${isDarkMode ? 'text-white' : 'text-black'}`}>Terms & Conditions</h2>
      <div className={`p-8 rounded-3xl border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800 text-zinc-300' : 'bg-white border-gray-200 text-zinc-700'}`}>
        <p className="mb-4">Welcome to E-cyber-point. By accessing and using our app, you agree to comply with the following terms and conditions.</p>
        <h3 className="text-xl font-bold mt-6 mb-2">1. Services</h3>
        <p className="mb-4">We provide digital services and mobile accessories. Delivery of physical products is scheduled for every Sunday.</p>
        <h3 className="text-xl font-bold mt-6 mb-2">2. User Accounts</h3>
        <p className="mb-4">Users must provide accurate information during registration. You are responsible for maintaining the confidentiality of your account credentials.</p>
        <h3 className="text-xl font-bold mt-6 mb-2">3. Payments</h3>
        <p className="mb-4">All payments must be completed as per the selected payment method. We reserve the right to cancel orders in case of payment failure.</p>
      </div>
    </div>
  );
};

const Privacy = () => {
  const { isDarkMode } = useThemeStore();
  return (
    <div className="pb-10 pt-32 px-4 max-w-4xl mx-auto">
      <h2 className={`text-3xl font-bold mb-8 ${isDarkMode ? 'text-white' : 'text-black'}`}>Privacy Policy</h2>
      <div className={`p-8 rounded-3xl border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800 text-zinc-300' : 'bg-white border-gray-200 text-zinc-700'}`}>
        <p className="mb-4">Your privacy is important to us. This policy explains how we collect, use, and protect your personal information.</p>
        <h3 className="text-xl font-bold mt-6 mb-2">1. Information Collection</h3>
        <p className="mb-4">We collect information such as your name, email, phone number, and address when you register or place an order.</p>
        <h3 className="text-xl font-bold mt-6 mb-2">2. Use of Information</h3>
        <p className="mb-4">Your information is used to process orders, deliver products, and improve our services. We do not sell your data to third parties.</p>
        <h3 className="text-xl font-bold mt-6 mb-2">3. Data Security</h3>
        <p className="mb-4">We implement security measures to protect your personal data from unauthorized access or disclosure.</p>
      </div>
    </div>
  );
};

const OrderTracking = () => {
  const { isDarkMode } = useThemeStore();
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      setOrderId(id);
      trackOrder(id);
    }
  }, [searchParams]);

  const trackOrder = async (id: string) => {
    if (!id.trim()) return;
    setIsLoading(true);
    setError('');
    setOrder(null);
    try {
      const docRef = doc(db, 'orders', id.trim());
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setOrder({ id: docSnap.id, ...docSnap.data() });
      } else {
        setError('Order not found. Please check the ID and try again.');
      }
    } catch (err) {
      console.error("Error tracking order:", err);
      setError('Failed to track order. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    trackOrder(orderId);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-32 pb-12">
      <div className="text-center mb-12">
        <h1 className={`text-4xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-black'}`}>Track Your Order</h1>
        <p className="text-zinc-500">Enter your Order ID to see real-time status and delivery updates.</p>
      </div>

      <div className={`p-8 rounded-3xl border mb-12 ${isDarkMode ? 'bg-zinc-900 border-emerald-500/20' : 'bg-white border-gray-100 shadow-xl'}`}>
        <form onSubmit={handleTrack} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input 
              type="text" 
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Enter Order ID (e.g. #12345)"
              className={`w-full pl-12 pr-4 py-4 rounded-2xl border outline-none transition-all font-bold ${isDarkMode ? 'bg-black border-zinc-800 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-200 text-black focus:border-emerald-600'}`}
            />
          </div>
          <button 
            type="submit"
            disabled={isLoading}
            className={`px-8 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${isDarkMode ? 'bg-emerald-500 text-black hover:bg-emerald-400' : 'bg-emerald-600 text-white hover:bg-emerald-700'} disabled:opacity-50`}
          >
            {isLoading ? 'Tracking...' : (
              <>
                <MapPin className="w-5 h-5" />
                Track Order
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium flex items-center gap-2">
            <XCircle className="w-5 h-5" />
            {error}
          </div>
        )}
      </div>

      {order && (
        <div className="space-y-6">
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>Order Details</h2>
          <OrderCard order={order} />
        </div>
      )}
    </div>
  );
};

export default function App() {
  const { isDarkMode } = useThemeStore();
  const { user, setAuth } = useAuthStore();
  const { setLinks } = useSocialStore();

  useEffect(() => {
    const fetchSocialLinks = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'social_links'));
        const links = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
        setLinks(links);
      } catch (err) {
        console.error("Failed to fetch social links in App", err);
      }
    };
    fetchSocialLinks();
    window.addEventListener('social-links-updated', fetchSocialLinks);
    return () => window.removeEventListener('social-links-updated', fetchSocialLinks);
  }, [setLinks]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(db, 'profiles', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          const userData = userDoc.data();
          
          // Auto-upgrade bp9305968@gmail.com to admin
          if (firebaseUser.email?.toLowerCase() === 'bp9305968@gmail.com' && userData.role !== 'admin') {
            await setDoc(userDocRef, { role: 'admin' }, { merge: true });
            userData.role = 'admin';
          }

          setAuth({
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            role: userData.role || 'user',
            fullName: userData.fullName || '',
            phoneNumber: userData.phoneNumber || '',
            address: userData.address || '',
            state: userData.state || '',
            city: userData.city || '',
            pincode: userData.pincode || '',
            nearbyFamousPlace: userData.nearbyFamousPlace || '',
            photoURL: userData.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.fullName || firebaseUser.email || 'User')}`,
            updatedAt: userData.updatedAt || new Date().toISOString()
          }, 'firebase-token');
        } else {
          // Auto-create profile if it doesn't exist
          const isAdmin = firebaseUser.email?.toLowerCase() === 'bp9305968@gmail.com';
          const newProfile = {
            fullName: isAdmin ? 'Admin' : '',
            email: firebaseUser.email || '',
            phoneNumber: '',
            address: '',
            state: '',
            city: '',
            pincode: '',
            nearbyFamousPlace: '',
            photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(firebaseUser.email || 'User')}`,
            userId: firebaseUser.uid,
            role: isAdmin ? 'admin' : 'user',
            updatedAt: new Date().toISOString()
          };
          await setDoc(userDocRef, newProfile);
          
          setAuth({
            id: firebaseUser.uid,
            ...newProfile
          }, 'firebase-token');
        }
      } else {
        setAuth(null, null);
      }
    });
    return () => unsubscribe();
  }, [setAuth]);

  return (
    <Router>
      <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-black text-white' : 'bg-gray-50 text-black'}`}>
        <Toaster position="top-center" />
        <Navbar />
        
        <main className="min-h-screen">
          <Routes>
            <Route path="/login" element={!user ? <Auth /> : <Navigate to="/" />} />
            <Route path="/register" element={!user ? <Auth /> : <Navigate to="/" />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/products" element={<Products />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            
            {/* Protected Routes */}
            <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
            <Route path="/orders" element={user ? <Orders /> : <Navigate to="/login" />} />
            <Route path="/track-order" element={user ? <OrderTracking /> : <Navigate to="/login" />} />
            
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin-dashboard" element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/admin-login" />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}
