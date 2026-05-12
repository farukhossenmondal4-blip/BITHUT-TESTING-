import { motion, AnimatePresence } from "framer-motion";
import { 
  User, Mail, Shield, ShieldCheck, CreditCard, Bell, Lock, 
  Smartphone, Globe, Camera, Save, Loader2, CheckCircle2, 
  Activity, Zap, TrendingUp, RefreshCw, Smartphone as Phone,
  Settings, Key, Eye, Trash2, Globe as GlobeIcon
} from "lucide-react";
import { useState, useEffect } from "react";
import { auth, db, storage } from "../lib/firebase";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { cn } from "../lib/utils";
import { handleFirestoreError, OperationType } from "../lib/firestoreErrorHandler";
import { COUNTRY_CODES } from "../constants/countryCodes";

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [countryCode, setCountryCode] = useState("+91");
  const [activeTab, setActiveTab] = useState("Profile");
  const [formData, setFormData] = useState({
    fullName: "",
    profilePhoto: "",
    phoneNumber: "",
    telegram: "",
    walletAddress: ""
  });

  useEffect(() => {
    if (!auth.currentUser) return;
    const unsub = onSnapshot(doc(db, "users", auth.currentUser.uid), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setUser(data);
        
        // Extract country code if present (format: "+XX 123456789")
        let phone = data.phoneNumber || "";
        let cCode = "+91";
        if (phone.startsWith("+")) {
          const parts = phone.split(" ");
          if (parts.length > 1) {
            cCode = parts[0];
            phone = parts.slice(1).join(" ");
          }
        }

        setCountryCode(cCode);
        setFormData({
          fullName: data.fullName || "",
          profilePhoto: data.profilePhoto || "",
          phoneNumber: phone,
          telegram: data.telegram || "",
          walletAddress: data.walletAddress || ""
        });
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    if (file.size > 2 * 1024 * 1024) { 
      alert('Image too large. Please select an image under 2MB.');
      return;
    }

    setUploading(true);
    try {
      const storageRef = ref(storage, `profiles/${auth.currentUser.uid}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      const userPath = `users/${auth.currentUser.uid}`;
      await updateDoc(doc(db, userPath), {
        profilePhoto: downloadURL
      });
      
      setFormData(prev => ({ ...prev, profilePhoto: downloadURL }));
      alert("Profile photo updated!");
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleUpdate = async () => {
    if (!auth.currentUser) return;
    setSaving(true);
    const userPath = `users/${auth.currentUser.uid}`;
    try {
        const now = new Date();
        const lastChange = user?.lastWalletAddressChangeAt ? user.lastWalletAddressChangeAt.toDate() : null;
        if (lastChange && (now.getTime() - lastChange.getTime()) < 24 * 60 * 60 * 1000) {
            alert("You can only change your wallet address once every 24 hours.");
            setSaving(false);
            return;
        }

        const updateFields: any = {
            fullName: formData.fullName,
            profilePhoto: formData.profilePhoto,
            phoneNumber: `${countryCode} ${formData.phoneNumber}`,
            telegram: formData.telegram,
        };

        if (formData.walletAddress !== user?.walletAddress) {
            updateFields.walletAddress = formData.walletAddress;
            updateFields.lastWalletAddressChangeAt = new Date();
        }
        
        await updateDoc(doc(db, userPath), updateFields);
        alert("Profile updated successfully!");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  const menuItems = [
    { name: 'Dashboard', icon: Activity },
    { name: 'Profile', icon: User },
    { name: 'Security', icon: Shield },
    { name: 'Wallet', icon: CreditCard },
    { name: 'KYC Verification', icon: ShieldCheck },
    { name: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-72 bg-white/5 backdrop-blur-xl border-b lg:border-b-0 lg:border-r border-cyan-500/20 p-6">
        <h1 className="text-3xl font-black text-cyan-400 mb-10 tracking-tighter italic uppercase">BITHUTProfile</h1>

        <nav className="space-y-3">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={cn(
                "w-full flex items-center gap-3 p-4 rounded-2xl border transition-all duration-300 font-bold uppercase text-[10px] tracking-widest",
                activeTab === item.name 
                  ? "bg-cyan-500 text-black border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.3)]" 
                  : "bg-white/5 hover:bg-white/10 border-white/10 text-gray-400 hover:border-cyan-400/50"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 lg:p-10 overflow-y-auto space-y-10 custom-scrollbar">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
          <div>
            <motion.h2 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-5xl font-black text-cyan-400 tracking-tighter uppercase italic leading-none"
            >
              User <span className="text-white">Profile</span>
            </motion.h2>
            <p className="text-gray-400 mt-4 font-bold uppercase tracking-[0.3em] text-[10px] flex items-center gap-2">
              <Activity className="w-3 h-3 text-cyan-500" />
              Manage Identity, Security, and Assets // Synchronized
            </p>
          </div>

          <button className="px-8 py-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-black font-black uppercase text-xs tracking-widest shadow-[0_0_30px_rgba(34,211,238,0.3)] transition-all duration-300 transform hover:-translate-y-1">
            Connect Wallet
          </button>
        </div>

        {/* Profile Identity Card */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 bg-zinc-900 border border-cyan-500/20 rounded-[3rem] p-8 lg:p-10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 -mr-32 -mt-32 rounded-full blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div className="flex flex-col md:flex-row items-center md:items-start gap-10 relative z-10">
              <div className="relative group cursor-pointer">
                <div className="w-40 h-40 rounded-full border-4 border-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.4)] overflow-hidden">
                  <img
                    src={user?.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`}
                    alt="profile"
                    className={cn("w-full h-full object-cover bg-black/50 transition-transform duration-700 group-hover:scale-110", uploading && "opacity-50")}
                  />
                </div>
                <input 
                  type="file" 
                  id="profile-upload" 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <label 
                  htmlFor="profile-upload"
                  className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-2 border-dashed border-cyan-400/50 m-1"
                >
                  {uploading ? <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" /> : <Camera className="w-8 h-8 text-cyan-400" />}
                </label>
                <div className="absolute bottom-2 right-4 bg-green-500 w-8 h-8 rounded-full border-4 border-zinc-900 shadow-lg blink-slow"></div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                  <h3 className="text-4xl font-black tracking-tighter italic uppercase">{user?.fullName || "Bithut User"}</h3>
                  <span className="px-4 py-1.5 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px] font-black uppercase tracking-widest border border-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                    VIP Level {user?.vipLevel || 5}
                  </span>
                </div>

                <p className="text-gray-500 mt-4 font-bold uppercase tracking-widest text-xs italic">Web3 NFT Collector & Pioneer // Joined {user?.createdAt?.toDate ? new Date(user.createdAt.toDate()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : "May 2026"}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
                  <div className="space-y-1">
                    <p className="text-gray-600 font-black uppercase tracking-widest text-[9px] ml-1">Email Endpoint</p>
                    <div className="flex items-center gap-3 bg-black/30 p-3 rounded-2xl border border-white/5">
                      <Mail className="w-4 h-4 text-cyan-500" />
                      <p className="text-xs font-bold text-gray-300 truncate">{user?.email}</p>
                      <CheckCircle2 className="w-3 h-3 text-green-400 shrink-0" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-gray-600 font-black uppercase tracking-widest text-[9px] ml-1">Phone Node</p>
                    <div className="flex items-center gap-3 bg-black/30 p-3 rounded-2xl border border-white/5">
                      <Phone className="w-4 h-4 text-cyan-500" />
                      <p className="text-xs font-bold text-gray-300">{user?.phoneNumber || "Not Set"}</p>
                      <CheckCircle2 className="w-3 h-3 text-green-400 shrink-0" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-gray-600 font-black uppercase tracking-widest text-[9px] ml-1">Wallet Address</p>
                    <div className="flex items-center gap-3 bg-black/30 p-3 rounded-2xl border border-white/5">
                      <CreditCard className="w-4 h-4 text-purple-500" />
                      <p className="text-xs font-mono text-gray-400 truncate">{user?.walletAddress || "0xA71F...9BcD"}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-gray-600 font-black uppercase tracking-widest text-[9px] ml-1">Network ID</p>
                    <div className="flex items-center gap-3 bg-black/30 p-3 rounded-2xl border border-white/5">
                      <Shield className="w-4 h-4 text-cyan-500" />
                      <p className="text-xs font-black uppercase italic text-cyan-400 tracking-tight">{user?.memberId || "BITHUT001"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rapid Stats */}
          <div className="space-y-6">
            {[
              { title: 'NFT Collection', value: '348', icon: Zap, color: 'text-purple-400' },
              { title: 'Portfolio Value', value: '$58,450', icon: TrendingUp, color: 'text-cyan-400' },
              { title: 'Referral Earnings', value: '$4,820', icon: Activity, color: 'text-green-400' },
            ].map((stat) => (
              <motion.div
                key={stat.title}
                whileHover={{ scale: 1.02 }}
                className="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-7 flex items-center justify-between"
              >
                <div>
                  <p className="text-gray-500 font-black uppercase tracking-widest text-[10px] mb-1">{stat.title}</p>
                  <h3 className="text-3xl font-black tracking-tighter text-white italic">{stat.value}</h3>
                </div>
                <div className={cn("p-4 rounded-2xl bg-black/20 border border-white/5", stat.color)}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {activeTab === "Profile" && (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {/* Edit Profile Form */}
            <div className="bg-zinc-900 border border-cyan-500/20 rounded-[3rem] p-10">
              <h3 className="text-2xl font-black italic uppercase text-cyan-300 mb-8 tracking-tighter">Update Identity</h3>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] text-gray-500 font-black uppercase tracking-widest ml-1">Full Identity Name</label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 focus:outline-none focus:border-cyan-400 text-sm font-bold text-slate-200 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] text-gray-500 font-black uppercase tracking-widest ml-1">Phone Synchronization</label>
                  <div className="flex gap-3">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-32 bg-black/40 border border-white/10 rounded-2xl p-4 focus:outline-none focus:border-cyan-400 text-sm font-bold text-slate-200 appearance-none cursor-pointer"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code} className="bg-zinc-900">{c.code} ({c.name})</option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                      placeholder="123 456 789"
                      className="flex-1 bg-black/40 border border-white/10 rounded-2xl p-4 focus:outline-none focus:border-cyan-400 text-sm font-bold text-slate-200 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] text-gray-500 font-black uppercase tracking-widest ml-1">Telegram Handle</label>
                  <div className="relative">
                    <GlobeIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-500" />
                    <input
                      type="text"
                      value={formData.telegram}
                      onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
                      placeholder="@username"
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 pl-12 focus:outline-none focus:border-cyan-400 text-sm font-bold text-slate-200 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] text-gray-500 font-black uppercase tracking-widest ml-1">Wallet Address</label>
                  <div className="relative">
                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-500" />
                    <input
                      type="text"
                      value={formData.walletAddress}
                      onChange={(e) => setFormData({ ...formData, walletAddress: e.target.value })}
                      placeholder="0x..."
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 pl-12 focus:outline-none focus:border-purple-400 text-sm font-bold text-slate-200 transition-all"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleUpdate}
                  disabled={saving}
                  className="w-full py-5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-black font-black uppercase text-xs tracking-[0.2em] shadow-[0_0_30px_rgba(34,211,238,0.3)] transition-all flex items-center justify-center gap-3"
                >
                  {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  {saving ? "Updating Cloud..." : "Commit Changes"}
                </button>
              </div>
            </div>

            {/* Empty space filler for UI balance */}
            <div className="bg-zinc-900 border border-white/5 rounded-[3rem] p-10 flex flex-col justify-center items-center text-center">
              <ShieldCheck className="w-20 h-20 text-green-500/20 mb-6" />
              <h3 className="text-2xl font-black italic uppercase text-gray-300 mb-4 tracking-tighter">Security Certified</h3>
              <p className="text-gray-500 text-sm font-bold max-w-sm">Your account identity and wallet information are protected by industry-grade encryption protocols.</p>
            </div>
          </motion.section>
        )}

        {/* System Settings Summary */}
        <section className="bg-zinc-900/30 border border-white/5 rounded-[3.5rem] p-10">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-1.5 h-8 bg-cyan-400 rounded-full" />
            <h3 className="text-3xl font-black tracking-tighter uppercase italic">System Settings</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Cloud Backup', icon: RefreshCw, status: 'Active', color: 'text-green-400' },
              { label: 'Notifications', icon: Bell, status: 'Enabled', color: 'text-cyan-400' },
              { label: 'Privacy Protocol', icon: Shield, status: 'Maximum', color: 'text-purple-400' },
              { label: 'Social Sync', icon: GlobeIcon, status: 'Connected', color: 'text-blue-400' },
            ].map((setting) => (
              <div
                key={setting.label}
                className="p-6 rounded-[2.5rem] bg-zinc-900 border border-white/5 hover:border-cyan-400/30 transition-all duration-500 cursor-pointer group"
              >
                <div className={cn("p-4 rounded-2xl bg-black/20 w-fit mb-5 border border-white/5 group-hover:scale-110 transition-transform", setting.color)}>
                  <setting.icon className="w-5 h-5" />
                </div>
                <h4 className="font-black italic uppercase text-sm mb-1">{setting.label}</h4>
                <p className={cn("text-[9px] font-bold uppercase tracking-widest", setting.color)}>{setting.status}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-4 pt-10 border-t border-white/5">
            {[
              { label: 'Withdrawal Cipher', icon: Key },
              { label: 'Anti-Phishing Code', icon: Eye },
              { label: 'Device Control', icon: Smartphone },
              { label: 'Destroy Identity', icon: Trash2, danger: true },
            ].map((action) => (
              <button 
                key={action.label} 
                className={cn(
                  "flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all",
                  action.danger 
                    ? "bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 text-white" 
                    : "bg-white/5 text-zinc-500 border border-white/10 hover:border-cyan-400/50 hover:text-white"
                )}
              >
                <action.icon className="w-3.5 h-3.5" />
                {action.label}
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
