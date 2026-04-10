import React from 'react';
import { Sparkles } from 'lucide-react';
import { format } from 'date-fns';

const ChatMessage = ({ message }) => {
  const isUser = message.role === 'user';
  
  // Basic markdown-like rendering for bold and bullets
  const renderContent = (content) => {
    if (!content) return null;
    
    // Strip out inventory commands from UI
    const cleanContent = content.replace(/\[\[INVENTORY_COMMAND: (.*?)\]\]/g, '');
    
    return cleanContent.split('\n').map((line, i) => {
      if (!line.trim()) return null;
      
      // Bold
      let formattedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      
      // Bullets
      if (line.trim().startsWith('- ')) {
        return (
          <li key={i} className="ml-4 list-disc mb-1" dangerouslySetInnerHTML={{ __html: formattedLine.replace('- ', '') }} />
        );
      }
      
      return (
        <p key={i} className={i > 0 ? 'mt-2' : ''} dangerouslySetInnerHTML={{ __html: formattedLine }} />
      );
    });
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} items-start gap-3`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center flex-shrink-0 mt-1">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
      )}
      <div className="flex flex-col max-w-[85%]">
        <div 
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
            isUser 
              ? 'bg-blue-600 text-white rounded-tr-sm' 
              : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-sm'
          }`}
        >
          {renderContent(message.content)}
        </div>
        <span className={`text-[10px] text-slate-400 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
          {format(message.timestamp || new Date(), 'h:mm a')}
        </span>
      </div>
    </div>
  );
};

export default ChatMessage;
