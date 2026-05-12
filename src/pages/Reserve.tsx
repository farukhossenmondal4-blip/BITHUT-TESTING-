import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Wallet, 
  Target, 
  ChevronDown, 
  Info, 
  CheckCircle2, 
  Clock,
  ArrowRightLeft,
  Lock,
  Trophy,
  Layers
} from "lucide-react";
import { auth, db } from "../lib/firebase";
import { doc, getDoc, updateDoc, arrayUnion, onSnapshot } from "firebase/firestore";
import { purchaseNFT, sellNFT } from "../services/networkService";

const levelData = {
  "LV 1": { rate: "1.8-1.95%", mult: 0.0185, minRank: "Starter", rankReq: 0 },
  "LV 2": { rate: "2.2-2.5%", mult: 0.0235, minRank: "Elite Member", rankReq: 1 },
  "LV 3": { rate: "3.1-3.5%", mult: 0.033, minRank: "Pro Ninja", rankReq: 2 },
};

const tabs = ["Today's", "Reserve", "Collection"];

export default function Reserve() {
  const [activeTab, setActiveTab] = useState("Reserve");
  const [selectedLevel, setSelectedLevel] = useState<"LV 1" | "LV 2" | "LV 3">("LV 1");
  const [selectedRange, setSelectedRange] = useState("30 - 5K");
  
  // User Data
  const [userData, setUserData] = useState<any>(null);
  const [walletBalance, setWalletBalance] = useState(229.11);
  const [todayEarnings, setTodayEarnings] = useState(0.16);
  const [collection, setCollection] = useState<any[]>([]);
  const [salesHistory, setSalesHistory] = useState<any[]>([]);
  const [isMinting, setIsMinting] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      if (auth.currentUser) {
        const userRef = doc(db, "users", auth.currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          setUserData(data);
          // In a real app we'd fetch balance and collection from Firestore
          // For the demo, we'll initialize with some defaults if they don't exist
        }
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    if (auth.currentUser) {
      const unsub = onSnapshot(doc(db, "users", auth.currentUser.uid), (doc) => {
        if (doc.exists()) {
          setUserData(doc.data());
          setWalletBalance(doc.data().walletBalance || 0);
        }
      });
      return () => unsub();
    }
  }, []);

  const handleConfirmPurchase = async () => {
    // Rank Check
    const currentRank = userData?.vipLevel || 1; 
    const requiredRank = levelData[selectedLevel].rankReq + 1; // Adjusting to 1-indexed

    if (currentRank < requiredRank) {
      alert(`Access Denied! ${selectedLevel} requires "${levelData[selectedLevel].minRank}" rank. Visit Referral page to upgrade.`);
      return;
    }

    if (walletBalance < 30) {
      alert("Insufficient balance for reservation! Minimum 30 USDT required.");
      return;
    }

    setIsMinting(true);
    try {
      const price = Math.floor(Math.random() * (5000 - 30 + 1)) + 30;
      if (walletBalance < price) {
        alert("Insufficient balance for this random asset price!");
        setIsMinting(false);
        return;
      }

      await purchaseNFT(auth.currentUser!.uid, price, selectedLevel, userData?.fullName || "User");

      const newNft = {
        id: Date.now(),
        name: `Asset #${Math.floor(Math.random() * 9999)}`,
        price: price,
        level: selectedLevel,
        purchaseDate: new Date().toLocaleTimeString(),
        image: `https://picsum.photos/seed/${Date.now()}/400/400`
      };

      setCollection([...collection, newNft]);
      setIsMinting(false);
      setActiveTab("Collection");
    } catch (error) {
      console.error(error);
      setIsMinting(false);
    }
  };

  const handleSell = async (nft: any) => {
    const profit = nft.price * levelData[selectedLevel].mult;
    const totalReturn = nft.price + profit;
    
    try {
      await sellNFT(auth.currentUser!.uid, profit, totalReturn, userData?.fullName || "User");

      const saleRecord = {
        id: Date.now(),
        name: nft.name,
        profit: profit,
        total: totalReturn,
        time: new Date().toLocaleTimeString(),
        level: nft.level,
        image: nft.image
      };

      setSalesHistory([saleRecord, ...salesHistory]);
      setTodayEarnings(prev => prev + profit);
      setCollection(collection.filter(item => item.id !== nft.id));
      
      alert(`NFT Liquidated! Received ${totalReturn.toFixed(2)} USDT. Daily Profit Updated.`);
    } catch (error) {
      console.error(error);
    }
  };

  const currentStats = [
    { label: "Today Earnings", value: todayEarnings.toFixed(2), color: "border-l-neon-cyan" },
    { label: "Cumulative Income", value: (107.58 + (todayEarnings - 0.16)).toFixed(2), color: "border-l-green-500" },
    { label: "Team Benefits", value: "0.33", color: "border-l-gray-400" },
    { label: "Reservation range", value: "30 ~ 5,000", color: "border-l-orange-500" },
    { label: "Wallet Balance", value: walletBalance.toFixed(2), color: "border-l-neon-cyan" },
    { label: "Balance for Reservation", value: walletBalance.toFixed(2), color: "border-l-gray-400" },
  ];

  return (
    <div className="p-4 md:p-6 space-y-8 animate-in fade-in duration-700 max-w-4xl mx-auto">
      {/* Header Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {currentStats.map((stat, idx) => (
          <div 
            key={idx} 
            className={`glass-card p-4 border-white/5 bg-white/2 border-l-4 ${stat.color} flex flex-col justify-between h-24 shadow-lg`}
          >
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider leading-tight">
              {stat.label}
            </span>
            <span className="text-xl font-black text-white italic tracking-tighter">
              {stat.value}
            </span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 relative">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-widest relative transition-colors ${
              activeTab === tab ? "text-white" : "text-gray-500 hover:text-gray-300"
            }`}
          >
            {tab}
            {activeTab === tab && (
              <motion.div 
                layoutId="activeTabUnderline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-cyan shadow-[0_0_10px_#00f2ff]"
              />
            )}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <AnimatePresence mode="wait">
        {activeTab === "Reserve" ? (
          <motion.div
            key="reserve-content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8 py-6"
          >
            <div className="space-y-4">
              <label className="text-xs font-black uppercase text-gray-500 tracking-[0.2em] ml-1">Select Investment Level</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(Object.keys(levelData) as Array<keyof typeof levelData>).map((lvl) => {
                  const isLocked = (userData?.vipLevel || 0) < levelData[lvl].rankReq;
                  const isActive = selectedLevel === lvl;
                  
                  return (
                    <div 
                      key={lvl}
                      onClick={() => !isLocked && setSelectedLevel(lvl)}
                      className={`glass-card p-4 border relative overflow-hidden transition-all duration-300 ${
                        isLocked ? "opacity-50 grayscale cursor-not-allowed border-white/5" : 
                        isActive ? "border-neon-cyan bg-neon-cyan/5 shadow-[0_0_20px_rgba(34,211,238,0.1)] scale-[1.02]" : "border-white/10 hover:border-white/30 cursor-pointer"
                      }`}
                    >
                      {isLocked && (
                        <div className="absolute top-2 right-2">
                          <Lock className="w-3 h-3 text-gray-500" />
                        </div>
                      )}
                      <div className="flex flex-col h-full">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-lg font-black italic tracking-tighter ${isActive ? "text-neon-cyan" : "text-white"}`}>{lvl}</span>
                          <span className={`text-[10px] font-bold ${isLocked ? "text-red-400" : "text-green-400"}`}>{levelData[lvl].rate}</span>
                        </div>
                        <div className="mt-auto">
                          <p className="text-[9px] text-gray-500 uppercase font-black tracking-widest leading-none mb-1">Min. Rank</p>
                          <p className={`text-[11px] font-bold uppercase italic ${isActive ? "text-white" : "text-gray-400"}`}>{levelData[lvl].minRank}</p>
                        </div>
                      </div>
                      {isActive && (
                        <motion.div 
                          layoutId="activeLevelGlow"
                          className="absolute inset-0 bg-neon-cyan/5 pointer-events-none"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              {/* Amount Range Selector */}
              <div 
                className="flex-1 glass-card border-white/10 p-4 flex items-center justify-between cursor-pointer group hover:border-neon-cyan/50 transition-all"
              >
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Reservation Amount</span>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-neon-cyan/20 flex items-center justify-center">
                      <DollarSign className="w-3 h-3 text-neon-cyan" />
                    </div>
                    <span className="text-xl font-black italic tracking-tighter text-white">{selectedRange}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                    <ChevronDown className="w-5 h-5 text-gray-500 group-hover:text-neon-cyan transition-colors" />
                    <Info className="w-5 h-5 text-gray-500 hover:text-white" />
                </div>
              </div>

              <div className="flex-1 glass-card border-white/10 p-4 border-l-4 border-l-neon-purple flex items-center gap-4 bg-neon-purple/5">
                <div className="w-10 h-10 rounded-xl bg-neon-purple/20 flex items-center justify-center text-neon-purple">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Protocol Support</p>
                  <div className="flex gap-2 mt-0.5">
                    <span className="text-[10px] font-black bg-white/5 px-1.5 py-0.5 rounded border border-white/10 text-gray-400">BEP-20</span>
                    <span className="text-[10px] font-black bg-white/5 px-1.5 py-0.5 rounded border border-white/10 text-gray-400">TRC-20</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Confirm Button */}
            <motion.button
              onClick={handleConfirmPurchase}
              disabled={isMinting}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full h-16 rounded-2xl relative overflow-hidden group shadow-[0_0_30px_rgba(0,242,255,0.2)] ${isMinting ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan via-white to-neon-purple animate-gradient-x opacity-90"></div>
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span className="relative z-10 text-black font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 italic">
                {isMinting ? "Processing..." : "Confirm Reservation"} 
                {isMinting ? <Clock className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
              </span>
            </motion.button>

            <div className="flex flex-col items-end gap-6 pt-4 text-gray-400">
               <div className="flex flex-col items-center gap-1 group cursor-pointer hover:text-red-400">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-red-400/10 transition-all shadow-xl">
                    <motion.div whileHover={{ scale: 1.2 }}>
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                    </motion.div>
                  </div>
                  <span className="text-[10px] font-bold">38</span>
               </div>
            </div>
          </motion.div>
        ) : activeTab === "Today's" ? (
          <motion.div
            key="today-content"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-6 space-y-4"
          >
            {salesHistory.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Daily Trade Log</h3>
                  <div className="text-[10px] bg-green-500/10 text-green-400 px-2 py-1 rounded-full border border-green-500/20 font-bold uppercase tracking-tighter">
                    Active Session
                  </div>
                </div>
                
                {salesHistory.map((log) => (
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    key={log.id}
                    className="glass-card p-4 border-white/5 bg-white/2 flex items-center gap-4 hover:border-neon-cyan/20 transition-all"
                  >
                    <div className="w-12 h-12 rounded-xl border border-white/10 overflow-hidden shrink-0">
                      <img src={log.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black uppercase italic text-neon-cyan bg-neon-cyan/10 px-1.5 py-0.5 rounded">
                          {log.level}
                        </span>
                        <span className="text-[10px] text-gray-500 font-bold">{log.time}</span>
                      </div>
                      <h4 className="font-display font-black text-white uppercase italic truncate tracking-tight">{log.name}</h4>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="flex items-center justify-end gap-1 text-green-400 font-black italic">
                        <TrendingUp className="w-3 h-3" />
                        <span>+{log.profit.toFixed(2)}</span>
                      </div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">
                        Sold: {log.total.toFixed(2)} USDT
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <DollarSign className="w-16 h-16 mb-4 opacity-10" />
                <p className="font-bold uppercase tracking-widest italic">No Earnings Recorded Yet</p>
                <p className="text-[10px] mt-2 text-center opacity-40">Complete reservations and sell assets to see daily income log</p>
              </div>
            )}
          </motion.div>
        ) : activeTab === "Collection" ? (
          <motion.div
            key="collection-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-6"
          >
            {collection.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {collection.map((item) => (
                  <motion.div 
                    layout
                    key={item.id}
                    className="glass-card overflow-hidden border-white/10 group"
                  >
                    <div className="aspect-video relative overflow-hidden">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute top-3 left-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-neon-cyan shadow-[0_0_8px_#00f2ff]"></div>
                        <span className="text-[10px] font-black italic text-white uppercase">{item.level}</span>
                      </div>
                    </div>
                    <div className="p-5 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-display font-black uppercase italic text-lg tracking-tight text-white">{item.name}</h3>
                          <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest flex items-center gap-2">
                            <Clock className="w-3 h-3" /> Purchased at {item.purchaseDate}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-gray-500 uppercase font-bold">Valuation</p>
                          <p className="text-lg font-black italic text-neon-cyan">{item.price} USDT</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <div className="flex-1 p-3 bg-white/5 rounded-xl border border-white/5">
                           <p className="text-[9px] text-gray-500 uppercase font-black">Daily Yield</p>
                           <p className="text-sm font-bold text-green-400">+{levelData[item.level as keyof typeof levelData].rate}</p>
                        </div>
                        <button 
                          onClick={() => handleSell(item)}
                          className="flex-1 bg-neon-cyan/10 border border-neon-cyan/20 rounded-xl font-black uppercase italic text-xs text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all flex items-center justify-center gap-2"
                        >
                          Sell Asset <ArrowRightLeft className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <Target className="w-16 h-16 mb-4 opacity-10" />
                <p className="font-bold uppercase tracking-widest italic">Inventory Empty</p>
                <button 
                  onClick={() => setActiveTab("Reserve")}
                  className="mt-4 text-neon-cyan text-xs font-black uppercase underline decoration-neon-cyan/30 underline-offset-4"
                >
                  Start Reservation
                </button>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="placeholder-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-gray-500"
          >
            <TrendingUp className="w-16 h-16 mb-4 opacity-10" />
            <p className="font-bold uppercase tracking-widest animate-pulse italic">History Logic Integration Pending</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
