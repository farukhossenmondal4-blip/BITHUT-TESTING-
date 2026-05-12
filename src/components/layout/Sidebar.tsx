import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, ShoppingCart, Coins, Users, Wallet as WalletIcon, User, Settings as SettingsIcon, LogOut, ShieldCheck, Clock, Network as NetworkIcon, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";
import { Logo } from "../common/Logo";
import { auth, db } from "../../lib/firebase";
import { signOut } from "firebase/auth";
import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: ShoppingCart, label: "Marketplace", path: "/marketplace" },
  { icon: Clock, label: "NFT Reserve", path: "/reserve" },
  { icon: Coins, label: "NFT Staking", path: "/staking" },
  { icon: Users, label: "My Referrals", path: "/referral" },
  { icon: NetworkIcon, label: "Binary Tree", path: "/network" },
  { icon: WalletIcon, label: "My Wallet", path: "/wallet" },
  { icon: ShieldCheck, label: "Security", path: "/security" },
  { icon: SettingsIcon, label: "Settings", path: "/settings" },
  { icon: ShieldCheck, label: "Admin Panel", path: "/admin" },
];

export default function Sidebar() {
  const location = useLocation();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (!auth.currentUser) return;
    const unsub = onSnapshot(doc(db, "users", auth.currentUser.uid), (doc) => {
      if (doc.exists()) setUser(doc.data());
    });
    return () => unsub();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    window.location.reload();
  };

  return (
    <aside className="w-64 bg-slate-900/40 backdrop-blur-xl border-r border-white/5 flex flex-col hidden md:flex z-10 transition-all duration-300">
      <div className="p-8">
        <Link to="/" className="flex items-center gap-3">
          <Logo size={32} />
          <span className="text-xl font-black tracking-tighter uppercase italic flex items-center">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-blue-500 bg-clip-text text-transparent">BITHUT</span>
            <span className="bg-gradient-to-r from-orange-400 to-yellow-500 bg-clip-text text-transparent">NFT</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group",
                isActive 
                  ? "bg-white/5 text-neon-cyan border border-white/10 shadow-[0_0_20px_rgba(34,211,238,0.1)]" 
                  : "text-slate-400 hover:text-white hover:bg-white/5 opacity-60 hover:opacity-100"
              )}
            >
              <item.icon className={cn("w-4 h-4", isActive ? "neon-text-cyan" : "")} />
              <span className="text-sm font-semibold uppercase tracking-wider">{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="active-dot"
                  className="ml-auto w-2 h-2 bg-neon-cyan rounded-full shadow-[0_0_8px_#22d3ee]"
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-2">
        <Link
          to="/profile"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-gray-100 hover:bg-white/5 transition-all group"
        >
          <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 overflow-hidden">
            <img 
              src={user?.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${auth.currentUser?.uid}`} 
              alt="Avatar" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-black truncate text-white uppercase italic tracking-tighter">{user?.fullName || "User Identity"}</span>
            <span className="text-[9px] font-bold text-neon-cyan/70 font-mono">{user?.memberId || "LOADING..."}</span>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-400/5 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
