
import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  users: User[];
}

const Login: React.FC<LoginProps> = ({ onLogin, users }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = users.find(
      u => u.username.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (foundUser) {
      onLogin(foundUser);
    } else {
      setError('Identity mismatch detected. Access restricted.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1b33] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Glow Elements */}
      <div className="absolute top-0 right-0 w-[60rem] h-[60rem] bg-blue-600/10 rounded-full blur-[150px] -translate-y-1/2 translate-x-1/3"></div>
      <div className="absolute bottom-0 left-0 w-[50rem] h-[50rem] bg-indigo-900/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/3"></div>

      <div className="bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[4rem] shadow-2xl w-full max-w-xl overflow-hidden relative z-10 animate-in zoom-in-95 duration-1000">
        <div className="p-16 text-center border-b border-white/5 bg-white/5">
          <div className="flex flex-col leading-none mb-10">
            <span className="text-[11px] font-black text-blue-400 tracking-[0.5em] uppercase italic mb-3">Sri Lanka</span>
            <span className="text-6xl font-black text-white tracking-tighter uppercase leading-none">Best Pacific</span>
          </div>
          <div className="h-1.5 w-16 bg-blue-500 mx-auto rounded-full mb-6"></div>
          <h2 className="text-slate-500 font-black uppercase text-[10px] tracking-[0.4em]">Built on Innovation & Technology</h2>
        </div>
        
        <div className="p-16 space-y-10">
          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-3">
              <label className="block text-[10px] font-black text-blue-400/60 uppercase tracking-[0.3em] ml-4">Authorized Identity</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@bestpacific.com"
                className="w-full px-8 py-6 rounded-3xl border border-white/5 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-500 bg-white/5 text-white font-bold placeholder:text-white/10"
                required
              />
            </div>

            <div className="space-y-3">
              <label className="block text-[10px] font-black text-blue-400/60 uppercase tracking-[0.3em] ml-4">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-8 py-6 rounded-3xl border border-white/5 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-500 bg-white/5 text-white font-bold placeholder:text-white/10"
                required
              />
            </div>
            
            {error && (
              <div className="bg-red-500/10 text-red-400 text-[10px] font-black uppercase tracking-[0.3em] p-6 rounded-3xl border border-red-500/20 text-center animate-in shake duration-500">
                {error}
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-6 rounded-3xl transition-all shadow-[0_20px_40px_rgba(37,99,235,0.3)] hover:scale-[1.02] active:scale-95 text-[11px] uppercase tracking-[0.4em]"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
