
import React, { useState, useRef, useEffect } from 'react';
import { User, Message } from '../types';
import { storageService } from '../services/storageService';
import { geminiService } from '../services/geminiService';
import { Send, Sparkles, User as UserIcon, MoreHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatViewProps {
  user: User;
}

const ChatView: React.FC<ChatViewProps> = ({ user }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load session messages on mount
  useEffect(() => {
    const saved = storageService.getMessages();
    if (saved.length > 0) {
      setMessages(saved);
    } else {
      // Welcome message
      const welcomeMsg: Message = {
        id: 'welcome',
        role: 'assistant',
        content: `Hello ${user.firstName}! I am Azizbek Mavlonov AI. How can I assist you today?`,
        timestamp: Date.now()
      };
      setMessages([welcomeMsg]);
      storageService.saveMessages([welcomeMsg]);
    }
  }, [user.firstName]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now()
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    storageService.saveMessages(newMessages);
    setInput('');
    setIsTyping(true);

    const startTime = Date.now();
    
    try {
      const assistantId = (Date.now() + 1).toString();
      let currentContent = "";
      
      // Update the UI with an empty assistant message that we will populate
      setMessages(prev => [...prev, {
        id: assistantId,
        role: 'assistant',
        content: "",
        timestamp: Date.now()
      }]);

      await geminiService.chatStream(newMessages, (chunk) => {
        currentContent += chunk;
        setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: currentContent } : m));
      });

      const endTime = Date.now();
      storageService.trackMessage(endTime - startTime);
      storageService.saveMessages([...newMessages, {
        id: assistantId,
        role: 'assistant',
        content: currentContent,
        timestamp: Date.now()
      }]);
    } catch (err) {
      console.error(err);
      // Fallback/Error state
      const errorMsg: Message = {
        id: 'error-' + Date.now(),
        role: 'assistant',
        content: "I'm sorry, I encountered an issue while processing your request. Please try again.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev.filter(m => m.content !== ""), errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <div className="hidden lg:flex h-16 bg-white border-b px-8 items-center justify-between sticky top-0 z-20">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Sparkles className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800">Azizbek Mavlonov AI</h2>
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Active Session</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-6">
        <div className="max-w-4xl mx-auto space-y-8">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-[85%] lg:max-w-[75%] space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden border ${
                    msg.role === 'user' ? 'bg-slate-100' : 'bg-blue-600'
                  }`}>
                    {msg.role === 'user' ? (
                      <img src={user.avatarUrl} alt="User" className="w-full h-full object-cover" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-white" />
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    <p className={`text-[10px] font-bold uppercase tracking-widest text-slate-400 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                      {msg.role === 'user' ? `${user.firstName} ${user.lastName}` : 'Azizbek Mavlonov AI'}
                    </p>
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                    }`}>
                      {msg.content === "" && msg.role === 'assistant' ? (
                        <div className="flex space-x-1 py-1">
                          <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-100"></div>
                          <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-200"></div>
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isTyping && messages[messages.length-1].content !== "" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
               <div className="flex max-w-[80%] space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div className="p-4 bg-white border border-slate-200 rounded-2xl rounded-tl-none shadow-sm flex items-center space-x-2">
                    <span className="text-sm text-slate-400 font-medium italic">Thinking...</span>
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse"></div>
                      <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse delay-75"></div>
                      <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse delay-150"></div>
                    </div>
                  </div>
               </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 lg:p-8 bg-slate-50 border-t border-slate-200 sticky bottom-0 z-20">
        <div className="max-w-4xl mx-auto">
          <form 
            onSubmit={handleSend}
            className="relative flex items-center bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/50 p-2 transition-all focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400"
          >
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Ask Azizbek Mavlonov AI anything..."
              className="flex-1 max-h-48 min-h-[44px] bg-transparent border-none outline-none px-4 py-2 text-slate-800 placeholder-slate-400 resize-none font-medium text-base"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className={`p-3 rounded-xl transition-all ${
                input.trim() && !isTyping
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <p className="text-[10px] text-center text-slate-400 mt-3 font-medium">
            Shift + Enter for new line. Press Enter to send.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatView;
