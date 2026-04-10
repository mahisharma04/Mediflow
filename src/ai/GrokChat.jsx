import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Trash2, SendHorizontal, XCircle } from 'lucide-react';
import { useChatApi } from './useChatApi';
import { useInventory } from '../context/InventoryContext';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

const GrokChat = ({ isOpen, onClose, onOpen }) => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { medicines, addMedicine, updateMedicine } = useInventory();
  const { sendMessage } = useChatApi();
  const scrollRef = useRef(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Reset unread count when panel opens
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
    }
  }, [isOpen]);

  // Track unread messages from AI
  useEffect(() => {
    if (!isOpen && messages.length > 0 && messages[messages.length - 1].role === 'assistant') {
      setUnreadCount(prev => prev + 1);
    }
  }, [messages, isOpen]);

  const executeInventoryCommand = async (commandStr) => {
    try {
      const command = JSON.parse(commandStr);
      const { action, medicineName, quantity } = command;
      
      const existingMed = medicines.find(m => 
        m.name.toLowerCase().includes(medicineName.toLowerCase()) || 
        medicineName.toLowerCase().includes(m.name.toLowerCase())
      );

      if (action === 'ADD_STOCK' || action === 'RESTOCK' || action === 'UPDATE') {
        if (existingMed) {
          const newQty = action === 'UPDATE' ? quantity : existingMed.quantity + quantity;
          await updateMedicine(existingMed.id, { quantity: newQty });
        } else if (action === 'ADD_STOCK') {
          // If it's a new medicine, we'd need more info, but for now we'll just log it
          console.warn('Medicine not found for ADD_STOCK:', medicineName);
        }
      }
    } catch (err) {
      console.error('Failed to execute AI command:', err);
    }
  };

  const handleSendMessage = async (text) => {
    if (!text.trim() || isLoading) return;

    const userMessage = { role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    const history = messages.map(msg => ({ role: msg.role, content: msg.content }));
    const result = await sendMessage(text, history, medicines);

    if (result.error && !result.content) {
      setError(result.error);
    } else {
      const content = result.content;
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: content, 
        timestamp: new Date() 
      }]);

      // Parse and execute command if present
      const commandMatch = content.match(/\[\[INVENTORY_COMMAND: (.*?)\]\]/);
      if (commandMatch && commandMatch[1]) {
        await executeInventoryCommand(commandMatch[1]);
      }
    }
    
    setIsLoading(false);
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
    setUnreadCount(0);
  };

  const suggestions = [
    { text: "What's low on stock?", icon: "📦" },
    { text: "Show expiring soon", icon: "💊" },
    { text: "Summarize inventory", icon: "📊" },
    { text: "Critical alerts?", icon: "⚠️" },
  ];

  return (
    <>
      {/* Floating Trigger */}
      <button 
        onClick={isOpen ? onClose : onOpen} 
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200 flex items-center justify-center group ${isOpen ? 'hidden' : 'flex'}`}
      >
        <Sparkles className="w-6 h-6 text-white" />
        {messages.length === 0 && (
          <div className="absolute inset-0 rounded-full bg-purple-500 opacity-20 animate-ping"></div>
        )}
        {unreadCount > 0 && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white">
            {unreadCount}
          </div>
        )}
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          MediFlow AI
        </div>
      </button>

      {/* Chat Panel */}
      <div 
        className={`fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-40 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-purple-50 to-indigo-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 text-sm leading-tight">MediFlow AI</h3>
              <p className="text-[10px] text-slate-500">Powered by Grok-3</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 mr-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-[10px] text-green-600 font-medium">Online</span>
            </div>
            <button onClick={clearChat} className="p-1.5 text-slate-400 hover:text-red-500 transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-purple-600" />
              </div>
              <h4 className="text-lg font-semibold text-slate-800">Hi! I'm MediFlow AI 👋</h4>
              <p className="text-slate-500 text-sm mt-2 mb-8">
                I can help you with inventory insights, stock alerts, medicine info, and supply chain questions.
              </p>
              <div className="grid grid-cols-2 gap-2 w-full">
                {suggestions.map((s, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSendMessage(s.text)}
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-700 hover:bg-slate-50 hover:border-blue-300 transition-all shadow-sm hover:shadow text-left flex items-center gap-2"
                  >
                    <span>{s.icon}</span>
                    <span className="font-medium">{s.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <ChatMessage key={i} message={msg} />
              ))}
              {isLoading && (
                <div className="flex justify-start items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1 items-center">
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                  </div>
                </div>
              )}
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs flex items-center gap-2">
                  <XCircle className="w-4 h-4" />
                  {error}
                </div>
              )}
            </>
          )}
        </div>

        {/* Input Area */}
        <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
      </div>
    </>
  );
};

export default GrokChat;
