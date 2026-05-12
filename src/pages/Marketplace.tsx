import { useState, useRef } from "react";
import { Search, Filter, Grid, List as ListIcon, ShoppingCart, Eye, Heart, Zap, Plus, X, Upload, Check, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "../components/common/Logo";

const categories = ["All", "Art", "Music", "Photography", "Gaming", "Metaverse"];

const rarities = [
  { name: "Common", color: "bg-gray-500", glow: "" },
  { name: "Rare", color: "bg-neon-cyan", glow: "shadow-[0_0_8px_cyan]" },
  { name: "Epic", color: "bg-neon-purple", glow: "shadow-[0_0_8px_purple]" },
  { name: "Legendary", color: "bg-orange-500", glow: "shadow-[0_0_8px_orange]" },
];

const nfts = [
  { id: 1, name: "Neon Samurai #042", price: "850", image: "https://picsum.photos/seed/nft1/400/400", creator: "CyberArtist", rarity: "Legendary", yield: "3.5%", lockup: 30, daily: "29.75" },
  { id: 2, name: "Ethereal Landscape", price: "1200", image: "https://picsum.photos/seed/nft2/400/400", creator: "Dreamer", rarity: "Rare", yield: "2.2%", lockup: 14, daily: "26.40" },
  { id: 3, name: "Gitch Bot 3000", price: "450", image: "https://picsum.photos/seed/nft3/400/400", creator: "TechMage", rarity: "Common", yield: "1.8%", lockup: 7, daily: "8.10" },
  { id: 4, name: "Astro Punk", price: "2500", image: "https://picsum.photos/seed/nft4/400/400", creator: "SpaceAce", rarity: "Epic", yield: "2.8%", lockup: 21, daily: "70.00" },
  { id: 5, name: "Cyber Kitty", price: "150", image: "https://picsum.photos/seed/nft5/400/400", creator: "NekoDev", rarity: "Common", yield: "1.9%", lockup: 1, daily: "2.85" },
  { id: 6, name: "Void Runner", price: "950", image: "https://picsum.photos/seed/nft6/400/400", creator: "Zenith", rarity: "Rare", yield: "2.1%", lockup: 10, daily: "19.95" },
  { id: 7, name: "Silicon Goddess", price: "4800", image: "https://picsum.photos/seed/nft7/400/400", creator: "CyberSculpt", rarity: "Legendary", yield: "3.8%", lockup: 30, daily: "182.40" },
  { id: 8, name: "Datastream Alpha", price: "30", image: "https://picsum.photos/seed/nft8/400/400", creator: "BitRunner", rarity: "Common", yield: "1.5%", lockup: 1, daily: "0.45" },
  { id: 9, name: "Midnight Sinner", price: "3200", image: "https://picsum.photos/seed/nft9/400/400", creator: "NoirDev", rarity: "Epic", yield: "3.2%", lockup: 25, daily: "102.40" },
  { id: 10, name: "Quantum Reality", price: "1500", image: "https://picsum.photos/seed/nft10/400/400", creator: "Phasor", rarity: "Rare", yield: "2.4%", lockup: 15, daily: "36.00" },
  { id: 11, name: "Mecha Geisha", price: "2100", image: "https://picsum.photos/seed/nft11/400/400", creator: "IronSpirit", rarity: "Epic", yield: "2.9%", lockup: 20, daily: "60.90" },
  { id: 12, name: "Obsidian Core", price: "5000", image: "https://picsum.photos/seed/nft12/400/400", creator: "VoidLord", rarity: "Legendary", yield: "4.2%", lockup: 30, daily: "210.00" },
  { id: 13, name: "Cyber Nomad #77", price: "120", image: "https://picsum.photos/seed/nft13/400/400", creator: "Wanderer", rarity: "Common", yield: "1.7%", lockup: 3, daily: "2.04" },
  { id: 14, name: "Eigo Protocol", price: "320", image: "https://picsum.photos/seed/nft14/400/400", creator: "CodeRed", rarity: "Common", yield: "1.8%", lockup: 5, daily: "5.76" },
  { id: 15, name: "Synth Wave Diva", price: "1850", image: "https://picsum.photos/seed/nft15/400/400", creator: "NeonBeats", rarity: "Rare", yield: "2.5%", lockup: 18, daily: "46.25" },
  { id: 16, name: "Neural Linker", price: "2750", image: "https://picsum.photos/seed/nft16/400/400", creator: "MindMeld", rarity: "Epic", yield: "3.1%", lockup: 22, daily: "85.25" },
  { id: 17, name: "Chrome Dragon", price: "4200", image: "https://picsum.photos/seed/nft17/400/400", creator: "DracoFire", rarity: "Legendary", yield: "3.9%", lockup: 30, daily: "163.80" },
  { id: 18, name: "Pixel Punk #102", price: "45", image: "https://picsum.photos/seed/nft18/400/400", creator: "RetroDev", rarity: "Common", yield: "1.4%", lockup: 1, daily: "0.63" },
  { id: 19, name: "Vector Violet", price: "680", image: "https://picsum.photos/seed/nft19/400/400", creator: "Prism", rarity: "Rare", yield: "2.0%", lockup: 10, daily: "13.60" },
  { id: 20, name: "Solaris Prime", price: "3900", image: "https://picsum.photos/seed/nft20/400/400", creator: "StarGazer", rarity: "Legendary", yield: "3.7%", lockup: 28, daily: "144.30" },
];

export default function Marketplace() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [isMintModalOpen, setIsMintModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "30",
    rarity: "Common",
    lockupDays: 1,
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearForm = () => {
    setFormData({ name: "", description: "", price: "30", rarity: "Common", lockupDays: 1 });
    setPreviewImage(null);
    setIsMintModalOpen(false);
  };

  const calculateDaily = () => {
    const price = parseFloat(formData.price) || 0;
    const rarityYield = formData.rarity === "Legendary" ? 0.04 : formData.rarity === "Epic" ? 0.03 : formData.rarity === "Rare" ? 0.02 : 0.015;
    return (price * rarityYield).toFixed(2);
  };

  const handleMint = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(formData.price);
    if (price < 30 || price > 5000) {
      alert("Staking value must be between 30 and 5000 USDT");
      return;
    }
    console.log("Minting NFT:", { ...formData, dailyReward: calculateDaily() });
    alert(`NFT successfully minted and listed for staking! Estimated daily rewards: ${calculateDaily()} USDT.`);
    clearForm();
  };

  return (
    <div className="p-6 space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <div className="relative h-[300px] rounded-3xl overflow-hidden mb-8 border border-white/5">
        <img 
          src="https://picsum.photos/seed/crypto/1200/400" 
          alt="Marketplace Banner" 
          className="w-full h-full object-cover brightness-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-transparent to-transparent"></div>
        <div className="absolute bottom-8 left-8 right-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-5xl font-black tracking-tighter mb-2 italic uppercase skewed-text text-white">
              Staking <span className="text-neon-cyan italic">Launchpad</span>
            </h1>
            <p className="text-gray-300 max-w-md">Acquire high-yield NFT assets and stake them to earn passive daily USDT rewards.</p>
          </div>
          <button 
            onClick={() => setIsMintModalOpen(true)}
            className="btn-primary flex items-center gap-2 group whitespace-nowrap shadow-[0_0_20px_rgba(0,242,255,0.3)]"
          >
            <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
            Mint New Asset
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10 w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                activeCategory === cat ? "bg-neon-cyan text-black" : "text-gray-400 hover:text-gray-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search assets..." 
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-1 focus:ring-neon-cyan transition-all"
            />
          </div>
          <button className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all">
            <Filter className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {nfts.map((nft, i) => (
          <motion.div
            key={nft.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card group overflow-hidden border-white/5 hover:border-neon-cyan/50 transition-all duration-500 flex flex-col"
          >
            <div className="relative aspect-square overflow-hidden">
              <img 
                src={nft.image} 
                alt={nft.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 right-4 flex gap-2">
                <button className="p-2 backdrop-blur-md bg-black/40 rounded-full border border-white/10 hover:bg-neon-pink/20 hover:border-neon-pink/50 group/fav transition-all">
                  <Heart className="w-4 h-4 text-gray-300 group-hover/fav:text-neon-pink group-hover/fav:fill-neon-pink" />
                </button>
              </div>
              <div className="absolute bottom-4 left-4">
                <div className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    nft.rarity === "Legendary" ? "bg-orange-500 shadow-[0_0_8px_orange]" : 
                    nft.rarity === "Epic" ? "bg-neon-purple shadow-[0_0_8px_purple]" : 
                    nft.rarity === "Rare" ? "bg-neon-cyan shadow-[0_0_8px_cyan]" : "bg-gray-500"
                  }`}></div>
                  {nft.rarity}
                </div>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold group-hover:text-neon-cyan transition-colors">{nft.name}</h3>
                  <p className="text-xs text-gray-500">@{nft.creator}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Stake Amount</p>
                  <p className="font-bold text-neon-cyan font-mono">{nft.price} USDT</p>
                  <div className="flex flex-col items-end mt-1">
                    <p className="text-[9px] text-green-400 font-bold leading-none font-mono">Est. {nft.daily} USDT /Day</p>
                    <p className="text-[8px] text-gray-500 uppercase font-bold mt-0.5 tracking-tighter font-mono">Lockup: {nft.lockup} Days</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5 mt-auto">
                <button className="flex-1 btn-outline py-2 px-0 text-xs flex gap-2 justify-center items-center">
                  <Info className="w-3 h-3" /> Yield Info
                </button>
                <button className="flex-1 btn-primary py-2 px-0 text-xs text-black border-none flex gap-2 justify-center items-center shadow-[0_0_15px_rgba(0,242,255,0.3)]">
                  <Zap className="w-3 h-3" /> Stake Now
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-center pt-8">
        <button className="btn-outline flex items-center gap-2 group">
          Load More Collection
          <Zap className="w-4 h-4 group-hover:animate-bounce" />
        </button>
      </div>

      {/* Mint Modal */}
      <AnimatePresence>
        {isMintModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMintModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl glass-card border-white/10 p-0 overflow-hidden bg-slate-900 shadow-[0_0_50px_rgba(34,211,238,0.2)]"
            >
              <div className="flex flex-col lg:flex-row h-[80vh] lg:h-auto max-h-[90vh]">
                {/* Left Side: Preview */}
                <div className="lg:w-1/2 bg-black/40 border-r border-white/5 p-8 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <Grid className="w-full h-full" />
                  </div>
                  
                  {previewImage ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="w-full aspect-square rounded-2xl overflow-hidden border border-white/10 shadow-2xl group relative"
                    >
                      <img src={previewImage} alt="NFT Preview" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setPreviewImage(null)}
                        className="absolute top-4 right-4 p-2 bg-black/60 rounded-full text-white hover:bg-neon-pink group/btn"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ) : (
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full aspect-square rounded-2xl border-2 border-dashed border-white/10 hover:border-neon-cyan/50 hover:bg-neon-cyan/5 transition-all flex flex-col items-center justify-center gap-4 group"
                    >
                      <div className="p-5 rounded-full bg-white/5 text-gray-500 group-hover:text-neon-cyan group-hover:scale-110 transition-all">
                        <Upload className="w-10 h-10" />
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-gray-300">Upload Digital Asset</p>
                        <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">JPG, PNG, GIF, MP4 (Max 50MB)</p>
                      </div>
                    </button>
                  )}
                  
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden" 
                    accept="image/*"
                  />

                  <div className="mt-8 flex items-center gap-4 w-full">
                    <div className="w-12 h-12 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center overflow-hidden">
                      <Logo size={24} />
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Protocol Version</p>
                      <p className="text-xs font-mono text-neon-cyan">V3.0.4-MAINNET</p>
                    </div>
                  </div>
                </div>

                {/* Right Side: Form */}
                <div className="lg:w-1/2 p-8 overflow-y-auto">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h2 className="text-3xl font-black font-display tracking-tighter uppercase italic text-white flex items-center gap-2">
                        Mint <span className="text-neon-cyan">Asset</span>
                      </h2>
                      <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Deploy new intelligence to the chain</p>
                    </div>
                    <button 
                      onClick={() => setIsMintModalOpen(false)}
                      className="p-2 hover:bg-white/5 rounded-xl transition-all"
                    >
                      <X className="w-6 h-6 text-gray-500 hover:text-white" />
                    </button>
                  </div>

                  <form onSubmit={handleMint} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1 flex items-center gap-2">
                        Asset Name <span className="text-neon-cyan">*</span>
                      </label>
                      <input 
                        required
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Cyber Samurai #001"
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-neon-cyan/20 focus:border-neon-cyan transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">
                        Description
                      </label>
                      <textarea 
                        rows={3}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Define your asset's story and utility..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-neon-cyan/20 focus:border-neon-cyan transition-all resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1 flex items-center gap-2">
                          Stake Value (USDT) <span className="text-neon-cyan">*</span>
                        </label>
                        <div className="relative">
                          <input 
                            required
                            type="number" 
                            min="30"
                            max="5000"
                            step="1"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                            placeholder="30 - 5000"
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-5 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-neon-cyan/20 focus:border-neon-cyan transition-all font-mono"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-neon-cyan">USDT</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">
                          Estimated Daily
                        </label>
                        <div className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-green-400 font-black italic tracking-tighter font-mono">
                          +{calculateDaily()} USDT
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-center px-1">
                         <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
                            Lockup Duration
                         </label>
                         <span className="text-xs font-bold text-neon-cyan bg-neon-cyan/10 px-2 py-0.5 rounded border border-neon-cyan/20 font-mono">
                            {formData.lockupDays} Days
                         </span>
                      </div>
                      <input 
                        type="range"
                        min="1"
                        max="30"
                        value={formData.lockupDays}
                        onChange={(e) => setFormData({ ...formData, lockupDays: parseInt(e.target.value) })}
                        className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-neon-cyan"
                      />
                      <div className="flex justify-between text-[8px] text-gray-600 font-bold uppercase tracking-widest">
                        <span>1 Day</span>
                        <span>15 Days</span>
                        <span>30 Days</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">
                        Rarity Tier
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {rarities.map((r) => (
                          <button
                            key={r.name}
                            type="button"
                            onClick={() => setFormData({ ...formData, rarity: r.name })}
                            className={`p-2 rounded-xl border text-[9px] font-black uppercase tracking-tighter transition-all flex flex-col items-center gap-2 ${
                              formData.rarity === r.name 
                                ? "bg-white/10 border-neon-cyan text-white shadow-[0_0_15px_rgba(34,211,238,0.2)]" 
                                : "bg-white/2 border-white/5 text-gray-500 hover:border-white/10"
                            }`}
                          >
                            <div className={`w-3 h-3 rounded-full ${r.color} ${r.glow}`}></div>
                            {r.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 flex flex-col gap-4">
                      <div className="p-3 bg-neon-cyan/5 rounded-xl border border-neon-cyan/10 flex gap-3 items-center">
                        <Info className="w-4 h-4 text-neon-cyan shrink-0" />
                        <p className="text-[9px] text-gray-400 leading-tight">
                          Minting requires a one-time network gas fee. Your asset will be deployed to the Ethereum blockchain instantly after confirmation.
                        </p>
                      </div>
                      
                      <div className="flex gap-4">
                        <button 
                          type="button"
                          onClick={() => setIsMintModalOpen(false)}
                          className="flex-1 px-6 py-4 rounded-xl border border-white/10 font-bold uppercase tracking-widest hover:bg-white/5 transition-all text-xs"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          className="flex-3 btn-primary py-4 px-6 text-black border-none text-xs flex justify-center items-center gap-2 shadow-[0_0_30px_rgba(0,242,255,0.4)]"
                        >
                          Confirm & Mint <Zap className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
