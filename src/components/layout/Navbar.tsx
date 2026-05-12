import { useState, useRef, useEffect } from "react";
import { Search, Bell, Menu, Wallet, LogOut, User, Settings, Shield } from "lucide-react";
import { auth } from "../../lib/firebase";
import { signOut } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut(auth);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-20 bg-slate-900/20 backdrop-blur-md border-b border-white/5 px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4 flex-1">
        <button className="md:hidden p-2 hover:bg-white/5 rounded-lg">
          <Menu className="w-6 h-6" />
        </button>
        <div className="bg-slate-800/50 px-4 py-2 rounded-full border border-white/10 flex items-center gap-3">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-[11px] font-mono text-slate-400 tracking-wider">0x71C...492b</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative p-2 hover:bg-white/5 rounded-lg transition-all group">
          <Bell className="w-5 h-5 text-slate-400 group-hover:text-neon-cyan transition-colors" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-neon-purple rounded-full shadow-neon-purple"></span>
        </button>

        <div className="hidden sm:flex flex-col items-end">
          <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">VIP Level 4</span>
          <span className="text-sm font-black text-white uppercase italic tracking-tighter">Elite Overlord</span>
        </div>

        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="w-10 h-10 rounded-full bg-gradient-to-tr from-neon-purple to-neon-cyan p-[2px] shadow-lg hover:scale-105 transition-transform"
          >
            <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center overflow-hidden">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            </div>
          </button>

          <AnimatePresence>
            {isProfileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-4 w-60 bg-slate-900/90 border border-white/10 rounded-2xl backdrop-blur-xl shadow-2xl p-2 z-50 overflow-hidden"
              >
                <div className="p-4 border-b border-white/5 mb-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Authenticated as</p>
                  <p className="text-sm font-black text-white uppercase italic tracking-tighter truncate">Elite Overlord</p>
                  <p className="text-[10px] font-mono text-neon-cyan mt-1">ID: 4892-X-99</p>
                </div>
                
                <div className="space-y-1">
                  <Link 
                    to="/profile" 
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all group"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <User className="w-4 h-4 group-hover:text-neon-cyan" />
                    <span className="text-xs font-bold uppercase tracking-wider">My Profile</span>
                  </Link>
                  <Link 
                    to="/wallet" 
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all group"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <Wallet className="w-4 h-4 group-hover:text-neon-cyan" />
                    <span className="text-xs font-bold uppercase tracking-wider">Account Balance</span>
                  </Link>
                  <Link 
                    to="/admin" 
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all group"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <Shield className="w-4 h-4 group-hover:text-neon-purple" />
                    <span className="text-xs font-bold uppercase tracking-wider">Admin Console</span>
                  </Link>
                </div>

                <div className="mt-2 pt-2 border-t border-white/5">
                  <button 
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-400/5 transition-all group"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Secure Logout</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
