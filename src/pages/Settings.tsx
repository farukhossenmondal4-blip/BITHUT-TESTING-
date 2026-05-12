import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db, auth } from "../lib/firebase";

export default function SettingsPage() {
  const [userData, setUserData] = useState<any>(null);
  const [fullName, setFullName] = useState("");
  const [trc20Address, setTrc20Address] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!auth.currentUser) return;
      const userRef = doc(db, 'users', auth.currentUser.uid);
      const snapshot = await getDoc(userRef);
      if (snapshot.exists()) {
        const data = snapshot.data();
        setUserData(data);
        setFullName(data.fullName || "");
        setTrc20Address(data.trc20Address || "");
      }
    };
    fetchUserData();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), { fullName });
      alert("Profile updated successfully!");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), { trc20Address });
      alert("Withdrawal address updated!");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-8 max-w-2xl mx-auto space-y-8">
      <h1 className="text-3xl font-black uppercase italic">User Settings</h1>
      
      <form onSubmit={handleUpdateProfile} className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-4">
        <h2 className="text-lg font-bold">Update Profile</h2>
        <input type="text" placeholder="Full Name" className="w-full bg-slate-800 p-3 rounded-xl border border-white/5" value={fullName} onChange={e => setFullName(e.target.value)} required />
        <button type="submit" className="bg-neon-cyan/20 p-3 rounded-xl text-neon-cyan font-bold hover:bg-neon-cyan/30" disabled={loading}>
          {loading ? "Updating..." : "Update Profile"}
        </button>
      </form>

      <form onSubmit={handleUpdateWallet} className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-4">
        <h2 className="text-lg font-bold">Withdrawal Address (TRC20)</h2>
        <input type="text" placeholder="Enter TRC20 address" className="w-full bg-slate-800 p-3 rounded-xl border border-white/5" value={trc20Address} onChange={e => setTrc20Address(e.target.value)} required />
        <button type="submit" className="bg-neon-purple/20 p-3 rounded-xl text-neon-purple font-bold hover:bg-neon-purple/30" disabled={loading}>
          {loading ? "Updating..." : "Update Address"}
        </button>
      </form>
    </motion.div>
  );
}
