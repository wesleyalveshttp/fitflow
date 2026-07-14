/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Sparkles } from 'lucide-react';

export interface TabConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  element: React.ReactNode;
}

interface AdaptiveLayoutProps {
  tabs: TabConfig[];
  activeTab: string;
  onTabChange: (id: string) => void;
  title: string;
  subtitle: string;
  themeColor: 'blue' | 'emerald' | 'purple' | 'orange' | 'pink' | 'yellow' | 'cyan';
  userProfile?: {
    name: string;
    role: string;
    avatar?: string;
  };
  onLogout?: () => void;
  brandText: string;
  brandIcon?: React.ComponentType<{ className?: string }>;
}

export default function AdaptiveLayout({
  tabs,
  activeTab,
  onTabChange,
  title,
  subtitle,
  themeColor,
  userProfile,
  onLogout,
  brandText,
  brandIcon: BrandIcon,
}: AdaptiveLayoutProps) {
  const currentTabConfig = tabs.find((t) => t.id === activeTab) || tabs[0];

  // Theme-specific color classes
  const colorMap = {
    blue: {
      text: 'text-blue-400',
      bg: 'bg-blue-500',
      border: 'border-blue-500/20',
      glow: 'shadow-blue-500/20',
      bgHover: 'hover:bg-blue-500/10',
      badge: 'bg-blue-500/10 text-blue-400 border-blue-500/25',
    },
    emerald: {
      text: 'text-emerald-400',
      bg: 'bg-emerald-500',
      border: 'border-emerald-500/20',
      glow: 'shadow-emerald-500/20',
      bgHover: 'hover:bg-emerald-500/10',
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    },
    purple: {
      text: 'text-purple-400',
      bg: 'bg-purple-500',
      border: 'border-purple-500/20',
      glow: 'shadow-purple-500/20',
      bgHover: 'hover:bg-purple-500/10',
      badge: 'bg-purple-500/10 text-purple-400 border-purple-500/25',
    },
    orange: {
      text: 'text-orange-400',
      bg: 'bg-orange-500',
      border: 'border-orange-500/20',
      glow: 'shadow-orange-500/20',
      bgHover: 'hover:bg-orange-500/10',
      badge: 'bg-orange-500/10 text-orange-400 border-orange-500/25',
    },
    pink: {
      text: 'text-pink-400',
      bg: 'bg-pink-500',
      border: 'border-pink-500/20',
      glow: 'shadow-pink-500/20',
      bgHover: 'hover:bg-pink-500/10',
      badge: 'bg-pink-500/10 text-pink-400 border-pink-500/25',
    },
    yellow: {
      text: 'text-yellow-400',
      bg: 'bg-yellow-500',
      border: 'border-yellow-500/20',
      glow: 'shadow-yellow-500/20',
      bgHover: 'hover:bg-yellow-500/10',
      badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/25',
    },
    cyan: {
      text: 'text-cyan-400',
      bg: 'bg-cyan-500',
      border: 'border-cyan-500/20',
      glow: 'shadow-cyan-500/20',
      bgHover: 'hover:bg-cyan-500/10',
      badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/25',
    },
  };

  const theme = colorMap[themeColor] || colorMap.blue;

  return (
    <div className="flex flex-col sm:flex-row h-full min-h-screen bg-[#070708] text-white overflow-hidden relative font-sans">
      
      {/* Background glow reflections */}
      <div className={`absolute top-0 right-0 w-[350px] h-[350px] rounded-full blur-[120px] pointer-events-none opacity-[0.06] ${theme.bg}`} />
      <div className={`absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full blur-[100px] pointer-events-none opacity-[0.04] ${theme.bg}`} />

      {/* 1. SIDEBAR (Desktop: min-width: 1024px / md) */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0a0a0c] border-r border-white/5 p-5 justify-between shrink-0 h-screen sticky top-0">
        <div className="space-y-6">
          {/* Logo / Brand Header */}
          <div className="flex items-center gap-2.5 px-2">
            {BrandIcon && (
              <div className={`p-1.5 rounded-lg bg-white/5 border border-white/10 ${theme.text}`}>
                <BrandIcon className="w-5 h-5" />
              </div>
            )}
            <div>
              <span className={`text-[10px] font-mono tracking-widest uppercase font-bold ${theme.text}`}>
                {brandText}
              </span>
              <h1 className="text-sm font-extrabold tracking-tight text-white leading-none">FitFlow Hub</h1>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all duration-300 relative ${
                    isActive
                      ? 'text-white font-bold'
                      : 'text-gray-400 hover:text-white hover:bg-white/[0.03]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-bg-desktop"
                      className={`absolute inset-0 rounded-xl bg-gradient-to-r from-white/[0.06] to-white/[0.02] border border-white/10`}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <div className={`p-1 rounded-lg ${isActive ? theme.text : 'text-gray-400'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card at bottom of Sidebar */}
        {userProfile && (
          <div className="pt-4 border-t border-white/[0.05] flex items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-2.5">
              {userProfile.avatar ? (
                <img
                  src={userProfile.avatar}
                  alt={userProfile.name}
                  className="w-8 h-8 rounded-full border border-white/15"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold">
                  {userProfile.name.charAt(0)}
                </div>
              )}
              <div className="max-w-[120px] truncate">
                <span className="text-xs font-bold block text-white truncate">{userProfile.name}</span>
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block truncate">
                  {userProfile.role}
                </span>
              </div>
            </div>

            {onLogout && (
              <button
                onClick={onLogout}
                className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-red-400 transition-colors"
                title="Sair"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </aside>

      {/* 2. NAVIGATION RAIL (Tablet: width between 640px and 1024px) */}
      <aside className="hidden sm:flex lg:hidden flex-col w-20 bg-[#0a0a0c] border-r border-white/5 py-6 items-center justify-between shrink-0 h-screen sticky top-0 z-20">
        <div className="flex flex-col items-center gap-8 w-full">
          {BrandIcon && (
            <div className={`p-2 rounded-xl bg-white/5 border border-white/10 ${theme.text}`}>
              <BrandIcon className="w-5 h-5" />
            </div>
          )}

          <nav className="flex flex-col gap-2 w-full px-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`p-3 rounded-xl flex flex-col items-center justify-center transition-all duration-300 relative ${
                    isActive ? 'text-white' : 'text-gray-500 hover:text-white'
                  }`}
                  title={tab.label}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-bg-tablet"
                      className="absolute inset-0 rounded-xl bg-white/[0.04] border border-white/10"
                    />
                  )}
                  <Icon className={`w-5 h-5 ${isActive ? theme.text : 'text-gray-400'}`} />
                  <span className="text-[8px] font-medium tracking-wide mt-1.5 max-w-full text-center truncate px-0.5">
                    {tab.label.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {onLogout && (
          <button
            onClick={onLogout}
            className="p-2.5 hover:bg-white/5 rounded-xl text-gray-500 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </aside>

      {/* 3. MAIN CONTENT SHELL */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto relative pb-24 sm:pb-6">
        
        {/* Glassmorphic Top Bar Header */}
        <header className="sticky top-0 z-30 bg-[#070708]/80 backdrop-blur-xl border-b border-white/[0.03] px-5 py-4">
          <div className="flex items-center justify-between max-w-7xl mx-auto w-full">
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className={`text-[9px] font-mono tracking-widest uppercase font-bold ${theme.text}`}>
                  {brandText}
                </span>
                <span className="text-gray-600 font-mono text-[9px]">•</span>
                <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">
                  {currentTabConfig.label}
                </span>
              </div>
              <h2 className="text-lg font-bold tracking-tight text-white">{title}</h2>
              <p className="text-[11px] text-gray-400 hidden sm:block font-sans">{subtitle}</p>
            </div>

            {/* User display or extra controls */}
            {userProfile && (
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono font-bold bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-gray-300">
                  {userProfile.name}
                </span>
                
                {/* Mobile Logout trigger */}
                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="p-1.5 bg-white/5 hover:bg-red-500/10 hover:text-red-400 border border-white/5 rounded-lg text-gray-400 transition-colors sm:hidden"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </header>

        {/* View Content Viewport */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-5 sm:px-6 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="h-full"
            >
              {currentTabConfig.element}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* 4. BOTTOM NAVIGATION BAR (Mobile: max-width: 640px) */}
      <nav className="sm:hidden fixed bottom-0 left-0 w-full bg-[#0a0a0c]/90 border-t border-white/5 backdrop-blur-2xl px-3 py-2 flex justify-around items-center z-40 shadow-[0_-10px_35px_-10px_rgba(0,0,0,0.9)] pb-safe-bottom">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex flex-col items-center justify-center py-1 px-3.5 rounded-xl relative transition-all active:scale-95 select-none"
            >
              {isActive && (
                <motion.div
                  layoutId="active-indicator-mobile"
                  className={`absolute -top-1 w-8 h-1 rounded-full ${theme.bg}`}
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                />
              )}
              <Icon className={`w-5.5 h-5.5 transition-colors ${isActive ? theme.text : 'text-gray-500'}`} />
              <span className={`text-[9px] mt-1 font-medium transition-colors ${isActive ? 'text-white font-semibold' : 'text-gray-500'}`}>
                {tab.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
