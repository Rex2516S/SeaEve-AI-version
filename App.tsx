import React, { useState, useEffect, useRef } from 'react';
import { ThemePreference, HistorySession, Message } from './types';
import ThemeToggle from './components/ThemeToggle';
import Logo from './components/Logo';
import { MenuIcon, PlusIcon, SearchIcon, SendIcon, HistoryIcon, TrashIcon } from './components/Icons';
import { generateSeaEveResponse } from './services/geminiService';

const App: React.FC = () => {
  // Theme State
  const [theme, setTheme] = useState<ThemePreference>(() => {
    return (localStorage.getItem('theme') as ThemePreference) || 'system';
  });

  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [input, setInput] = useState('');
  
  // Chat Data State
  const [history, setHistory] = useState<HistorySession[]>(() => {
    const saved = localStorage.getItem('seaEveHistory');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Theme Effect
  useEffect(() => {
    const root = window.document.documentElement;
    const applyTheme = (isDark: boolean) => {
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(mediaQuery.matches);
      const listener = (e: MediaQueryListEvent) => applyTheme(e.matches);
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    } else {
      applyTheme(theme === 'dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Scroll to bottom effect
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Save history effect
  useEffect(() => {
    localStorage.setItem('seaEveHistory', JSON.stringify(history));
  }, [history]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const startNewChat = () => {
    setCurrentSessionId(null);
    setMessages([]);
    setInput('');
    if (inputRef.current) inputRef.current.focus();
  };

  const deleteHistoryItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(item => item.id !== id));
    if (currentSessionId === id) {
      startNewChat();
    }
  };

  const loadSession = (session: HistorySession) => {
    // In a real app, you would fetch messages from a DB.
    // Here we are just mocking the restoration or starting a fresh context for simplicity in this demo,
    // as we aren't storing full message history in localStorage for this specific simplified implementation,
    // only the session titles. To make it robust, let's assume clicking it just starts a context with that title?
    // Actually, let's just reset to empty state but with the title as context, 
    // or better, for the demo: we only store titles. 
    // Let's behave like a search engine: clicking history re-searches the term.
    setCurrentSessionId(session.id);
    setMessages([{
        id: Date.now().toString(),
        role: 'user',
        text: session.title,
        timestamp: session.timestamp
    }]);
    
    // Trigger a re-generation for the clicked history item (simulating re-search)
    setIsLoading(true);
    generateSeaEveResponse(session.title).then(text => {
        setMessages(prev => [
            ...prev,
            { id: Date.now().toString(), role: 'model', text, timestamp: Date.now() }
        ]);
        setIsLoading(false);
    });
  };

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    const tempId = Date.now().toString();
    
    // 1. Update UI immediately
    const newMessage: Message = { id: tempId, role: 'user', text: userText, timestamp: Date.now() };
    setMessages(prev => [...prev, newMessage]);
    setInput('');
    setIsLoading(true);

    // 2. Manage History
    if (!currentSessionId) {
        const newSessionId = tempId;
        setCurrentSessionId(newSessionId);
        setHistory(prev => [{ id: newSessionId, title: userText, timestamp: Date.now() }, ...prev]);
    }

    // 3. Call API
    const responseText = await generateSeaEveResponse(userText);
    
    setMessages(prev => [
      ...prev,
      { id: Date.now().toString(), role: 'model', text: responseText, timestamp: Date.now() }
    ]);
    setIsLoading(false);
  };

  // Determine view state
  const isHomeView = messages.length === 0;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground transition-colors duration-300">
      
      {/* Sidebar - Desktop: Persistent, Mobile: Absolute/Drawer */}
      <aside 
        className={`${
          isSidebarOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full opacity-0'
        } bg-surface border-r border-border flex flex-col transition-all duration-300 ease-in-out absolute md:relative z-20 h-full overflow-hidden shrink-0`}
      >
        <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-200">
                <HistoryIcon className="w-5 h-5" />
                <span>History</span>
            </div>
            <button onClick={startNewChat} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors" title="New Search">
                <PlusIcon className="w-5 h-5" />
            </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide px-2 pb-4">
            {history.length === 0 && (
                <div className="text-center text-sm text-gray-400 mt-10">
                    No recent searches
                </div>
            )}
            {history.map(item => (
                <div 
                    key={item.id}
                    onClick={() => loadSession(item)}
                    className={`group flex items-center justify-between p-3 mb-1 rounded-lg cursor-pointer text-sm truncate transition-colors ${
                        currentSessionId === item.id 
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' 
                            : 'hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                >
                    <span className="truncate flex-1 pr-2">{item.title}</span>
                    <button 
                        onClick={(e) => deleteHistoryItem(e, item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-opacity"
                    >
                        <TrashIcon className="w-4 h-4" />
                    </button>
                </div>
            ))}
        </div>

        <ThemeToggle 
            currentTheme={theme} 
            onThemeChange={setTheme} 
            isCollapsed={!isSidebarOpen} 
        />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative h-full w-full">
        
        {/* Header / Top Bar */}
        <header className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10 bg-gradient-to-b from-background to-transparent">
            <button 
                onClick={toggleSidebar} 
                className="p-2 rounded-full hover:bg-surface transition-colors text-gray-600 dark:text-gray-300"
            >
                <MenuIcon className="w-6 h-6" />
            </button>
            
            {/* User Avatar Placeholder */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-600 shadow-md"></div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col items-center w-full">
            
            {/* Center Content Logic */}
            <div className={`flex flex-col items-center w-full max-w-3xl px-4 transition-all duration-500 ease-in-out ${isHomeView ? 'justify-center h-full' : 'mt-20 mb-32'}`}>
                
                {/* Logo Area */}
                <div className={`flex flex-col items-center transition-all duration-500 ${isHomeView ? 'mb-8 scale-100' : 'mb-6 scale-75 origin-top'}`}>
                    <Logo size={isHomeView ? 'large' : 'small'} />
                </div>

                {/* Messages List (Only visible if not home view) */}
                {!isHomeView && (
                    <div className="w-full space-y-6 mb-8">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-3 shadow-sm ${
                                    msg.role === 'user' 
                                        ? 'bg-surface text-gray-800 dark:text-gray-200 rounded-br-none' 
                                        : 'bg-transparent text-gray-800 dark:text-gray-100'
                                }`}>
                                    {/* Minimalist output */}
                                    {msg.role === 'model' && (
                                       <div className="flex items-start gap-3">
                                          <div className="mt-1 min-w-[24px]">
                                             <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-500 to-pink-500 flex items-center justify-center text-[10px] text-white font-bold">
                                                SE
                                             </div>
                                          </div>
                                          <div className="prose dark:prose-invert max-w-none leading-relaxed whitespace-pre-wrap text-sm md:text-base">
                                              {msg.text}
                                          </div>
                                       </div>
                                    )}
                                    {msg.role === 'user' && (
                                        <div className="text-sm md:text-base">{msg.text}</div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                             <div className="flex w-full justify-start">
                                <div className="flex items-center gap-3">
                                   <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-500 to-pink-500 animate-pulse"></div>
                                   <div className="flex space-x-1">
                                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300"></div>
                                   </div>
                                </div>
                             </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                )}

                {/* Search Input Area - Sticky if Home, Fixed bottom if chat */}
                <div className={`${isHomeView ? 'w-full' : 'fixed bottom-6 w-full max-w-3xl px-4 z-30'}`}>
                    <form 
                        onSubmit={handleSearch}
                        className={`
                            relative group flex items-center w-full transition-all duration-300
                            ${isHomeView ? 'h-14 shadow-lg hover:shadow-xl' : 'h-12 shadow-xl'}
                            bg-white dark:bg-[#1e1e1e] border border-transparent dark:border-gray-700
                            rounded-full overflow-hidden
                        `}
                    >
                        <div className="pl-4 text-gray-400">
                            <SearchIcon className="w-5 h-5" />
                        </div>
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={isHomeView ? "Search with SeaEve..." : "Ask follow up..."}
                            className="w-full h-full px-4 bg-transparent outline-none text-gray-700 dark:text-gray-100 placeholder-gray-400"
                        />
                        <button 
                            type="submit"
                            disabled={!input.trim() || isLoading}
                            className={`
                                mr-2 p-2 rounded-full transition-all duration-200
                                ${input.trim() ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400' : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'}
                            `}
                        >
                            <SendIcon className="w-5 h-5" />
                        </button>
                    </form>
                    
                    {/* Footer text on Home View */}
                    {isHomeView && (
                        <div className="mt-8 flex gap-4 text-sm text-gray-500 justify-center">
                            <button className="px-4 py-2 bg-surface rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition">Google Search</button>
                            <button className="px-4 py-2 bg-surface rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition">I'm Feeling Lucky</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;