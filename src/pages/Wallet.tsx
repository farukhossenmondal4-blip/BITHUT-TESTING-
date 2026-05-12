import { motion } from "framer-motion";
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownRight, RefreshCw, Layers, Copy, CreditCard, ChevronRight, Zap, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { db, auth } from "../lib/firebase";
import { doc, onSnapshot, query, collection, where, orderBy, limit } from "firebase/firestore";
import { requestDeposit, requestWithdrawal, DEPOSIT_LIMITS, WITHDRAW_LIMITS } from "../services/networkService";

export default function Wallet() {
  const [activeTab, setActiveTab] = useState("deposit");
  const [userData, setUserData] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [depositAmount, setDepositAmount] = useState("");
  const [txHash, setTxHash] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawAddress, setWithdrawAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
	  if(userData?.walletAddress) {
		  setWithdrawAddress(userData.walletAddress);
	  }
  }, [userData]);

  const walletAddress = "TNqqoJZqvYC38Hpjrr9QJ8YC7SZi9yoeYS"; // Demo gateway address

  useEffect(() => {
    if (auth.currentUser) {
      const unsubUser = onSnapshot(doc(db, "users", auth.currentUser.uid), (docSnap) => {
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
      });

      const q = query(
        collection(db, "transactions"),
        where("userId", "==", auth.currentUser.uid),
        orderBy("createdAt", "desc"),
        limit(20)
      );
      const unsubTX = onSnapshot(q, (snap) => {
        setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      });

      return () => {
        unsubUser();
        unsubTX();
      };
    }
  }, []);

  const handleDeposit = async () => {
    if (!depositAmount || !txHash) return alert("Please fill amount and TXID");
    setLoading(true);
    try {
      await requestDeposit(
        auth.currentUser!.uid,
        parseFloat(depositAmount),
        userData?.fullName || "User",
        txHash,
        screenshotUrl
      );
      alert("Deposit request submitted! It will be approved within 1 minute.");
      setDepositAmount("");
      setTxHash("");
      setScreenshotUrl("");
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || !withdrawAddress) return alert("Please fill all fields");
    setLoading(true);
    try {
      await requestWithdrawal(
        auth.currentUser!.uid,
        parseFloat(withdrawAmount),
        withdrawAddress,
        userData?.fullName || "User"
      );
      alert("Withdrawal request submitted! It will be processed within 4 hours.");
      setWithdrawAmount("");
      setWithdrawAddress("");
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 bg-gradient-to-br from-neon-cyan/10 via-dark-surface to-transparent relative overflow-hidden border-neon-cyan/20">
            <div className="absolute top-0 right-0 w-40 h-40 bg-neon-cyan/5 -mr-20 -mt-20 rounded-full blur-[80px]"></div>
            <div className="flex justify-between items-start mb-10">
              <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                <Layers className="w-6 h-6 text-neon-cyan" />
              </div>
              <img src="https://upload.wikimedia.org/wikipedia/commons/4/46/Bitcoin.svg" alt="BTC" className="h-6 opacity-50" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-black tracking-widest mb-1">Available Balance</p>
              <h2 className="text-3xl font-display font-bold">
                {(userData?.walletBalance || 0).toLocaleString()} <span className="text-sm text-gray-500">USDT</span>
              </h2>
              <div className="mt-8 flex justify-between items-center text-gray-400 font-mono text-sm">
                <span className="truncate mr-2">Personal Wallet ID</span>
                <span className="text-[10px] text-gray-600">{auth.currentUser?.uid.substring(0, 8)}...</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-xs uppercase tracking-widest text-gray-500">
              <CreditCard className="w-4 h-4 text-neon-purple" />
              Transaction Panel
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setActiveTab("deposit")}
                className={`py-4 rounded-xl flex flex-col items-center gap-2 transition-all ${activeTab === "deposit" ? "bg-neon-cyan text-black" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}
              >
                <ArrowDownRight className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase tracking-widest">Deposit</span>
              </button>
              <button 
                onClick={() => setActiveTab("withdraw")}
                className={`py-4 rounded-xl flex flex-col items-center gap-2 transition-all ${activeTab === "withdraw" ? "bg-neon-purple text-black" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}
              >
                <ArrowUpRight className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase tracking-widest">Withdraw</span>
              </button>
            </div>

          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-8 min-h-[400px] flex flex-col">
            <h2 className="text-xl font-bold font-display mb-8 uppercase italic italic tracking-tighter">
              {activeTab} <span className={activeTab === 'deposit' ? 'text-neon-cyan' : 'text-neon-purple'}>Funds</span>
            </h2>
            
             {activeTab === "deposit" ? (
              <div className="flex flex-col md:flex-row gap-10 items-start justify-center flex-1">
                <div className="p-4 bg-white rounded-2xl shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                  <QRCodeSVG value={walletAddress} size={160} bgColor="#ffffff" fgColor="#000000" />
                </div>
                <div className="space-y-6 max-w-md w-full">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold mb-2 block tracking-widest">Amount (USDT)</label>
                        <input 
                            type="number" 
                            placeholder={`${DEPOSIT_LIMITS.min} - ${DEPOSIT_LIMITS.max}`}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-neon-cyan text-sm"
                            value={depositAmount}
                            onChange={(e) => setDepositAmount(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold mb-2 block tracking-widest">Transaction Hash (TXID)</label>
                        <input 
                            type="text" 
                            placeholder="Enter TRC20 Hash"
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-neon-cyan text-sm"
                            value={txHash}
                            onChange={(e) => setTxHash(e.target.value)}
                        />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold mb-2 block tracking-widest">Screenshot URL</label>
                    <input 
                        type="url" 
                        placeholder="Link to payment screenshot..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-neon-cyan text-sm"
                        value={screenshotUrl}
                        onChange={(e) => setScreenshotUrl(e.target.value)}
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <div className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-[10px] font-mono text-gray-400 truncate">
                      Admin Wallet: {walletAddress}
                    </div>
                    <button 
                        onClick={handleCopy}
                        className={`p-3 rounded-xl transition-all ${copied ? 'bg-green-500 text-white' : 'bg-neon-cyan text-black hover:shadow-[0_0_15px_rgba(0,242,255,0.4)]'}`}
                    >
                      {copied ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <button 
                    onClick={handleDeposit}
                    disabled={loading}
                    className="w-full py-4 bg-neon-cyan text-black font-black uppercase tracking-widest rounded-xl hover:shadow-[0_0_20px_rgba(0,242,255,0.4)] transition-all disabled:opacity-50"
                  >
                    {loading ? "Processing..." : "Confirm Deposit Request"}
                  </button>
                  
                  {transactions.filter(t => t.type === 'deposit' && t.status === 'pending').length > 0 && (
                      <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                          <p className="text-[10px] text-amber-500 font-black uppercase tracking-widest mb-2">Pending Deposits ({transactions.filter(t => t.type === 'deposit' && t.status === 'pending').length})</p>
                          {transactions.filter(t => t.type === 'deposit' && t.status === 'pending').slice(0, 1).map(tx => (
                              <div key={tx.id} className="flex justify-between items-center text-xs">
                                  <span className="font-mono">{tx.amount.toFixed(2)} USDT</span>
                                  <span className="text-amber-500 font-black uppercase italic">Processing...</span>
                              </div>
                          ))}
                      </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="max-w-xl mx-auto w-full space-y-6 py-4 font-sans">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-bold mb-2 block tracking-widest">Withdraw Amount</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        placeholder={`${WITHDRAW_LIMITS.min} - ${WITHDRAW_LIMITS.max}`}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-neon-purple text-sm" 
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-neon-purple">USDT</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-bold mb-2 block tracking-widest">Available</label>
                    <div className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-400">
                        {(userData?.walletBalance || 0).toFixed(2)} USDT
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-gray-500 uppercase font-bold mb-2 block tracking-widest">Recipient Wallet Address (USDT TRC20 Only)</label>
                  <input 
                    type="text" 
                    placeholder="T..." 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-neon-purple text-sm font-mono" 
                    value={withdrawAddress}
                    onChange={(e) => setWithdrawAddress(e.target.value)}
                  />
                  <p className="text-[9px] text-gray-500 mt-1 italic">Note: Only TRC20 network is supported for withdrawals. Processing may take up to 4 hours.</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/5 divide-y divide-white/5">
                  <div className="flex justify-between py-2 text-[10px] font-bold uppercase">
                    <span className="text-gray-500 tracking-widest">Network Fee</span>
                    <span className="text-gray-300">1.00 USDT</span>
                  </div>
                  <div className="flex justify-between py-2 text-[10px] font-bold uppercase">
                    <span className="text-gray-500 tracking-widest">Final Payout</span>
                    <span className="text-neon-purple">
                        {withdrawAmount ? (parseFloat(withdrawAmount) - 1).toFixed(2) : "0.00"} USDT
                    </span>
                  </div>
                </div>
                <button 
                  onClick={handleWithdraw}
                  disabled={loading}
                  className="w-full py-4 bg-neon-purple text-black font-black uppercase tracking-widest rounded-xl hover:shadow-[0_0_20px_rgba(188,19,254,0.4)] transition-all disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Submit Withdrawal Request"}
                </button>
                <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-xl flex gap-3 italic">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <p className="text-[9px] text-gray-500">Security Note: All withdrawals are processed within 4 hours. Fraudulent activity or attempts to exploit the system will result in account suspension.</p>
                </div>
              </div>
            )}
          </div>

          <div className="glass-card">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2 text-sm uppercase tracking-tighter">
                <RefreshCw className="w-4 h-4 text-gray-500" />
                Ledger Logs
              </h3>
              <div className="text-[10px] text-gray-500 uppercase font-black">Scroll for full history</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-white/5">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/2 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${tx.amount > 0 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
                            {tx.amount > 0 ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="font-bold uppercase text-xs italic">{tx.type} {tx.subtype ? `(${tx.subtype})` : ""}</p>
                            <p className="text-[10px] text-gray-500 font-mono">{tx.txHash || tx.walletAddress || "Internal System"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`px-2 py-0.5 rounded-full border text-[9px] font-black uppercase tracking-wider inline-block ${
                            tx.status === 'completed' ? 'bg-green-500/10 border-green-500 text-green-400' :
                            tx.status === 'pending' ? 'bg-yellow-500/10 border-yellow-500 text-yellow-500 animate-pulse' :
                            'bg-red-500/10 border-red-500 text-red-500'
                        }`}>
                          {tx.status}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className={`font-bold font-display ${tx.amount > 0 ? "text-neon-cyan" : "text-neon-purple"}`}>
                            {tx.amount > 0 ? "+" : ""}{tx.amount.toFixed(2)} USDT
                        </p>
                        <p className="text-[10px] text-gray-500">
                            {tx.createdAt?.toDate ? tx.createdAt.toDate().toLocaleString() : "Syncing..."}
                        </p>
                      </td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                      <tr>
                          <td colSpan={3} className="px-6 py-20 text-center text-gray-600 italic text-xs">
                             <div className="mb-2 opacity-20"><CreditCard className="w-12 h-12 mx-auto" /></div>
                             No transaction records found in decentralized storage.
                          </td>
                      </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
