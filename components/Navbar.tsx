
import React from 'react';
import { User, UserRole } from '../types';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onNavigate: (view: 'DASHBOARD' | 'ADMIN') => void;
  currentView: string;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onNavigate, currentView }) => {
  return (
    <nav className="sticky top-0 z-[100] bg-[#0a1b33]/80 backdrop-blur-2xl border-b border-white/5 transition-all duration-500 py-2">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center space-x-2 group cursor-pointer" onClick={() => onNavigate('DASHBOARD')}>
          <div className="flex flex-col leading-none">
            <span className="text-[10px] font-black text-blue-400 italic uppercase tracking-[0.4em] mb-1">Sri Lanka</span>
            <span className="text-3xl font-black text-white tracking-tighter uppercase group-hover:text-blue-400 transition-colors">Best Pacific</span>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <div className="hidden lg:flex items-center bg-white/5 border border-white/5 p-1.5 rounded-[1.5rem] backdrop-blur-md">
            <button 
              onClick={() => onNavigate('DASHBOARD')}
              className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition-all duration-500 ${currentView === 'DASHBOARD' ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]' : 'text-slate-400 hover:text-white'}`}
            >
              Induction Hub
            </button>
            
            {user?.role === UserRole.ADMIN && (
              <button 
                onClick={() => onNavigate('ADMIN')}
                className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition-all duration-500 ${currentView === 'ADMIN' ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]' : 'text-slate-400 hover:text-white'}`}
              >
                Admin Control
              </button>
            )}
          </div>

          <div className="flex items-center pl-8 border-l border-white/10">
            <div className="text-right hidden md:block mr-6">
              <p className="text-sm font-black text-white leading-none mb-1 tracking-tight">{user?.fullName}</p>
              <p className="text-[9px] text-blue-400/60 uppercase tracking-[0.3em] font-black">
                {user?.role === UserRole.ADMIN ? 'System Override' : 'Employee ID'}
              </p>
            </div>
            <button 
              onClick={onLogout}
              className="bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/20 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition-all duration-500 hover:scale-105 active:scale-95 shadow-2xl"
            >
              Secure Log
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
