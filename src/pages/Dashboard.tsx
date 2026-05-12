import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { TrendingUp, Users, Wallet, Trophy, ArrowUpRight, Zap, Gem, Clock, Activity, ArrowDownRight, User, Shield, FileCheck, Settings, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { db, auth } from "../lib/firebase";
import { addUSDTToWallet } from "../lib/wallet";
import { doc, onSnapshot, query, collection, where, orderBy, limit } from "firebase/firestore";
import { cn } from "../lib/utils";

const data = [
  { name: "Mon", value: 4000 },
  { name: "Tue", value: 3000 },
  { name: "Wed", value: 5000 },
  { name: "Thu", value: 2780 },
  { name: "Fri", value: 1890 },
  { name: "Sat", value: 2390 },
  { name: "Sun", value: 3490 },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState<any>(null);
  const [statsData, setStatsData] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const dashboardOptions = [
    { name: "Profile", icon: User, path: "/profile" },
    { name: "Security", icon: Shield, path: "/security" },
    { name: "Wallet", icon: Wallet, path: "/wallet" },
    { name: "KYC Verification", icon: FileCheck, path: "/kyc" },
    { name: "Settings", icon: Settings, path: "/settings" },
  ];

  useEffect(() => {
    if (!auth.currentUser) return;

    const unsubUser = onSnapshot(doc(db, "users", auth.currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData(data);
        
        setStatsData([
          { label: "Total Balance", value: (data.walletBalance || 0).toLocaleString(), currency: "USDT", icon: Wallet, color: "cyan" },
          { label: "Daily Profit", value: (data.todayEarnings || 0).toLocaleString(), currency: "USDT", icon: Zap, color: "purple" },
          { label: "Referral Income", value: (data.totalEarnings || 0).toLocaleString(), currency: "USDT", icon: Users, color: "pink" },
          { label: "Mining Power", value: (data.leftChildCount + data.rightChildCount || 0).toLocaleString(), currency: "GH/s", icon: Gem, color: "blue" },
        ]);
      }
      setLoading(false);
    });

    const q = query(
      collection(db, "transactions"), 
      where("userId", "==", auth.currentUser.uid),
      orderBy("createdAt", "desc"),
      limit(5)
    );
    const unsubTX = onSnapshot(q, (snap) => {
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubUser();
      unsubTX();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white leading-none">
            User <span className="text-cyan-400">Dashboard</span>
          </h1>
          <p className="text-slate-400 mt-3 font-medium uppercase tracking-[0.2em] text-[10px]">Portal Alpha v2.4 // Synchronized</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={async () => {
              try {
                await addUSDTToWallet(500);
                alert("500 USDT added to your wallet successfully!");
              } catch (error) {
                console.error("Deposit error:", error);
                alert(`Failed to deposit USDT: ${error instanceof Error ? error.message : String(error)}`);
              }
            }}
            className="bg-cyan-400 text-black px-6 py-2 rounded-xl font-bold text-xs uppercase tracking-widest hover:scale-105 transition-all"
          >
            Quick Deposit (500 USDT)
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {dashboardOptions.map((option) => (
          <button
            key={option.name}
            onClick={() => navigate(option.path)}
            className="glass-card p-4 flex flex-col items-center gap-3 hover:border-cyan-500/50 transition-all group border-white/5"
          >
            <option.icon className="w-6 h-6 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">{option.name}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 relative overflow-hidden group border-white/5 hover:border-white/10"
          >
            <div className={cn(
              "absolute -top-12 -right-12 w-32 h-32 rounded-full blur-[60px] opacity-20",
              stat.color === "cyan" ? "bg-cyan-500" : stat.color === "purple" ? "bg-purple-500" : stat.color === "pink" ? "bg-pink-500" : "bg-blue-500"
            )}></div>
            
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-500">{stat.label}</span>
              <stat.icon className={cn("w-4 h-4", stat.color === "cyan" ? "text-cyan-400" : stat.color === "purple" ? "text-purple-400" : stat.color === "pink" ? "text-pink-400" : "text-blue-400")} />
            </div>
            
            <div className="flex items-baseline gap-2">
              <h2 className="text-3xl font-black tracking-tight text-white">{stat.value}</h2>
              <span className="text-[10px] font-bold text-slate-500 uppercase">{stat.currency}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card p-8 border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black uppercase italic tracking-tighter">Earnings Analytics</h3>
            <div className="flex gap-2">
              <span className="px-2 py-1 rounded bg-cyan-400/10 text-cyan-400 text-[10px] font-black uppercase">Live</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" hide />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#09090b", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px" }}
                  itemStyle={{ color: "#22d3ee" }}
                />
                <Area type="monotone" dataKey="value" stroke="#22d3ee" strokeWidth={3} fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-8 border-white/5">
          <div className="flex items-center gap-3 mb-8">
            <Activity className="w-5 h-5 text-cyan-400" />
            <h3 className="text-xl font-black uppercase italic tracking-tighter">Recent Activity</h3>
          </div>
          <div className="space-y-6">
            {transactions.length > 0 ? transactions.map((tx, i) => (
              <div key={tx.id || i} className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center border border-white/5",
                    tx.amount > 0 ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-500"
                  )}>
                    {tx.amount > 0 ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase italic tracking-tight text-white">{tx.type || "Earnings"}</p>
                    <p className="text-[9px] font-bold text-slate-500 uppercase">{tx.createdAt?.toDate ? new Date(tx.createdAt.toDate()).toLocaleDateString() : "Processing"}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn("text-xs font-black italic", tx.amount > 0 ? "text-green-400" : "text-red-500")}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount?.toFixed(2) || "0.00"}
                  </p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">USDT</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-12 opacity-20">
                <Clock className="w-12 h-12 mx-auto mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest">Initial Sync Required</p>
              </div>
            )}
          </div>
          <button className="w-full mt-10 py-3 rounded-xl border border-white/5 text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/5 transition-all">
            History Explorer
          </button>
        </div>
      </div>
    </div>
  );
}
