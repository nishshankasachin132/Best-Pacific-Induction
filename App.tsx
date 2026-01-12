
import React, { useState, useEffect } from 'react';
import { User, UserRole, InductionModule, AuthState } from './types';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import ModuleViewer from './pages/ModuleViewer';
import Navbar from './components/Navbar';

const DEFAULT_MODULES: InductionModule[] = [
  {
    id: '1',
    title: 'Welcome to Best Pacific',
    description: 'A brief history and vision of our world-class textile manufacturing.',
    content: 'Best Pacific is a leading manufacturer of synthetic materials in the global lingerie, swimwear, and sportswear industries. Founded with a vision to innovate, our Lanka division represents the pinnacle of sustainable textile engineering. We are committed to excellence, innovation, and social responsibility.',
    category: 'History',
    estimatedTime: '10 mins',
    imageUrl: 'https://images.unsplash.com/photo-1558444479-c84825927c3e?auto=format&fit=crop&q=80&w=800',
    attachments: [
      { id: 'a1', name: 'Company Profile.pdf', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', type: 'pdf' }
    ]
  },
  {
    id: '2',
    title: 'Workplace Safety & Health',
    description: 'Critical safety protocols for our manufacturing floors.',
    content: 'Safety is our #1 priority. Always wear proper PPE, follow machine guard protocols, and report any hazards immediately. Our ISO 45001 certification reflects our commitment to a zero-harm environment. In this factory, we look out for one another.',
    category: 'Safety',
    estimatedTime: '20 mins',
    imageUrl: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&q=80&w=800',
    attachments: []
  },
  {
    id: '3',
    title: 'HR Policies & Ethics',
    description: 'Understanding your rights, responsibilities, and our code of conduct.',
    content: 'At Best Pacific Lanka, we uphold the highest ethical standards. This module covers working hours, leave policies, anti-harassment, and our commitment to fair labor practices. We believe in a diverse and inclusive workplace.',
    category: 'HR',
    estimatedTime: '15 mins',
    imageUrl: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&q=80&w=800',
    attachments: []
  }
];

const DEFAULT_USERS: User[] = [
  { 
    id: '1', 
    username: 'admin@bestpacific.com', 
    fullName: 'System Administrator', 
    role: UserRole.ADMIN, 
    department: 'IT/HR',
    password: 'password123',
    completedModuleIds: []
  },
  { 
    id: '2', 
    username: 'chaminda@bestpacific.com', 
    fullName: 'Chaminda Silva', 
    role: UserRole.EMPLOYEE, 
    department: 'Production',
    password: 'password123',
    completedModuleIds: []
  }
];

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>(() => {
    try {
      const saved = localStorage.getItem('bp_auth');
      return saved ? JSON.parse(saved) : { user: null, isAuthenticated: false };
    } catch (e) {
      console.error("Auth load error", e);
      return { user: null, isAuthenticated: false };
    }
  });

  const [modules, setModules] = useState<InductionModule[]>(() => {
    try {
      const saved = localStorage.getItem('bp_modules');
      return saved ? JSON.parse(saved) : DEFAULT_MODULES;
    } catch (e) {
      console.error("Modules load error", e);
      return DEFAULT_MODULES;
    }
  });

  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem('bp_users');
      return saved ? JSON.parse(saved) : DEFAULT_USERS;
    } catch (e) {
      console.error("Users load error", e);
      return DEFAULT_USERS;
    }
  });

  const [currentView, setCurrentView] = useState<'DASHBOARD' | 'ADMIN' | 'MODULE'>('DASHBOARD');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('bp_auth', JSON.stringify(auth));
      localStorage.setItem('bp_modules', JSON.stringify(modules));
      localStorage.setItem('bp_users', JSON.stringify(users));
    } catch (e) {
      console.error("Local storage sync failed", e);
    }
  }, [auth, modules, users]);

  const handleLogin = (user: User) => {
    setAuth({ user, isAuthenticated: true });
    setCurrentView(user.role === UserRole.ADMIN ? 'ADMIN' : 'DASHBOARD');
  };

  const handleLogout = () => {
    setAuth({ user: null, isAuthenticated: false });
    setCurrentView('DASHBOARD');
  };

  const openModule = (id: string) => {
    setSelectedModuleId(id);
    setCurrentView('MODULE');
  };

  const updateModule = (updatedModule: InductionModule) => {
    setModules(prev => prev.map(m => m.id === updatedModule.id ? updatedModule : m));
  };

  const deleteModule = (id: string) => {
    setModules(prev => prev.filter(m => m.id !== id));
  };

  const addModule = (module: InductionModule) => {
    setModules(prev => [...prev, module]);
  };

  const markModuleComplete = (moduleId: string) => {
    if (!auth.user) return;
    const updatedUser = {
      ...auth.user,
      completedModuleIds: Array.from(new Set([...auth.user.completedModuleIds, moduleId]))
    };
    setAuth({ ...auth, user: updatedUser });
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const addUser = (user: User) => {
    setUsers(prev => [...prev, user]);
  };

  if (!auth.isAuthenticated) {
    return <Login onLogin={handleLogin} users={users} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0a1b33] selection:bg-blue-900 selection:text-white">
      <Navbar 
        user={auth.user} 
        onLogout={handleLogout} 
        onNavigate={(view) => setCurrentView(view)}
        currentView={currentView}
      />
      
      <main className="flex-grow container mx-auto px-6 py-10">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000">
          {currentView === 'DASHBOARD' && auth.user && (
            <Dashboard 
              modules={modules} 
              onOpenModule={openModule} 
              completedIds={auth.user.completedModuleIds || []}
              user={auth.user}
            />
          )}
          
          {currentView === 'ADMIN' && auth.user?.role === UserRole.ADMIN && (
            <AdminDashboard 
              modules={modules} 
              users={users}
              onDeleteModule={deleteModule}
              onAddModule={addModule}
              onUpdateModule={updateModule}
              onDeleteUser={deleteUser}
              onAddUser={addUser}
            />
          )}
          
          {currentView === 'MODULE' && selectedModuleId && (
            <ModuleViewer 
              module={modules.find(m => m.id === selectedModuleId)!} 
              onBack={() => setCurrentView(auth.user?.role === UserRole.ADMIN ? 'ADMIN' : 'DASHBOARD')}
              onComplete={() => markModuleComplete(selectedModuleId)}
              isCompleted={auth.user?.completedModuleIds.includes(selectedModuleId) || false}
            />
          )}
        </div>
      </main>

      <footer className="bg-slate-900/50 backdrop-blur-md border-t border-white/5 py-16 text-center print:hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col items-center space-y-6">
             <div className="flex flex-col leading-tight opacity-90 group cursor-default">
                <span className="text-[10px] font-black text-blue-400 italic uppercase tracking-[0.4em] transition-all">Sri Lanka</span>
                <span className="text-3xl font-black text-white tracking-tighter uppercase transition-all group-hover:text-blue-400">Best Pacific</span>
              </div>
            <p className="text-slate-400 text-xs font-black tracking-[0.3em] uppercase">Built on Innovation & Technology</p>
            <div className="h-px w-20 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
            <p className="text-slate-500 text-[9px] tracking-widest font-bold uppercase">&copy; {new Date().getFullYear()} Best Pacific Textiles Lanka Private Limited. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
