
import React, { useState, useEffect, useRef } from 'react';
import { User, Conversation, Message } from '../types';
import { db } from '../db';
import { generateAIResponse } from '../geminiService';

interface ChatPageProps {
  user: User;
  conversationId: string | null;
  onConversationCreated: (id: string) => void;
}

const AI_ID = 'ai';
const AI_NAME = 'Azizbek Mavlonov AI';
const AI_AVATAR = 'https://picsum.photos/seed/ai-bot/200/200';

const ChatPage: React.FC<ChatPageProps> = ({ user, conversationId, onConversationCreated }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (conversationId) {
      const conv = db.getConversation(conversationId);
      if (conv) setMessages(conv.messages);
    } else {
      setMessages([]);
    }
  }, [conversationId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      senderAvatar: user.avatarUrl,
      content: input.trim(),
      timestamp: Date.now(),
      role: 'user'
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    // Persist immediately
    const activeConvId = conversationId || Math.random().toString(36).substr(2, 9);
    const updatedConv: Conversation = {
      id: activeConvId,
      userId: user.id,
      title: newMessages[0].content.slice(0, 40) + '...',
      messages: newMessages,
      updatedAt: Date.now()
    };
    db.saveConversation(updatedConv);
    if (!conversationId) onConversationCreated(activeConvId);

    // Get AI response
    const aiResponseContent = await generateAIResponse(newMessages, userMessage.content);
    
    const aiMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: AI_ID,
      senderName: AI_NAME,
      senderAvatar: AI_AVATAR,
      content: aiResponseContent,
      timestamp: Date.now(),
      role: 'assistant'
    };

    const finalMessages = [...newMessages, aiMessage];
    setMessages(finalMessages);
    setIsTyping(false);

    // Save final conversation
    db.saveConversation({
      ...updatedConv,
      messages: finalMessages,
      updatedAt: Date.now()
    });
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Messages List */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 bg-gray-50 pb-32">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full opacity-60 text-center px-8">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800">Hello, {user.firstName}!</h3>
            <p className="max-w-xs mt-2 text-sm">Ask me anything about technology, business, or how I can assist your workflow today.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-4 max-w-4xl mx-auto w-full ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <img 
                src={msg.senderAvatar} 
                alt={msg.senderName} 
                className="w-10 h-10 rounded-full border border-gray-200 shadow-sm flex-shrink-0 object-cover" 
              />
              <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[80%]`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-gray-500">{msg.senderName}</span>
                  <span className="text-[10px] text-gray-400">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className={`px-4 py-3 rounded-2xl shadow-sm text-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                }`}>
                  {msg.content}
                </div>
              </div>
            </div>
          ))
        )}
        
        {isTyping && (
          <div className="flex gap-4 max-w-4xl mx-auto w-full flex-row">
            <img src={AI_AVATAR} alt={AI_NAME} className="w-10 h-10 rounded-full border border-gray-200 shadow-sm flex-shrink-0" />
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Sticky Container */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-gray-50 via-gray-50/90 to-transparent">
        <form 
          onSubmit={handleSend}
          className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-200 flex items-center p-1"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 outline-none text-gray-800 bg-transparent text-sm"
          />
          <button 
            type="submit"
            disabled={!input.trim() || isTyping}
            className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-xl shadow-md transition-all active:scale-95 m-1"
          >
            <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
          </button>
        </form>
        <p className="text-[10px] text-center mt-2 text-gray-400 font-medium">Azizbek Mavlonov AI can make mistakes. Check important info.</p>
      </div>
    </div>
  );
};

export default ChatPage;
