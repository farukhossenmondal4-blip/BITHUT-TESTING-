import { motion, AnimatePresence } from "framer-motion";
import { Users, Landmark, BadgeCheck, Ban, CreditCard, PieChart, Activity, Bell, Settings, ArrowUpRight, Search, FileText, CheckCircle2, XCircle, Trash2, Filter, Download, ExternalLink } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Cell } from "recharts";
import { db } from "../lib/firebase";
import { collection, onSnapshot, query, orderBy, doc, updateDoc, limit, increment } from "firebase/firestore";
import { approveTransaction, DEPOSIT_LIMITS, WITHDRAW_LIMITS } from "../services/networkService";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("users");
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [financials, setFinancials] = useState<any[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const q = query(
        collection(db, "transactions"),
        orderBy("createdAt", "desc"),
        limit(100)
    );
    const unsubTX = onSnapshot(q, (snap) => {
      setFinancials(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    setLoading(false);
    return () => {
      unsubUsers();
      unsubTX();
    };
  }, []);

  const filteredUsers = useMemo(() => 
    users.filter(u => 
      (u.fullName || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
      (u.email || "").toLowerCase().includes(searchQuery.toLowerCase())
    ), [users, searchQuery]);

  const filteredFinancials = useMemo(() => 
    financials.filter(f => 
      (f.fromUserName || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
      f.id.toLowerCase().includes(searchQuery.toLowerCase())
    ), [financials, searchQuery]);

  const toggleUserStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "Active" ? "Suspended" : "Active";
    try {
        await updateDoc(doc(db, "users", id), { status: newStatus });
    } catch (error) {
        console.error(error);
    }
  };

  const handleApprove = async (txId: string) => {
    if (!confirm("Approve this transaction? Balance will be updated accordingly.")) return;
    try {
        await approveTransaction(txId);
        alert("Deposit approved successfully!");
    } catch (error: any) {
        alert(error.message);
    }
  };

  const handleReject = async (txId: string) => {
    if (!confirm("Reject this transaction?")) return;
    try {
        const tx = financials.find(f => f.id === txId);
        if (!tx) return;
        
        await updateDoc(doc(db, "transactions", txId), { status: "rejected" });
        
        // If it was a withdrawal, refund the balance since it was deducted on request
        if (tx.type === 'withdrawal') {
            await updateDoc(doc(db, "users", tx.userId), {
                walletBalance: increment(Math.abs(tx.amount))
            });
        }
        alert("Deposit rejected successfully.");
    } catch (error: any) {
        alert(error.message);
    }
  };

  const pendingWithdrawals = financials.filter(f => f.type === 'withdrawal' && f.status === 'pending');
  const pendingDeposits = financials.filter(f => f.type === 'deposit' && f.status === 'pending');

  const stats = [
    { label: "Total Users", value: users.length.toLocaleString(), subValue: "+0 today", icon: Users, color: "neon-cyan" },
    { label: "Pending Deposits", value: pendingDeposits.length.toString(), subValue: `$${pendingDeposits.reduce((acc, curr) => acc + (curr.amount || 0), 0).toFixed(2)}`, icon: CreditCard, color: "neon-purple" },
    { label: "Withdraw Requests", value: pendingWithdrawals.length.toString(), subValue: `$${Math.abs(pendingWithdrawals.reduce((acc, curr) => acc + (curr.amount || 0), 0)).toFixed(2)}`, icon: Landmark, color: "neon-pink" },
    { label: "KYC Submissions", value: "0", subValue: "0 pending", icon: BadgeCheck, color: "neon-cyan" },
  ];

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black tracking-tight italic uppercase">Admin <span className="neon-text-purple">Control Center</span></h1>
          <p className="text-gray-400 mt-1">Platform-wide management and real-time monitoring.</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-white/5 border border-white/10 p-3 rounded-xl hover:bg-white/10 transition-all text-gray-400 relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-neon-pink rounded-full"></span>
          </button>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="bg-white/5 border border-white/10 p-3 rounded-xl hover:bg-neon-cyan/20 transition-all text-gray-400"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`glass-card p-6 border-b-2 border-b-${stat.color === 'neon-cyan' ? 'neon-cyan' : stat.color === 'neon-purple' ? 'neon-purple' : 'neon-pink'}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-${stat.color} shadow-[0_0_15px_rgba(0,242,255,0.1)]`}>
                <stat.icon className="w-6 h-6 text-black" />
              </div>
              <div className="text-[10px] uppercase font-black tracking-widest text-slate-500 font-mono">
                Live Data
              </div>
            </div>
            <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em] mb-1">{stat.label}</p>
            <h3 className="text-3xl font-black text-white tracking-tighter italic uppercase font-mono">{stat.value}</h3>
            <p className="text-[10px] mt-2 font-black tracking-widest uppercase text-slate-400">
               {stat.subValue} <span className="text-gray-600">PENDING VOL</span>
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card overflow-hidden">
            <div className="p-6 border-b border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white/2">
              <div className="flex flex-wrap gap-2 p-1 bg-slate-950 rounded-xl border border-white/5">
                {["users", "deposits", "financials", "mlm"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-6 py-2 rounded-lg text-[10px] uppercase font-black tracking-widest transition-all ${
                      activeTab === tab ? "bg-neon-cyan text-slate-950 shadow-[0_0_20px_rgba(0,242,255,0.4)] scale-105" : "text-slate-500 hover:text-slate-200"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder={`Search ${activeTab}...`} 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-neon-cyan/50 transition-all font-bold text-slate-200 uppercase tracking-wider" 
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <AnimatePresence mode="wait">
                {activeTab === "deposits" && (
                   <motion.table 
                    key="deposits-table"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full text-left text-sm"
                  >
                    <thead>
                      <tr className="bg-slate-950/20 border-b border-white/5">
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">User</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">Amount</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">Request Time</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em] text-right">Approve / Reject</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {pendingDeposits.map((f) => (
                        <tr key={f.id} className="hover:bg-white/2 transition-colors group">
                          <td className="px-6 py-4 font-bold text-slate-300 uppercase tracking-tighter text-xs">
                              {f.fromUserName || "Unknown"}
                              <p className="text-[9px] text-slate-600 font-mono tracking-normal">{f.userId.substring(0, 8)}...</p>
                          </td>
                          <td className="px-6 py-4 font-black text-white font-mono">{f.amount.toFixed(2)} USDT</td>
                          <td className="px-6 py-4 font-mono text-xs text-slate-500">
                             {f.createdAt?.toDate ? f.createdAt.toDate().toLocaleTimeString() : "..."}
                          </td>
                          <td className="px-6 py-4 text-right">
                              <div className="flex gap-2 justify-end">
                                <button onClick={() => handleApprove(f.id)} className="p-2 text-green-400 border border-green-500/20 rounded-xl hover:bg-green-500/10"><CheckCircle2 className="w-4 h-4" /></button>
                                <button onClick={() => handleReject(f.id)} className="p-2 text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/10"><XCircle className="w-4 h-4" /></button>
                              </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </motion.table>
                )}
                {activeTab === "users" && (
                  <motion.table 
                    key="users-table"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full text-left text-sm"
                  >
                    <thead>
                      <tr className="bg-slate-950/20 border-b border-white/5">
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">Identity</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">Rank</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">Balance</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">Status</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em] text-right">Ops</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-white/2 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-white/5 to-white/10 flex items-center justify-center text-neon-cyan font-black border border-white/5 overflow-hidden">
                                {user.profilePhoto ? (
                                    <img src={user.profilePhoto} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    user.fullName?.charAt(0) || "U"
                                )}
                              </div>
                              <div>
                                <p className="font-black text-white italic uppercase tracking-tighter leading-none">{user.fullName || "Unnamed"}</p>
                                <p className="text-[9px] text-neon-cyan font-mono font-bold mt-1 uppercase tracking-widest">{user.memberId || "NEW-NODE"}</p>
                                <p className="text-[10px] text-slate-500 font-mono mt-0.5">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[10px] font-black uppercase text-neon-cyan tracking-widest">LV.{user.vipLevel || 1}</span>
                          </td>
                          <td className="px-6 py-4 font-mono font-bold text-white">
                            {(user.walletBalance || 0).toFixed(2)} USDT
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${
                              user.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                              user.status === 'Suspended' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                              'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                            }`}>
                              {user.status || 'Active'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex gap-2 justify-end">
                              <button 
                                onClick={() => toggleUserStatus(user.id, user.status || 'Active')}
                                className={`p-2 rounded-xl border border-white/5 ${(user.status || 'Active') === 'Active' ? 'text-red-400' : 'text-green-400'}`}
                              >
                                {(user.status || 'Active') === 'Active' ? <Ban className="w-4 h-4" /> : <BadgeCheck className="w-4 h-4" />}
                              </button>
                              <button
                                onClick={async () => {
                                    const amount = parseFloat(prompt("Enter amount to add:") || "0");
                                    if (isNaN(amount) || amount <= 0) return;
                                    try {
                                        await updateDoc(doc(db, "users", user.id), { walletBalance: increment(amount) });
                                        alert("Balance added!");
                                    } catch (err: any) { alert(err.message); }
                                }}
                                className="p-2 text-neon-cyan border border-neon-cyan/20 rounded-xl"
                              >
                                  <ArrowUpRight className="w-4 h-4" />
                              </button>
                              <button
                                onClick={async () => {
                                    try {
                                        await updateDoc(doc(db, "users", user.id), { walletBalance: increment(500) });
                                        alert("500 USDT added!");
                                    } catch (err: any) { alert(err.message); }
                                }}
                                className="p-2 text-green-400 border border-green-400/20 rounded-xl ml-2 font-black text-[10px]"
                                title="Add 500 USDT"
                              >
                                  +500
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </motion.table>
                )}

                {activeTab === "financials" && (
                  <motion.table 
                    key="financials-table"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full text-left text-sm"
                  >
                    <thead>
                      <tr className="bg-slate-950/20 border-b border-white/5">
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">TX Type</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">Amount</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">User</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">Status</th>
                        <th className="px-6 py-5 font-black uppercase text-[10px] text-slate-500 tracking-[0.2em] text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredFinancials.map((f) => (
                        <tr key={f.id} className="hover:bg-white/2 transition-colors group">
                          <td className="px-6 py-4">
                            <span className={`text-[10px] font-black uppercase tracking-widest ${f.type === 'deposit' ? 'neon-text-cyan' : 'neon-text-pink'}`}>{f.type}</span>
                            <p className="text-[8px] text-gray-600 font-mono italic truncate max-w-[100px]">{f.txHash || f.walletAddress || "N/A"}</p>
                          </td>
                          <td className="px-6 py-4 font-black text-white font-mono">
                            {f.amount.toFixed(2)} USDT
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-300 uppercase tracking-tighter text-xs">
                            {f.fromUserName || "System"}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${
                              f.status === 'completed' ? 'border-green-500/20 text-green-400 bg-green-500/5' :
                              f.status === 'rejected' ? 'border-red-500/20 text-red-400 bg-red-500/5' : 'border-yellow-500/20 text-yellow-400 bg-yellow-500/5'
                            }`}>
                              {f.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {f.status === 'pending' ? (
                              <div className="flex gap-2 justify-end">
                                <button 
                                  onClick={() => handleApprove(f.id)}
                                  className="p-2 text-green-400 border border-green-500/20 rounded-xl"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleReject(f.id)}
                                  className="p-2 text-red-400 border border-red-500/20 rounded-xl"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest italic">SETTLED</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </motion.table>
                )}

                {activeTab === "mlm" && (
                    <div className="p-20 text-center space-y-4">
                        <Activity className="w-12 h-12 text-slate-700 mx-auto animate-pulse" />
                        <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Real-time MLM Tree Explorer</p>
                        <p className="text-xs text-slate-600 max-w-xs mx-auto italic">Use the "My Network" link to view full visualization as superadmin.</p>
                    </div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="p-4 border-t border-white/5 bg-slate-950/20 flex justify-between items-center">
              <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">Master Ledger v4.0.1</p>
              <button className="text-[10px] text-slate-400 hover:text-neon-cyan transition-all uppercase font-black tracking-[0.25em] flex items-center gap-2 group">
                Download Statistics CSV <Download className="w-3 h-3 group-hover:translate-y-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-bold mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-neon-purple font-mono" />
                Network Revenue
              </div>
              <span className="text-[10px] text-green-400 font-black tracking-widest">+12.4%</span>
            </h3>
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: "M", v: 400 },
                  { name: "T", v: 700 },
                  { name: "W", v: 1200 },
                  { name: "T", v: 900 },
                  { name: "F", v: 1500 },
                  { name: "S", v: 1800 },
                  { name: "S", v: 1100 },
                ]}>
                  <Bar dataKey="v" radius={[4, 4, 0, 0]}>
                    {[400, 700, 1200, 900, 1500, 1800, 1100].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 5 ? "#00F2FF" : "#bc13fe"} fillOpacity={index === 5 ? 1 : 0.6} />
                    ))}
                  </Bar>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: '900'}} />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: "#020617", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "12px" }}
                    itemStyle={{ color: "#fff", fontWeight: "900", fontSize: "12px", textTransform: "uppercase" }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-6 p-4 rounded-xl bg-white/2 border border-white/5 space-y-4">
              <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-[0.2em] text-slate-500">
                <span>Monthly Quota</span>
                <span className="text-white font-mono">$124,500 / $200k</span>
              </div>
              <div className="w-full h-1.5 bg-black rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-neon-purple to-neon-cyan shadow-[0_0_15px_rgba(34,211,238,0.3)]" style={{ width: "62%" }}></div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-bold mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-neon-cyan" />
              Environment Metrics
            </h3>
            <div className="space-y-3">
              {[
                { label: "Staking Nodes", status: "Operational", color: "text-green-400" },
                { label: "Payout Engine", status: "Processing", color: "text-neon-cyan" },
                { label: "API Latency", status: "24ms", color: "text-white" },
                { label: "Security Hash", status: "Verified", color: "text-green-400" },
              ].map((sys) => (
                <div key={sys.label} className="flex justify-between items-center p-3 rounded-lg border border-white/2 hover:bg-white/2 transition-all">
                  <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{sys.label}</span>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${sys.color}`}>{sys.status}</span>
                </div>
              ))}
            </div>
          </div>

          <button className="w-full h-16 group relative overflow-hidden rounded-2xl bg-white text-black font-black uppercase italic tracking-[0.2em] transition-all hover:scale-[1.02] active:scale-95">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            <span className="relative flex items-center justify-center gap-3">
              Generate Audit Report <FileText className="w-5 h-5" />
            </span>
          </button>
        </div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            ></motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-white/5 bg-white/2 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black uppercase italic tracking-tighter text-white">System <span className="neon-text-cyan">Tuning</span></h2>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mt-1">Platform Global Variables</p>
                </div>
                <button onClick={() => setIsSettingsOpen(false)} className="p-2 hover:bg-white/5 rounded-full transition-all text-slate-500"><XCircle /></button>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest ml-1">Platform Maintenance Mode</label>
                  <div className="flex items-center justify-between p-4 bg-slate-950 rounded-2xl border border-white/5">
                    <span className="text-sm font-bold text-slate-300">Offline for updates</span>
                    <div className="w-12 h-6 bg-slate-800 rounded-full relative cursor-pointer group">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-slate-600 rounded-full transition-all group-hover:scale-110"></div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest ml-1">Min. Withdrawal</label>
                    <input type="text" readOnly value={`${WITHDRAW_LIMITS.min} USDT`} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-slate-500 focus:outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest ml-1">Max. Deposit</label>
                    <input type="text" readOnly value={`${DEPOSIT_LIMITS.max} USDT`} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-slate-500 focus:outline-none" />
                  </div>
                </div>
                <p className="text-[9px] text-slate-600 italic text-center">Note: Limits are currently hardcoded in networkService for core security protocol integrity.</p>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest ml-1">Global Referral Multplier</label>
                  <div className="flex items-center gap-4">
                    <input type="range" className="flex-1 accent-neon-cyan" />
                    <span className="text-sm font-black text-neon-cyan font-mono">1.2x</span>
                  </div>
                </div>
                <div className="pt-4 flex gap-3">
                  <button onClick={() => setIsSettingsOpen(false)} className="flex-1 py-4 bg-white text-black font-black uppercase italic tracking-widest rounded-xl hover:scale-105 active:scale-95 transition-all">Save Config</button>
                  <button className="p-4 bg-red-400/10 text-red-400 rounded-xl hover:bg-red-400/20 transition-all border border-red-500/20"><Trash2 /></button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

