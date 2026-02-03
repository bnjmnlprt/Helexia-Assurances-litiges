import React from 'react';
import { View } from '../types';
import { NAV_ITEMS } from '../constants';

interface LayoutProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, setCurrentView, children }) => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 h-20 flex items-center justify-between px-6 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-6">
            {/* Logo */}
            <img 
              src="https://www.helexia.green/wp-content/uploads/2023/12/helexia-logo-header.svg" 
              alt="Helexia" 
              className="h-8 w-auto" 
            />
            {/* Divider */}
            <div className="h-8 w-px bg-slate-300 mx-2"></div>
            {/* App Title */}
            <h1 className="text-[#003F5E] text-lg font-semibold tracking-tight">
                Outil de Gestion Sinistres
            </h1>
        </div>

        {/* Navigation Menu */}
        <nav className="hidden md:flex items-center gap-2">
            {NAV_ITEMS.map((item) => {
                const isActive = currentView === item.id;
                return (
                    <button
                        key={item.id}
                        onClick={() => setCurrentView(item.id as View)}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
                        ${isActive 
                            ? 'bg-[#00A099] text-white shadow-sm' 
                            : 'text-slate-500 hover:text-[#003F5E] hover:bg-slate-50'}`}
                    >
                        {item.label}
                    </button>
                )
            })}
        </nav>

        {/* User Profile (Simplified) */}
        <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs">
                JD
             </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 max-w-[1600px] mx-auto w-full">
        {children}
      </main>
    </div>
  );
};

export default Layout;