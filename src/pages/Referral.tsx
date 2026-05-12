import { motion } from "framer-motion";
import { Users, UserPlus, Share2, Copy, Trophy, TrendingUp, ChevronRight, Award, Target } from "lucide-react";
import { useState, useEffect } from "react";
import { auth, db } from "../lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";

const COMMISSION_RATES = [
  { level: 1, bonus: "10%" },
  { level: 2, bonus: "5%" },
  { level: 3, bonus: "3%" },
  { level: 4, bonus: "2%" },
  { level: 5, bonus: "1%" },
  { level: 6, bonus: "0.5%" },
  { level: 7, bonus: "0.3%" },
  { level: 8, bonus: "0.2%" },
  { level: 9, bonus: "0.1%" },
];

export default function Referral() {
  const [copied, setCopied] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  
  useEffect(() => {
    if (auth.currentUser) {
      const unsub = onSnapshot(doc(db, "users", auth.currentUser.uid), (doc) => {
        if (doc.exists()) {
          setUserData(doc.data());
        }
      });
      return () => unsub();
    }
  }, []);

  const referralCode = userData?.referralCode || "...";
  const referralLink = `${window.location.origin}/register?ref=${referralCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalTeam = (userData?.leftCount || 0) + (userData?.rightCount || 0);
  const totalEarnings = userData?.totalEarnings || 0;
  const currentRankIndex = (userData?.vipLevel || 1) - 1;

  const ranks = [
    { name: "Starter", requirement: "Free", threshold: 0 },
    { name: "Elite Member", requirement: "2 Directs", threshold: 2 },
    { name: "Pro Ninja", requirement: "3 Directs", threshold: 3 },
    { name: "Titan", requirement: "10 Directs", threshold: 10 },
  ];

  return (
    <div className="p-6 space-y-8 animate-in slide-in-from-right-4 duration-700">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold">9-Level <span className="neon-text-cyan">Referral Empire</span></h1>
            <p className="text-gray-400 mt-2">Build your team and earn massive commissions across 9 levels of growth. Your network is your net worth.</p>
          </div>

          <div className="glass-card p-8 bg-gradient-to-r from-neon-cyan/5 to-neon-purple/5 border-white/10 relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Share2 className="w-5 h-5 text-neon-cyan" />
                Your Referral Link
              </h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono text-gray-300 break-all flex items-center">
                  {referralLink}
                </div>
                <button 
                  onClick={handleCopy}
                  className="btn-primary whitespace-nowrap flex items-center justify-center gap-2"
                >
                  {copied ? "Copied!" : "Copy Link"} <Copy className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[10px] text-gray-500 mt-4 uppercase tracking-[0.2em] font-black">
                Share this link and earn up to 10% instant commission
              </p>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-neon-cyan/10 -mr-16 -mt-16 rounded-full blur-3xl"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 border-b-2 border-b-neon-cyan">
              <p className="text-xs text-gray-500 uppercase font-black mb-1">Total Team Members</p>
              <div className="flex items-center gap-2 text-2xl font-bold font-display">
                <Users className="w-6 h-6 text-neon-cyan" />
                {totalTeam.toLocaleString()}
              </div>
              <p className="text-[10px] text-gray-600 mt-1 uppercase tracking-tighter">Directs: {userData?.directsCount || 0}</p>
            </div>
            <div className="glass-card p-6 border-b-2 border-b-neon-purple">
              <p className="text-xs text-gray-500 uppercase font-black mb-1">Network Earnings</p>
              <div className="flex items-center gap-2 text-2xl font-bold font-display">
                <TrendingUp className="w-6 h-6 text-neon-purple" />
                {totalEarnings.toFixed(2)} <span className="text-gray-500 text-xs">USDT</span>
              </div>
            </div>
            <div className="glass-card p-6 border-b-2 border-b-neon-pink">
              <p className="text-xs text-gray-500 uppercase font-black mb-1">Active Rank</p>
              <div className="flex items-center gap-2 text-2xl font-bold font-display">
                <Award className="w-6 h-6 text-neon-pink" />
                {ranks[currentRankIndex]?.name || "Starter"}
              </div>
            </div>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="p-6 border-b border-white/5 bg-white/2">
              <h3 className="font-bold font-display">Referral Level Breakdown</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-white/5">
                    <th className="px-6 py-4 font-bold uppercase text-[10px] text-gray-500 tracking-widest">Level</th>
                    <th className="px-6 py-4 font-bold uppercase text-[10px] text-gray-500 tracking-widest">Commission</th>
                    <th className="px-6 py-4 font-bold uppercase text-[10px] text-gray-500 tracking-widest">Status</th>
                    <th className="px-6 py-4 font-bold uppercase text-[10px] text-gray-500 tracking-widest text-right">Income</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {COMMISSION_RATES.map((lvl) => {
                    const isQualified = lvl.level === 1 || (lvl.level === 2 && (userData?.directsCount >= 2 || totalTeam >= 5));
                    return (
                      <tr key={lvl.level} className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-bold text-gray-300">Level {lvl.level}</td>
                        <td className="px-6 py-4 flex items-center gap-2">
                          <span className={`${isQualified ? 'text-neon-cyan' : 'text-gray-600'} font-bold`}>{lvl.bonus}</span>
                        </td>
                        <td className="px-6 py-4">
                           <span className={`text-[10px] font-black uppercase px-2 py-1 rounded ${isQualified ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                             {isQualified ? 'Qualified' : 'Locked'}
                           </span>
                        </td>
                        <td className="px-6 py-4 text-right font-display font-bold">
                          {isQualified ? 'Tracked' : '0.00'} <span className="text-[10px] text-gray-500">USDT</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-80 space-y-8">
          <div className="glass-card p-6">
            <h3 className="font-bold flex items-center gap-2 mb-6">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Rank Milestone
            </h3>
            <div className="space-y-6">
              <div className="relative pl-6 border-l border-white/10 space-y-8 pb-4">
                {ranks.map((rank, i) => {
                  const status = i < currentRankIndex ? "Completed" : i === currentRankIndex ? "Active" : "Locked";
                  return (
                    <div key={rank.name} className="relative">
                      <div className={`absolute -left-[29px] top-0 w-3 h-3 rounded-full border-2 border-dark-surface ${
                        status === "Completed" ? "bg-neon-cyan shadow-neon-cyan" : 
                        status === "Active" ? "bg-neon-purple shadow-neon-purple animate-pulse" : "bg-gray-700"
                      }`}></div>
                      <div>
                        <h4 className={`text-sm font-bold ${status === "Locked" ? "text-gray-600" : "text-gray-200"}`}>{rank.name}</h4>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest">{rank.requirement}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="glass-card p-6 bg-neon-purple/5 border-neon-purple/20">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-6 h-6 text-neon-purple" />
              <h3 className="font-bold">Match Calculation</h3>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Binary matching pays 10% of the weaker leg. Keep your legs balanced to maximize earnings.
            </p>
            <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-[10px] uppercase font-black">
                    <span className="text-gray-500">Left Vol</span>
                    <span className="text-neon-cyan">{userData?.leftPoints || 0}</span>
                </div>
                <div className="flex items-center justify-between text-[10px] uppercase font-black">
                    <span className="text-gray-500">Right Vol</span>
                    <span className="text-neon-purple">{userData?.rightPoints || 0}</span>
                </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="text-gray-500">Leg Balance</span>
              <span className="text-neon-purple font-bold">
                {Math.min(userData?.leftPoints || 0, userData?.rightPoints || 0).toFixed(2)} Matchable
              </span>
            </div>
          </div>

          <button className="w-full btn-outline py-3 flex items-center justify-center gap-2 group">
            Download PDF Plan <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
