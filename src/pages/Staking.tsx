import { motion } from "framer-motion";
import { Lock, Unlock, TrendingUp, Gem, Clock, Info, ShieldCheck, Wallet, ChevronRight, Zap } from "lucide-react";
import { useState } from "react";

const stakingPools = [
  { id: 1, name: "Starter Node", apy: "18.5", duration: "1-7 Days", minStake: "30", icon: Wallet, color: "neon-cyan" },
  { id: 2, name: "Elite Validator", apy: "32.0", duration: "14-25 Days", minStake: "500", icon: ShieldCheck, color: "neon-purple" },
  { id: 3, name: "Nexus Master", apy: "48.5", duration: "30 Days", minStake: "2000", icon: Gem, color: "neon-pink" },
];

export default function Staking() {
  const [selectedPool, setSelectedPool] = useState(stakingPools[0]);

  return (
    <div className="p-6 space-y-8 animate-in fade-in zoom-in duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h1 className="text-3xl font-bold">NFT <span className="neon-text-purple">Meta-Staking</span></h1>
            <p className="text-gray-400 mt-2">Stake your premium NFTs to earn passive daily rewards in USDT. APY based on NFT rarity and staking duration.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {stakingPools.map((pool) => (
              <button
                key={pool.id}
                onClick={() => setSelectedPool(pool)}
                className={`p-6 glass-card text-left transition-all relative overflow-hidden group ${
                  selectedPool.id === pool.id ? `border-${pool.color} ring-1 ring-${pool.color}/30` : "hover:border-white/20"
                }`}
              >
                <div className={`absolute -right-4 -top-4 w-16 h-16 bg-${pool.color}/5 rounded-full blur-xl group-hover:bg-${pool.color}/10 transition-all`}></div>
                <div className={`p-3 w-fit rounded-xl bg-${pool.color}/10 border border-${pool.color}/20 text-${pool.color} mb-4`}>
                  <pool.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-sm mb-1">{pool.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className={`text-2xl font-bold font-mono text-${pool.color}`}>{pool.apy}%</span>
                  <span className="text-[10px] text-gray-500 font-bold uppercase">APY</span>
                </div>
                <div className="flex items-center gap-2 mt-4 text-[10px] text-gray-400 uppercase font-black tracking-widest font-mono">
                  <Clock className="w-3 h-3" /> {pool.duration} Lockup
                </div>
              </button>
            ))}
          </div>

          <div className="glass-card p-8 bg-gradient-to-br from-neon-purple/5 to-transparent border-neon-purple/10">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Zap className="w-5 h-5 text-neon-purple" />
              Configure Staking: <span className="text-gray-400">{selectedPool.name}</span>
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Available NFTs for Staking</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="aspect-square rounded-xl bg-white/5 border border-white/10 p-2 cursor-pointer hover:border-neon-cyan/50 transition-all group">
                      <img src={`https://picsum.photos/seed/staking${i}/200/200`} alt="NFT" className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-all" />
                    </div>
                  ))}
                  <div className="aspect-square rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-gray-500 hover:border-neon-cyan/30 hover:text-gray-400 transition-all cursor-pointer">
                    <Gem className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-bold">Buy NFT</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                  <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Estimated Daily</p>
                  <p className="text-xl font-bold font-mono text-neon-cyan">42.50 USDT</p>
                </div>
                <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                  <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Lockup Value</p>
                  <p className="text-xl font-bold font-mono text-neon-purple">1,250 USDT</p>
                </div>
              </div>

              <button className="w-full py-4 bg-gradient-to-r from-neon-cyan to-neon-purple text-black font-black uppercase tracking-[0.2em] rounded-xl hover:shadow-[0_0_30px_rgba(188,19,254,0.4)] transition-all active:scale-95 disabled:opacity-50">
                Confirm & Stake Now
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6 border-neon-cyan/30 bg-neon-cyan/5">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-neon-cyan" />
              Staking Summary
            </h2>
            <div className="space-y-4 font-mono">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-gray-400 font-sans">Total Staked</span>
                <span className="font-bold">12,500 USDT</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-gray-400 font-sans">Claimable Rewards</span>
                <span className="font-bold text-neon-cyan">125.40 USDT</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-400 font-sans">Next Distribution</span>
                <span className="font-bold text-gray-300">04:25:12</span>
              </div>
              <button className="w-full btn-primary mt-4 py-3 shadow-[0_0_15px_rgba(0,242,255,0.2)] font-sans">
                Claim All Now
              </button>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Info className="w-4 h-4 text-gray-400" />
              Staking Rules
            </h3>
            <ul className="space-y-3 text-xs text-gray-400 leading-relaxed">
              <li className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan mt-1 shrink-0"></div>
                Rewards are calculated every 24 hours at 00:00 UTC.
              </li>
              <li className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan mt-1 shrink-0"></div>
                Early withdrawal results in a 5% penalty from the principal.
              </li>
              <li className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan mt-1 shrink-0"></div>
                Legendary NFTs provide a 1.5x multiplier on staking pools.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
