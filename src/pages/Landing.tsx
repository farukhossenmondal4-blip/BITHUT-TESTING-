import { motion } from "framer-motion";
import { 
  Zap, 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  Wallet, 
  ArrowRight, 
  ChevronRight, 
  Twitter, 
  Instagram, 
  MessageCircle,
  Eye,
  ShoppingCart,
  Award,
  Globe,
  Plus
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-cyan-400/30 selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 shadow-[0_0_30px_rgba(34,211,238,0.25)]">
              <span className="text-lg font-black tracking-widest text-cyan-300">BH</span>
            </div>
            <div>
              <div className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-200">BITHUTNFT</div>
              <div className="text-xs text-slate-400">AI NFT Marketplace</div>
            </div>
          </div>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm text-slate-300 transition hover:text-cyan-300 font-medium">Features</a>
            <a href="#marketplace" className="text-sm text-slate-300 transition hover:text-cyan-300 font-medium">Marketplace</a>
            <a href="#creators" className="text-sm text-slate-300 transition hover:text-cyan-300 font-medium">Creators</a>
            <a href="#analytics" className="text-sm text-slate-300 transition hover:text-cyan-300 font-medium">Analytics</a>
            <a href="#faq" className="text-sm text-slate-300 transition hover:text-cyan-300 font-medium">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="hidden rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-200 sm:inline-flex">Login</Link>
            <Link to="/register" className="inline-flex items-center rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:scale-[1.03]">Sign Up</Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-slate-950 px-6 py-24 text-white sm:px-8 lg:px-12">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.25),_transparent_35%),radial-gradient(circle_at_80%_20%,_rgba(168,85,247,0.22),_transparent_28%),radial-gradient(circle_at_bottom,_rgba(6,182,212,0.16),_transparent_30%)]"></div>
          <div className="absolute inset-0 -z-10 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:72px_72px]"></div>
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-2xl"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200 shadow-[0_0_30px_rgba(34,211,238,0.15)]">
                <Zap className="w-4 h-4" /> AI-powered NFT marketplace
              </span>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-7xl leading-tight">
                Discover, trade, and mint on <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent">BITHUTNFT</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
                Explore a futuristic NFT gallery with live pricing, rarity intelligence, verified creators, and luxury glassmorphism visuals built for high-conversion Web3 trading.
              </p>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <Link to="/register" className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-8 py-4 text-base font-bold text-slate-950 transition-transform duration-300 hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(34,211,238,0.35)]">
                  Start Trading
                </Link>
                <Link to="/marketplace" className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-8 py-4 text-base font-bold text-white backdrop-blur-md transition hover:border-cyan-400/40 hover:bg-white/10">
                  Marketplace
                </Link>
              </div>
              <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                  <div className="text-2xl font-bold text-white font-mono">300+</div>
                  <div className="mt-1 text-xs text-slate-500 uppercase tracking-widest">Unique NFTs</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                  <div className="text-2xl font-bold text-white font-mono">30-5K</div>
                  <div className="mt-1 text-xs text-slate-500 uppercase tracking-widest">USDT Range</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                  <div className="text-2xl font-bold text-white font-mono">5</div>
                  <div className="mt-1 text-xs text-slate-500 uppercase tracking-widest">Rarity Tiers</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                  <div className="text-2xl font-bold text-white font-mono">24/7</div>
                  <div className="mt-1 text-xs text-slate-500 uppercase tracking-widest">Live Updates</div>
                </div>
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="relative"
            >
              <div className="absolute -left-8 top-10 h-40 w-40 rounded-full bg-cyan-400/20 blur-3xl"></div>
              <div className="absolute -right-6 bottom-4 h-48 w-48 rounded-full bg-fuchsia-500/20 blur-3xl"></div>
              <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-cyan-950/30 backdrop-blur-xl relative z-10">
                <img 
                  src="https://picsum.photos/seed/bithut/800/600" 
                  alt="BITHUTNFT futuristic marketplace preview" 
                  className="w-full rounded-2xl object-cover shadow-sm border border-white/10"
                />
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-300 font-bold">Market cap</div>
                    <div className="mt-2 text-xl font-bold text-white font-mono">$18.4M</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-fuchsia-300 font-bold">Trending</div>
                    <div className="mt-2 text-xl font-bold text-white font-mono">#1 Hero</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-emerald-300 font-bold">Wallets</div>
                    <div className="mt-2 text-xl font-bold text-white font-mono">18.2K</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-slate-950 px-6 py-24 text-white sm:px-8 lg:px-12 border-t border-white/5">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-black tracking-tight sm:text-5xl uppercase italic skewed-text">Built for discovery, staking, and premium trading</h2>
              <p className="mt-6 text-slate-400 text-lg">A high-performance Web3 interface that combines AI recommendations, live analytics, and sleek dark neon design into one unified marketplace experience.</p>
            </div>
            <div className="mt-16 grid gap-8 md:grid-cols-2 xl:grid-cols-4">
              {[
                { title: "AI Recommendation", desc: "Personalized NFT suggestions based on rarity and activity.", icon: <Zap className="w-6 h-6 text-cyan-400" />, border: "hover:border-cyan-400/30 shadow-cyan-400/5" },
                { title: "Wallet Integration", desc: "Seamless connection flow for BEP-20 and TRC-20 users.", icon: <Wallet className="w-6 h-6 text-fuchsia-400" />, border: "hover:border-fuchsia-400/30 shadow-fuchsia-400/5" },
                { title: "Live Analytics", desc: "Track sales, floor prices, and collection momentum.", icon: <TrendingUp className="w-6 h-6 text-blue-400" />, border: "hover:border-blue-400/30 shadow-blue-400/5" },
                { title: "Staking Studio", desc: "Lock your assets and earn daily passive USDT rewards.", icon: <ArrowRight className="w-6 h-6 text-emerald-400" />, border: "hover:border-emerald-400/30 shadow-emerald-400/5" }
              ].map((item, i) => (
                <motion.article 
                  key={i}
                  whileHover={{ y: -5 }}
                  className={`rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition-all ${item.border} hover:bg-white/10`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 border border-white/10">
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-400">{item.desc}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Marketplace Grid */}
        <section id="marketplace" className="bg-slate-950 px-6 py-24 text-white sm:px-8 lg:px-12 border-t border-white/5">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-16">
              <div className="max-w-2xl">
                <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-4">Marketplace showcase</span>
                <h2 className="text-3xl font-black tracking-tight sm:text-5xl uppercase italic skewed-text">Trending Staking Assets</h2>
              </div>
              <div className="flex flex-wrap gap-3">
                {["All", "Legendary", "Rare", "Epic"].map((tier, i) => (
                  <button key={i} className={`rounded-full border px-6 py-2 text-sm font-bold transition-all ${i === 0 ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-200" : "border-white/10 bg-white/5 hover:bg-white/10"}`}>
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {[
                { name: "Neon Ronin Alpha", price: "480", daily: "16.80", rarity: "Legendary", image: "https://picsum.photos/seed/nft1/500/500", color: "text-cyan-300" },
                { name: "Kira Void Shogun", price: "260", daily: "8.50", rarity: "Epic", image: "https://picsum.photos/seed/nft2/500/500", color: "text-fuchsia-300" },
                { name: "Glitch Fox Pixel", price: "88", daily: "2.40", rarity: "Rare", image: "https://picsum.photos/seed/nft3/500/500", color: "text-emerald-300" },
              ].map((nft, i) => (
                <motion.article 
                  key={i}
                  className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl transition hover:border-white/20"
                >
                  <div className="relative aspect-square overflow-hidden">
                    <img src={nft.image} alt={nft.name} className="w-full h-full object-cover transition duration-700 group-hover:scale-110" />
                    <div className="absolute top-4 left-4">
                      <span className={`rounded-full bg-slate-950/80 backdrop-blur-md px-3 py-1 text-[10px] font-black uppercase border border-white/10 ${nft.color}`}>{nft.rarity}</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-1">{nft.name}</h3>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-6">Cyberpunk Characters</p>
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                      <div>
                        <div className="text-[10px] uppercase text-slate-500 font-black tracking-widest">Stake Amount</div>
                        <div className="text-lg font-black">{nft.price} USDT</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] uppercase text-slate-500 font-black tracking-widest">Daily Yield</div>
                        <div className="text-lg font-black text-green-400">+{nft.daily}</div>
                      </div>
                    </div>
                    <button className="w-full mt-6 py-4 bg-white text-black font-black uppercase italic tracking-widest rounded-xl transition hover:bg-cyan-400 active:scale-95">
                      Stake Now
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
            <div className="mt-16 text-center">
              <Link to="/marketplace" className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.2em] text-cyan-400 hover:text-cyan-300 transition group">
                Discover All 300+ Assets <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="bg-slate-950 py-12 border-y border-white/5 px-6">
          <div className="mx-auto max-w-7xl grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-black text-white italic tracking-tighter mb-2">1.2M+</div>
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Total Collectors</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black text-cyan-400 italic tracking-tighter mb-2">98%</div>
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Verified Creators</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black text-white italic tracking-tighter mb-2">15.4M</div>
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Volume (USDT)</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black text-fuchsia-400 italic tracking-tighter mb-2">24/7</div>
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Active Support</div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative overflow-hidden bg-slate-950 px-6 py-32 text-white text-center sm:px-8 lg:px-12 outline-none">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,_rgba(34,211,238,0.15),_transparent_40%)]"></div>
          <div className="mx-auto max-w-3xl">
            <h2 className="text-4xl font-black tracking-tighter sm:text-6xl uppercase italic skewed-text mb-8">Ready to exit the Matrix?</h2>
            <p className="text-xl text-slate-400 mb-12 leading-relaxed">Connect your wallet and step into the future of NFT trading and staking. High yields, secure protocols, and a community of 24K+ collectors await.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl bg-white px-10 py-5 text-lg font-black text-black uppercase italic tracking-widest transition-transform hover:scale-105 shadow-[0_0_40px_rgba(255,255,255,0.1)]">
                Launch App
              </Link>
              <Link to="/login" className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/5 backdrop-blur-xl px-10 py-5 text-lg font-black text-white uppercase italic tracking-widest transition hover:bg-white/10">
                Member Login
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-slate-950/90 pt-20 pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-5 mb-20">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-8">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-400/10 shadow-[0_0_30px_rgba(168,85,247,0.2)]">
                  <span className="text-lg font-black tracking-widest text-violet-300">BH</span>
                </div>
                <div>
                  <div className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-200">BITHUTNFT</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Staking Protocol</div>
                </div>
              </div>
              <p className="max-w-xs text-sm leading-7 text-slate-400">The premier Web3 destination for high-yield NFT staking and futuristic digital asset management. Built for the decentralized future.</p>
              <div className="mt-8 flex items-center gap-4">
                <a href="#" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-cyan-400/30 transition-all"><Twitter size={18} /></a>
                <a href="#" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-fuchsia-400 hover:border-fuchsia-400/30 transition-all"><MessageCircle size={18} /></a>
                <a href="#" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-blue-400 hover:border-blue-400/30 transition-all"><Instagram size={18} /></a>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white mb-6">Marketplace</h3>
              <ul className="space-y-4 text-sm text-slate-500 font-medium">
                <li><a href="#" className="hover:text-cyan-400 transition">Staking Pools</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition">Rare Collections</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition">Launchpad</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition">Referral System</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white mb-6">Resources</h3>
              <ul className="space-y-4 text-sm text-slate-500 font-medium">
                <li><a href="#" className="hover:text-cyan-400 transition">Protocol Logic</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition">Rarity Guide</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition">Whitepaper</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition">Security Audit</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white mb-6">Join Us</h3>
              <p className="text-xs text-slate-500 leading-relaxed mb-6">Stay updated with the latest drops and protocol updates.</p>
              <div className="relative">
                <input type="email" placeholder="Email Address" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition" />
                <button className="absolute right-2 top-1.5 p-1.5 bg-cyan-400 rounded-lg text-black hover:bg-cyan-300 transition">
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between border-t border-white/5 pt-10 text-[10px] text-slate-600 font-bold uppercase tracking-widest">
            <p>© 2026 BITHUTNFT Protocol. Neural-Link Reserved.</p>
            <div className="flex gap-8 mt-6 md:mt-0">
              <a href="#" className="hover:text-white transition">Privacy Policy</a>
              <a href="#" className="hover:text-white transition">Terms of Service</a>
              <a href="#" className="hover:text-white transition">Cookie usage</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
