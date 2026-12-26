import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  AlertCircle, 
  RefreshCw, 
  Copy, 
  Check, 
  HelpCircle,
  ShieldCheck,
  Zap
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface AiAssistantViewProps {
  initialContext?: string;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({ initialContext }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Welcome to **Neo AI**, your investigative assistant for the **OsintNeoAi** repository clearinghouse.\n\nI am fully trained on the repository evidence, including:\n- **Environmental Soil Toxicity:** HBNC 17642 Beach Blvd Hexavalent Chromium levels.\n- **Cyber Scans:** HBPD 41 open ports and Dehashed breach leaks.\n- **PPP Fraud & RICO Networks:** Stewart Industries, Mercy House, and corporate drop clusters.\n- **State Audits:** Cal ICH $24B homeless fund tracking failures.\n\nHow can I assist your investigation today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Handle injected initialContext
  useEffect(() => {
    if (initialContext && initialContext.trim().length > 0) {
      handleSendPrompt(initialContext);
    }
  }, [initialContext]);

  const handleSendPrompt = async (promptToSend?: string) => {
    const text = (promptToSend || inputPrompt).trim();
    if (!text || isLoading) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!promptToSend) setInputPrompt('');
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Prepare history
      const history = messages.slice(-6).map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text, history })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get AI response');
      }

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.response || 'No response generated.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      console.error('Chat error:', err);
      setErrorMessage(err.message || 'Failed to reach AI server endpoint.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPrompts = [
    'Summarize findings on Huntington Beach Navigation Center (HBNC) soil toxicity',
    'What is the relationship between Mercy House, City of Huntington Beach, and Cal ICH?',
    'Explain the Dehashed HBPD scan findings and open port exposure',
    'Detail the Swift LLC ownership and PPP loan connections'
  ];

  return (
    <div className="py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center space-x-2">
            <Bot className="w-6 h-6 text-amber-400" />
            <span>Neo AI Intelligence Assistant</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Grounded in OsintNeoAi evidence matrices, BigQuery graph correlations, and forensic audit reports.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-bold flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>GEMINI 3.6 FLASH READY</span>
          </span>
        </div>
      </div>

      {/* Main Chat Box */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl flex flex-col h-[600px] shadow-2xl overflow-hidden">
        
        {/* Messages List Area */}
        <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex space-x-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 text-xs space-y-2 ${
                  isUser
                    ? 'bg-amber-500 text-slate-950 font-medium font-sans shadow-md'
                    : 'bg-slate-950 border border-slate-800 text-slate-200'
                }`}>
                  <div className="flex items-center justify-between font-mono text-[10px] opacity-70 border-b border-black/10 dark:border-white/10 pb-1">
                    <span className="font-bold">{isUser ? 'You' : 'Neo AI Assistant'}</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div className="prose prose-invert max-w-none text-xs leading-relaxed">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>

                  {!isUser && (
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => handleCopyMessage(msg.id, msg.content)}
                        className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center space-x-1"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200 shrink-0 mt-1 font-bold text-xs">
                    U
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex justify-start space-x-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-400 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" />
                <span>Analyzing repository evidence and cross-referencing BigQuery graph...</span>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-xl flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts & Input Area */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 space-y-3">
          
          {/* Quick Prompts Bar */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider shrink-0 flex items-center space-x-1">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>Quick Prompts:</span>
            </span>
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendPrompt(p)}
                disabled={isLoading}
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-[11px] text-slate-300 hover:text-white whitespace-nowrap transition-all font-mono"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Form Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendPrompt();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              placeholder="Ask Neo AI any question about the OsintNeoAi repository evidence..."
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              disabled={isLoading}
              className="flex-1 px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
            />
            <button
              type="submit"
              disabled={isLoading || !inputPrompt.trim()}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center space-x-1.5 transition-all shadow-md shadow-amber-500/10"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>

        </div>

      </div>

    </div>
  );
};
