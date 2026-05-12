import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, X, Bot, User, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { askCryptoAssistant } from "@/src/services/geminiService";
import ReactMarkdown from "react-markdown";

export default function AIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "bot"; content: string }[]>([
    { role: "bot", content: "Greetings, Citizen of the Metaverse. I am BithutBot. How can I assist your NFT journey today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsTyping(true);

    const history = messages.map(m => ({ role: m.role === "bot" ? "assistant" : "user", content: m.content }));
    const botResponse = await askCryptoAssistant(userMessage, history);
    
    setIsTyping(false);
    setMessages(prev => [...prev, { role: "bot", content: botResponse || "" }]);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-neon-purple text-white rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(188,19,254,0.4)] hover:scale-110 active:scale-95 transition-all z-50 group"
      >
        <MessageSquare className="w-6 h-6 group-hover:rotate-12 transition-transform" />
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-neon-cyan rounded-full border-2 border-dark-surface"></div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-[400px] h-[600px] glass-card shadow-[0_20px_60px_rgba(0,0,0,0.5)] flex flex-col z-50 overflow-hidden border-neon-purple/20"
          >
            <div className="p-4 bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-dark-surface border border-neon-purple/30 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-neon-purple" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight">BithutBot Assistant</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] text-gray-500 uppercase font-black">AI System Online</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-lg transition-all">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] flex gap-3 ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${m.role === "user" ? "bg-neon-cyan/20 border border-neon-cyan/30 text-neon-cyan" : "bg-neon-purple/20 border border-neon-purple/30 text-neon-purple"}`}>
                      {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                      m.role === "user" ? "bg-neon-cyan/10 text-cyan-50 rounded-tr-none" : "bg-white/5 text-gray-200 rounded-tl-none border border-white/5"
                    }`}>
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown>
                          {m.content}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex gap-3 items-center p-4 bg-white/5 rounded-2xl">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-neon-purple/50 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-neon-purple/50 rounded-full animate-bounce delay-75"></div>
                      <div className="w-1.5 h-1.5 bg-neon-purple/50 rounded-full animate-bounce delay-150"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/10 bg-dark-surface/50">
              <div className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask about staking, referrals, or marketplace..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-4 pr-12 focus:outline-none focus:ring-1 focus:ring-neon-purple transition-all text-sm"
                />
                <button 
                  onClick={handleSend}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-neon-purple text-black rounded-lg hover:shadow-[0_0_15px_rgba(188,19,254,0.4)] transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="flex justify-center mt-3">
                <span className="text-[9px] text-gray-600 uppercase font-black tracking-widest flex items-center gap-1">
                  Powered by <Sparkles className="w-2.5 h-2.5" /> Google Gemini Pro
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
