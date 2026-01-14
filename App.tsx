
import React, { useState, useEffect, useCallback } from 'react';
import { db } from './db';
import { User } from './types';
import LoginPage from './pages/LoginPage';
import ChatPage from './pages/ChatPage';
import HistoryPage from './pages/HistoryPage';
import DashboardPage from './pages/DashboardPage';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';

type View = 'chat' | 'history' | 'dashboard' | 'login';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>('login');
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    const savedUser = db.getUser();
    if (savedUser) {
      setUser(savedUser);
      setCurrentView('chat');
    } else {
      setCurrentView('login');
    }
    
    // Log initial visit
    db.logVisit(window.location.hash || '/', savedUser?.id);
  }, []);

  const handleLogin = (newUser: User) => {
    db.setUser(newUser);
    setUser(newUser);
    db.logVisit('/chat', newUser.id);
    setCurrentView('chat');
  };

  const handleLogout = () => {
    db.clearUser();
    setUser(null);
    setCurrentView('login');
  };

  const navigateTo = (view: View, conversationId: string | null = null) => {
    setCurrentView(view);
    setSelectedConversationId(conversationId);
    db.logVisit(`/${view}`, user?.id);
    // Close sidebar on mobile after navigation
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  if (currentView === 'login' || !user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar 
          user={user} 
          currentView={currentView} 
          onNavigate={navigateTo} 
          onLogout={handleLogout}
        />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden h-full">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs">AM</div>
            <h1 className="text-sm font-bold text-gray-800">Azizbek Mavlonov</h1>
          </div>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1">
            <img src={user.avatarUrl} alt="Avatar" className="w-8 h-8 rounded-full border border-gray-200 shadow-sm" />
          </button>
        </header>

        {/* Dynamic Page Rendering */}
        <div className="flex-1 overflow-hidden">
          {currentView === 'chat' && (
            <ChatPage 
              user={user} 
              conversationId={selectedConversationId} 
              onConversationCreated={(id) => setSelectedConversationId(id)}
            />
          )}
          {currentView === 'history' && (
            <HistoryPage 
              user={user} 
              onSelectConversation={(id) => navigateTo('chat', id)}
            />
          )}
          {currentView === 'dashboard' && <DashboardPage />}
        </div>

        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div 
            className="md:hidden fixed inset-0 z-50 bg-black bg-opacity-50"
            onClick={() => setIsSidebarOpen(false)}
          >
            <div 
              className="absolute right-0 top-0 h-full w-64 bg-white shadow-xl"
              onClick={e => e.stopPropagation()}
            >
              <Sidebar 
                user={user} 
                currentView={currentView} 
                onNavigate={navigateTo} 
                onLogout={handleLogout}
                isMobile
              />
            </div>
          </div>
        )}

        {/* Mobile Bottom Nav */}
        <BottomNav currentView={currentView} onNavigate={navigateTo} />
      </main>
    </div>
  );
};

export default App;
