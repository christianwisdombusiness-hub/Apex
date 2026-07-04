import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, User, RefreshCw, AlertCircle } from 'lucide-react';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

interface AiAdvisorProps {
  customerId?: string;
  customerName?: string;
}

export default function AiAdvisor({ customerId = 'c1', customerName = 'Guest' }: AiAdvisorProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      sender: 'ai',
      text: `Hello ${customerName}! I'm your Apex Gemini-3.5 AI Financial Advisor. I can analyze your credit scoring history, calculate custom amortization plans, explain reducing vs flat interest rules, or review your active loan accounts! What can I help you with today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestionChips = [
    "Explain flat vs reducing interest formulas.",
    "How can I optimize my credit score to 800+?",
    "Verify secondary income qualification criteria.",
    "Give me loan restructuring option ideas."
  ];

  // Auto scroll chat to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/chat-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend, customerId })
      });

      if (!res.ok) throw new Error('Failed to get response from server-side Gemini model.');
      const data = await res.json();

      const aiMsg: Message = {
        id: `msg-ai-${Date.now()}`,
        sender: 'ai',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      setError('Connection to the AI Agent timed out. Falling back to rules engine.');
      
      const fallbackMsg: Message = {
        id: `msg-ai-err-${Date.now()}`,
        sender: 'ai',
        text: `Sorry! I am running with basic offline rule checks right now. For maximum approval chances on our loan products, maintain a Debt-to-Income (DTI) ratio below 35%, have a clean credit score above 650, and ensure all KYC pay slip documents are fully verified by our Loan Officers!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[480px]">
      {/* Advisor Header */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              <Bot className="h-5 w-5 animate-pulse" />
            </div>
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-slate-900"></span>
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold tracking-tight">Apex Smart Underwriter</span>
              <Sparkles className="h-3 w-3 text-indigo-400" />
            </div>
            <span className="text-[9px] font-medium text-indigo-200 block font-mono uppercase tracking-widest">Gemini-3.5-Flash Active</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
          <span className="text-[9px] font-bold uppercase tracking-wider font-mono text-emerald-400">Security Encrypted</span>
        </div>
      </div>

      {/* Messages Sandbox */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-end gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'ai' && (
              <div className="h-7 w-7 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0 mb-1">
                <Bot className="h-4 w-4" />
              </div>
            )}
            
            <div className="max-w-[80%] flex flex-col">
              <div
                className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-none shadow-sm'
                    : 'bg-white text-gray-700 rounded-bl-none border border-gray-100 shadow-sm'
                }`}
              >
                {m.text}
              </div>
              <span className={`text-[9px] font-mono text-gray-400 mt-1 block ${m.sender === 'user' ? 'text-right mr-1' : 'ml-1'}`}>
                {m.timestamp}
              </span>
            </div>

            {m.sender === 'user' && (
              <div className="h-7 w-7 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 mb-1 font-mono text-[10px] font-bold uppercase">
                {customerName.substring(0, 2)}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-end gap-2.5 justify-start">
            <div className="h-7 w-7 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 shrink-0 mb-1 animate-spin">
              <RefreshCw className="h-3.5 w-3.5" />
            </div>
            <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-bl-none shadow-sm text-xs text-gray-400 italic flex items-center gap-1">
              <span>Apex Gemini advisor is computing...</span>
            </div>
          </div>
        )}
        {error && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100 text-amber-800 text-[10px] flex items-center gap-1.5 font-medium leading-relaxed">
            <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Suggestion Chips */}
      <div className="px-4 py-2 border-t border-gray-100 bg-white flex items-center gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
        {suggestionChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(chip)}
            className="text-[10px] bg-indigo-50/60 hover:bg-indigo-100/80 text-indigo-700 hover:text-indigo-800 border border-indigo-100 rounded-full px-2.5 py-1 font-medium transition-all"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Action Chat Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="p-3 border-t border-gray-100 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about underwriting models or schedules..."
          className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="h-8.5 w-8.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-100 text-white disabled:text-gray-400 flex items-center justify-center transition-all shadow-md shadow-indigo-100 shrink-0"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
