
import React, { useState, useEffect } from 'react';
import { Page, User } from './types';
import { storageService } from './services/storageService';
import LoginView from './components/LoginView';
import ChatView from './components/ChatView';
import DashboardView from './components/DashboardView';
import Sidebar from './components/Sidebar';
import { AnimatePresence, motion } from 'framer-motion';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.LOGIN);
  const [user, setUser] = useState<User | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Initialize Auth
  useEffect(() => {
    const savedUser = storageService.getUser();
    if (savedUser) {
      setUser(savedUser);
      setCurrentPage(Page.CHAT);
    }
  }, []);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    storageService.saveUser(newUser);
    storageService.trackSession();
    setCurrentPage(Page.CHAT);
  };

  const handleLogout = () => {
    storageService.clearSession();
    setUser(null);
    setCurrentPage(Page.LOGIN);
  };

  if (!user && currentPage !== Page.LOGIN) {
    setCurrentPage(Page.LOGIN);
  }

  const renderContent = () => {
    switch (currentPage) {
      case Page.LOGIN:
        return <LoginView onLogin={handleLogin} />;
      case Page.CHAT:
        return <ChatView user={user!} />;
      case Page.DASHBOARD:
        return <DashboardView />;
      default:
        return <LoginView onLogin={handleLogin} />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 overflow-hidden">
      {user && currentPage !== Page.LOGIN && (
        <Sidebar 
          user={user} 
          currentPage={currentPage} 
          onPageChange={setCurrentPage} 
          onLogout={handleLogout}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
        />
      )}
      
      <main className="flex-1 relative flex flex-col h-full overflow-hidden">
        {/* Mobile Header */}
        {user && (
          <header className="lg:hidden h-14 bg-white border-b flex items-center justify-between px-4 sticky top-0 z-30">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 text-slate-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            </button>
            <span className="font-bold text-slate-800">Azizbek Mavlonov</span>
            <div className="w-8 h-8 rounded-full overflow-hidden border">
              <img src={user.avatarUrl} alt="User" className="w-full h-full object-cover" />
            </div>
          </header>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="flex-1 h-full overflow-hidden"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default App;
