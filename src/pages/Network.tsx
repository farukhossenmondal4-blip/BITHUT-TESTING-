import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Users, 
  ChevronRight, 
  Search, 
  User, 
  Network as NetworkIcon,
  AlertCircle,
  ArrowLeft,
  Info
} from "lucide-react";
import { db, auth } from "../lib/firebase";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";

interface BinaryNode {
  id: string;
  fullName: string;
  email: string;
  leftId?: string;
  rightId?: string;
  leftCount?: number;
  rightCount?: number;
  leftPoints?: number;
  rightPoints?: number;
  vipLevel?: number;
}

export default function Network() {
  const [rootNode, setRootNode] = useState<BinaryNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<BinaryNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const [history, setHistory] = useState<string[]>([]);

  const fetchNode = async (uid: string) => {
    setLoading(true);
    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        const data = snap.data();
        const node: BinaryNode = {
          id: snap.id,
          fullName: data.fullName || "Unknown",
          email: data.email || "",
          leftId: data.leftId,
          rightId: data.rightId,
          leftCount: data.leftCount || 0,
          rightCount: data.rightCount || 0,
          leftPoints: data.leftPoints || 0,
          rightPoints: data.rightPoints || 0,
          vipLevel: data.vipLevel || 1
        };
        setRootNode(node);
        setSelectedNode(node);
      }
    } catch (error) {
      console.error("Error fetching node:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth.currentUser) {
      fetchNode(auth.currentUser.uid);
    }
  }, []);

  const navigateToNode = (id: string) => {
    if (rootNode) setHistory([...history, rootNode.id]);
    fetchNode(id);
  };

  const goBack = () => {
    if (history.length > 0) {
      const previousId = history[history.length - 1];
      const newHistory = history.slice(0, -1);
      setHistory(newHistory);
      fetchNode(previousId);
    }
  };

  const resetToMe = () => {
    if (auth.currentUser) {
      setHistory([]);
      fetchNode(auth.currentUser.uid);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold italic tracking-tighter">
            Binary <span className="neon-text-cyan">Network</span>
          </h1>
          <p className="text-gray-400 text-sm">Visualize your hierarchy and track volume in real-time.</p>
        </div>

        <div className="flex items-center gap-2">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input 
                    type="text" 
                    placeholder="Search User ID..."
                    className="bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm focus:border-neon-cyan outline-none w-full md:w-64"
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && navigateToNode(searchId)}
                />
            </div>
            <button 
                onClick={resetToMe}
                className="btn-outline px-4 py-2 text-xs h-auto whitespace-nowrap"
            >
                Reset to Me
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Stats Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 border-white/5 animate-in slide-in-from-left-4">
            <h3 className="font-bold flex items-center gap-2 mb-6">
              <Info className="w-5 h-5 text-neon-cyan" />
              Node Details
            </h3>
            
            {rootNode ? (
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Full Name</p>
                  <p className="text-lg font-bold text-white italic">{rootNode.fullName}</p>
                  <p className="text-xs text-gray-400 font-mono">{rootNode.id}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                    <p className="text-[9px] text-gray-500 uppercase font-black">Left Volume</p>
                    <p className="text-sm font-bold text-neon-cyan">{rootNode.leftPoints?.toFixed(2)}</p>
                    <p className="text-[10px] text-gray-600">Count: {rootNode.leftCount}</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                    <p className="text-[9px] text-gray-500 uppercase font-black">Right Volume</p>
                    <p className="text-sm font-bold text-neon-purple">{rootNode.rightPoints?.toFixed(2)}</p>
                    <p className="text-[10px] text-gray-600">Count: {rootNode.rightCount}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-gray-500">Binary Status</span>
                    <span className="text-green-400 font-bold">Active</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-neon-cyan shadow-neon-cyan" style={{ width: '100%' }}></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-gray-600">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p className="text-sm">Select a user to view details</p>
              </div>
            )}
          </div>

          <div className="glass-card p-6 border-white/5">
            <h3 className="font-bold mb-4 text-xs uppercase tracking-widest">Navigation History</h3>
            <div className="space-y-2">
              {history.length > 0 ? (
                <button 
                  onClick={goBack}
                  className="flex items-center gap-2 text-xs text-neon-cyan hover:underline transition-all"
                >
                  <ArrowLeft className="w-3 h-3" /> Back to Previous
                </button>
              ) : (
                <p className="text-[10px] text-gray-600 italic">Exploring from your root...</p>
              )}
            </div>
          </div>
        </div>

        {/* Binary Tree Visualizer */}
        <div className="lg:col-span-3 min-h-[600px] glass-card bg-black/50 border-white/5 relative overflow-hidden flex items-center justify-center p-8">
            {loading ? (
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-500 text-xs font-bold uppercase animate-pulse">Syncing Tree State...</p>
                </div>
            ) : rootNode ? (
                <div className="relative w-full max-w-2xl">
                    {/* Root Node */}
                    <div className="flex justify-center mb-16 relative">
                        <TreeNode node={rootNode} isRoot />
                        
                        {/* Lines to children */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-full flex justify-between h-16 max-w-[80%] pointer-events-none">
                            <div className="w-1/2 border-l border-t border-white/20 rounded-tl-3xl"></div>
                            <div className="w-1/2 border-r border-t border-white/20 rounded-tr-3xl"></div>
                        </div>
                    </div>

                    {/* Children Row */}
                    <div className="grid grid-cols-2 gap-8">
                        {/* Left Side */}
                        <div className="flex justify-center">
                            {rootNode.leftId ? (
                                <ChildLoader id={rootNode.leftId} onNavigate={navigateToNode} />
                            ) : (
                                <EmptySlot side="left" />
                            )}
                        </div>

                        {/* Right Side */}
                        <div className="flex justify-center">
                             {rootNode.rightId ? (
                                <ChildLoader id={rootNode.rightId} onNavigate={navigateToNode} />
                            ) : (
                                <EmptySlot side="right" />
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center text-center gap-2">
                    <AlertCircle className="w-12 h-12 text-red-500/20" />
                    <p className="font-bold text-gray-500 uppercase tracking-widest italic text-sm">Failed to Load User</p>
                </div>
            )}

            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-neon-cyan/5 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-neon-purple/5 rounded-full blur-[80px] pointer-events-none"></div>
        </div>
      </div>
    </div>
  );
}

function TreeNode({ node, isRoot = false, onClick }: { node: BinaryNode, isRoot?: boolean, onClick?: () => void }) {
    return (
        <motion.div 
            whileHover={{ scale: 1.05 }}
            onClick={onClick}
            className={`cursor-pointer w-48 p-4 glass-card border-white/10 hover:border-neon-cyan/50 transition-all text-center relative ${isRoot ? 'ring-2 ring-neon-cyan shadow-[0_0_30px_rgba(0,242,255,0.2)]' : ''}`}
        >
            <div className="w-12 h-12 bg-gradient-to-br from-neon-cyan to-neon-purple rounded-full mx-auto mb-3 flex items-center justify-center shadow-lg">
                <User className="text-black w-6 h-6" />
            </div>
            <h4 className="text-sm font-black italic uppercase text-white truncate">{node.fullName}</h4>
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tight mb-2">LV.{node.vipLevel}</p>
            
            <div className="flex gap-1 justify-center">
                <div className={`w-1.5 h-1.5 rounded-full ${node.leftId ? 'bg-neon-cyan' : 'bg-gray-700'}`}></div>
                <div className={`w-1.5 h-1.5 rounded-full ${node.rightId ? 'bg-neon-purple' : 'bg-gray-700'}`}></div>
            </div>
        </motion.div>
    );
}

function ChildLoader({ id, onNavigate }: { id: string, onNavigate: (id: string) => void }) {
    const [child, setChild] = useState<BinaryNode | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetch = async () => {
            const snap = await getDoc(doc(db, "users", id));
            if (snap.exists()) {
                const data = snap.data();
                setChild({
                    id: snap.id,
                    fullName: data.fullName || "User",
                    email: data.email || "",
                    leftId: data.leftId,
                    rightId: data.rightId,
                    vipLevel: data.vipLevel || 1
                });
            }
            setLoading(false);
        };
        fetch();
    }, [id]);

    if (loading) return <div className="w-48 h-32 glass-card flex items-center justify-center border-white/5 animate-pulse"><div className="w-5 h-5 border-2 border-white/20 border-t-neon-cyan rounded-full animate-spin"></div></div>;
    if (!child) return null;

    return <TreeNode node={child} onClick={() => onNavigate(child.id)} />;
}

function EmptySlot({ side }: { side: 'left' | 'right' }) {
    return (
        <div className="w-48 h-32 border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center gap-2 opacity-30 grayscale hover:opacity-100 hover:grayscale-0 hover:border-white/20 transition-all cursor-not-allowed">
            <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-gray-400" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Empty {side}</span>
        </div>
    );
}

const UserPlus = (props: any) => (
    <svg 
        {...props}
        xmlns="http://www.w3.org/2000/svg" 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
    >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>
    </svg>
);
