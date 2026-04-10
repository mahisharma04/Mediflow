import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import GrokChat from '../../ai/GrokChat';
import ToastContainer from '../ui/ToastContainer';

const Layout = ({ children, title }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar onOpenChat={() => setIsChatOpen(true)} />
      
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <TopBar title={title} />
        
        <main className="flex-1 pt-16 px-6 pb-10">
          <div className="page-enter">
            {children}
          </div>
        </main>
      </div>

      <GrokChat 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        onOpen={() => setIsChatOpen(true)} 
      />
      <ToastContainer />
    </div>
  );
};

export default Layout;
