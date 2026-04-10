import React, { useState, useRef, useEffect } from 'react';
import { SendHorizontal } from 'lucide-react';

const ChatInput = ({ onSend, isLoading }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      onSend(input);
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-slate-100 p-4 bg-white">
      <div className="flex gap-3 items-end">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your inventory..."
            disabled={isLoading}
            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent min-h-[44px] max-h-[120px] overflow-y-auto placeholder:text-slate-400 transition-all disabled:opacity-50"
          />
          {input.length > 100 && (
            <div className="absolute -top-6 right-0 text-[10px] text-slate-400">
              {input.length} characters
            </div>
          )}
        </div>
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 shadow-sm flex-shrink-0 ${
            !input.trim() || isLoading
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md'
          }`}
        >
          <SendHorizontal className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ChatInput;
