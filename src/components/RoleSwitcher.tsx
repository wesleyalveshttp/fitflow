/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserRole } from '../types';
import { Sparkles, Shield, User, GraduationCap, Globe, Apple, ShoppingBag, Flame, Layers, Sun, Moon } from 'lucide-react';

interface RoleSwitcherProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  themeMode: 'light' | 'dark';
  onThemeToggle: () => void;
}

export default function RoleSwitcher({ currentRole, onRoleChange, themeMode, onThemeToggle }: RoleSwitcherProps) {
  const roles = [
    { id: 'VISITANTE' as UserRole, label: 'Landing Page', icon: Globe, color: 'text-gray-500 hover:text-gray-900' },
    { id: 'ADMIN_GERAL' as UserRole, label: 'Admin Geral', icon: Layers, color: 'text-purple-600 hover:text-purple-700' },
    { id: 'ACADEMIA' as UserRole, label: 'Academia Hub', icon: Shield, color: 'text-cyan-600 hover:text-cyan-700' },
    { id: 'PROFESSOR' as UserRole, label: 'Professor', icon: GraduationCap, color: 'text-emerald-600 hover:text-emerald-700' },
    { id: 'PERSONAL_TRAINER' as UserRole, label: 'Personal Trainer', icon: Flame, color: 'text-orange-600 hover:text-orange-700' },
    { id: 'ALUNO' as UserRole, label: 'Aluno App', icon: User, color: 'text-blue-600 hover:text-blue-700' },
    { id: 'NUTRICIONISTA' as UserRole, label: 'Nutricionista', icon: Apple, color: 'text-pink-600 hover:text-pink-700' },
    { id: 'PARCEIRO' as UserRole, label: 'Parceiro Store', icon: ShoppingBag, color: 'text-yellow-600 hover:text-yellow-700' }
  ];

  return (
    <div 
      id="role-switcher-container" 
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 border backdrop-blur-xl rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.15)] flex items-center gap-2 max-w-full overflow-x-auto whitespace-nowrap transition-all duration-300 ${
        themeMode === 'light' 
          ? 'bg-white/85 border-gray-200/50 text-gray-800' 
          : 'bg-[#121215]/90 border-white/10 text-white'
      }`}
    >
      <div className={`flex items-center gap-1.5 pr-2.5 mr-2.5 border-r transition-colors duration-300 ${
        themeMode === 'light' ? 'border-gray-200' : 'border-white/10'
      }`}>
        <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
        <span className={`text-xs font-mono tracking-wider font-bold transition-colors duration-300 ${
          themeMode === 'light' ? 'text-gray-800' : 'text-amber-400'
        }`}>
          FITFLOW SUITE
        </span>
      </div>
      <div className="flex items-center gap-1">
        {roles.map((role) => {
          const Icon = role.icon;
          const isActive = currentRole === role.id;
          return (
            <button
              key={role.id}
              id={`switch-role-${role.id.toLowerCase()}`}
              onClick={() => onRoleChange(role.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10 scale-105'
                  : themeMode === 'light'
                    ? `text-gray-500 hover:bg-gray-100/50 ${role.color}`
                    : `text-gray-400 hover:bg-white/5 ${role.color}`
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{role.label}</span>
            </button>
          );
        })}

        <div className={`h-4 w-px mx-2 transition-colors duration-300 ${
          themeMode === 'light' ? 'bg-gray-200' : 'bg-white/10'
        }`} />
        
        <button
          onClick={onThemeToggle}
          className={`p-1.5 rounded-full transition-all duration-300 flex items-center justify-center cursor-pointer ${
            themeMode === 'light' 
              ? 'hover:bg-gray-100 text-gray-500 hover:text-gray-900' 
              : 'hover:bg-white/10 text-gray-400 hover:text-white'
          }`}
          title={themeMode === 'light' ? 'Ativar Modo Escuro' : 'Ativar Modo Claro'}
        >
          {themeMode === 'light' ? (
            <Moon className="w-4.5 h-4.5 text-gray-600" />
          ) : (
            <Sun className="w-4.5 h-4.5 text-amber-400" />
          )}
        </button>
      </div>
    </div>
  );
}
