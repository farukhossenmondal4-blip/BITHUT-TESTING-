import { motion } from "framer-motion";
import { ShieldCheck, Mail, Lock } from "lucide-react";
import { useState } from "react";
import { auth } from "../lib/firebase";
import { updatePassword } from "firebase/auth";

export default function SecurityPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleUpdatePassword = async () => {
    // Relaxed regex: at least 8 characters
    const passwordRegex = /^.{8,}$/;
    if (!passwordRegex.test(password)) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    try {
      if (!auth.currentUser) return;
      await updatePassword(auth.currentUser, password);
      setMessage("Password updated successfully.");
      setPassword("");
      setError("");
    } catch (err: any) {
      if (err.code === "auth/requires-recent-login") {
        setError("For security, please sign out and sign in again to update your password.");
      } else {
        setError(err.message);
      }
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-8 space-y-6">
      <h1 className="text-3xl font-black uppercase italic">Security Settings</h1>
      
      {error && <p className="text-red-500 bg-red-950/30 p-4 rounded-lg">{error}</p>}
      {message && <p className="text-green-500 bg-green-950/30 p-4 rounded-lg">{message}</p>}

      <div className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2"><Lock /> Change Password</h2>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New Password" className="w-full p-3 rounded-lg bg-black/60 border border-white/10" />
        <button onClick={handleUpdatePassword} className="bg-green-600 px-8 py-3 rounded-lg font-bold">Update Password</button>
      </div>

    </motion.div>
  );
}
