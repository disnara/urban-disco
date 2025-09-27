import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from './config/wagmi.config';
import "./App.css";

// Enhanced Components
import AuthProvider from "./components/AuthProvider";
import EnhancedCreateTOS from "./components/EnhancedCreateTOS";
import EnhancedSignTOS from "./components/EnhancedSignTOS";
import EnhancedDashboard from "./components/EnhancedDashboard";

// Pages
import LandingPage from "./pages/LandingPage";
import ViewTOS from "./pages/ViewTOS";

// Components
import Navigation from "./components/Navigation";
import { Toaster } from "./components/ui/sonner";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function AppContent() {
  const [darkMode, setDarkMode] = useState(false);
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  useEffect(() => {
    // Check for saved theme preference or default to light mode
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setDarkMode(savedTheme === 'dark');
    }
  }, []);

  useEffect(() => {
    // Apply theme to document
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      {!isLandingPage && (
        <Navigation darkMode={darkMode} setDarkMode={setDarkMode} />
      )}
      
      <main className={`main-content ${isLandingPage ? 'landing' : ''}`}>
        <Routes>
          <Route path="/" element={<LandingPage darkMode={darkMode} setDarkMode={setDarkMode} />} />
          <Route path="/create" element={<EnhancedCreateTOS />} />
          <Route path="/sign/:id" element={<EnhancedSignTOS />} />
          <Route path="/dashboard" element={<EnhancedDashboard />} />
          <Route path="/tos/:id" element={<ViewTOS />} />
        </Routes>
      </main>
      
      <Toaster />
    </div>
  );
}

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Router>
            <AppContent />
          </Router>
        </AuthProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;