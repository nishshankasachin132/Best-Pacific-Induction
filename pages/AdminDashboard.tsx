
import React, { useState, useRef, useEffect } from 'react';
import { InductionModule, User, UserRole, Attachment } from '../types';

interface AdminDashboardProps {
  modules: InductionModule[];
  users: User[];
  onDeleteModule: (id: string) => void;
  onAddModule: (module: InductionModule) => void;
  onUpdateModule: (module: InductionModule) => void;
  onDeleteUser: (id: string) => void;
  onAddUser: (user: User) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  modules, users, onDeleteModule, onAddModule, onUpdateModule, onDeleteUser, onAddUser 
}) => {
  const [activeTab, setActiveTab] = useState<'CONTENT' | 'USERS'>('CONTENT');
  const [editingModule, setEditingModule] = useState<InductionModule | null>(null);
  const [isAddingModule, setIsAddingModule] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  
  // Preview State
  const [previewItem, setPreviewItem] = useState<Attachment | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [moduleForm, setModuleForm] = useState<Partial<InductionModule>>({
    title: '', description: '', content: '', category: 'HR', estimatedTime: '15 mins', imageUrl: '', attachments: []
  });

  const [newUser, setNewUser] = useState<Partial<User>>({
    username: '', fullName: '', role: UserRole.EMPLOYEE, department: '', password: ''
  });

  // Handle Preview Blob Creation
  useEffect(() => {
    if (previewItem && previewItem.url.startsWith('data:')) {
      const parts = previewItem.url.split(',');
      const mime = parts[0].match(/:(.*?);/)?.[1] || '';
      const b64 = parts[1];
      const binary = atob(b64);
      const array = [];
      for (let i = 0; i < binary.length; i++) {
        array.push(binary.charCodeAt(i));
      }
      const blob = new Blob([new Uint8Array(array)], { type: mime });
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (previewItem) {
      setPreviewUrl(previewItem.url);
    }
  }, [previewItem]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'cover' | 'attachment') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      alert("Warning: This file is large (>3MB). It may exceed local storage limits.");
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (target === 'cover') {
        setModuleForm(prev => ({ ...prev, imageUrl: base64String }));
      } else {
        const type = file.type.includes('pdf') ? 'pdf' : 'image';
        const newAtt: Attachment = { 
          id: Date.now().toString(), 
          name: file.name, 
          url: base64String, 
          type: type as any 
        };
        setModuleForm(prev => ({ ...prev, attachments: [...(prev.attachments || []), newAtt] }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveModule = (e: React.FormEvent) => {
    e.preventDefault();
    const finalModule: InductionModule = {
      id: editingModule ? editingModule.id : Date.now().toString(),
      title: moduleForm.title || 'Untitled Step',
      description: moduleForm.description || '',
      content: moduleForm.content || '',
      category: (moduleForm.category as any) || 'HR',
      estimatedTime: moduleForm.estimatedTime || '15 mins',
      imageUrl: moduleForm.imageUrl || 'https://picsum.photos/800/400',
      attachments: moduleForm.attachments || []
    };

    try {
      if (editingModule) {
        onUpdateModule(finalModule);
      } else {
        onAddModule(finalModule);
      }
      resetModuleForm();
    } catch (err) {
      alert("Error saving. Try removing large images or attachments.");
    }
  };

  const resetModuleForm = () => {
    setIsAddingModule(false);
    setEditingModule(null);
    setModuleForm({ title: '', description: '', content: '', category: 'HR', estimatedTime: '15 mins', imageUrl: '', attachments: [] });
  };

  const startEdit = (m: InductionModule) => {
    setEditingModule(m);
    setModuleForm({ ...m });
    setIsAddingModule(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const removeAttachment = (id: string) => {
    setModuleForm(prev => ({ ...prev, attachments: prev.attachments?.filter(a => a.id !== id) }));
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUser.username && newUser.fullName && newUser.password) {
      onAddUser({
        id: Date.now().toString(),
        username: newUser.username!,
        fullName: newUser.fullName!,
        role: newUser.role!,
        department: newUser.department || 'N/A',
        password: newUser.password!,
        completedModuleIds: []
      });
      setShowAddUser(false);
      setNewUser({ username: '', fullName: '', role: UserRole.EMPLOYEE, department: '', password: '' });
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">Control <span className="text-blue-600">Center</span></h1>
          <p className="text-gray-500 mt-1 font-medium">Manage induction modules and users.</p>
        </div>
        <div className="flex space-x-1 p-1 bg-gray-200 rounded-2xl">
          <button onClick={() => setActiveTab('CONTENT')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'CONTENT' ? 'bg-white shadow text-blue-600' : 'text-gray-500'}`}>Modules</button>
          <button onClick={() => setActiveTab('USERS')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'USERS' ? 'bg-white shadow text-blue-600' : 'text-gray-500'}`}>Users</button>
        </div>
      </header>

      {activeTab === 'CONTENT' ? (
        <section className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-black text-gray-800 tracking-tight uppercase">Modules Library</h2>
            {!isAddingModule && (
              <button onClick={() => setIsAddingModule(true)} className="bg-blue-600 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-100 transition flex items-center">
                + Add Module
              </button>
            )}
          </div>

          {isAddingModule && (
            <form onSubmit={handleSaveModule} className="bg-white p-6 md:p-10 rounded-[2.5rem] border-2 border-blue-100 shadow-2xl space-y-8 animate-fadeIn">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">{editingModule ? 'Edit Module' : 'New Induction Step'}</h3>
                <button type="button" onClick={resetModuleForm} className="text-gray-400 hover:text-red-500 transition"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400">Module Title</label>
                  <input className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl outline-none focus:border-blue-500 font-bold" value={moduleForm.title} onChange={e => setModuleForm(prev => ({...prev, title: e.target.value}))} required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400">Category</label>
                  <select className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl outline-none focus:border-blue-500 font-bold bg-white" value={moduleForm.category} onChange={e => setModuleForm(prev => ({...prev, category: e.target.value as any}))}>
                    <option value="History">History</option>
                    <option value="Safety">Safety</option>
                    <option value="HR">HR</option>
                    <option value="Operations">Operations</option>
                    <option value="Culture">Culture</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400">Cover Image</label>
                  <div className="flex items-center space-x-3">
                    <input type="file" accept="image/*" className="hidden" id="cover-upload" onChange={(e) => handleFileUpload(e, 'cover')} />
                    <label htmlFor="cover-upload" className="flex-grow px-6 py-4 border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all text-xs font-bold text-gray-400 text-center">
                      {moduleForm.imageUrl ? 'Photo Attached ✓' : 'Click to Upload Image'}
                    </label>
                    {moduleForm.imageUrl && <img src={moduleForm.imageUrl} className="w-16 h-16 rounded-xl object-cover border" alt="preview" />}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400">Estimated Time</label>
                  <input className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl outline-none focus:border-blue-500 font-bold" value={moduleForm.estimatedTime} onChange={e => setModuleForm(prev => ({...prev, estimatedTime: e.target.value}))} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-400">Brief Description</label>
                <textarea className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl outline-none focus:border-blue-500 h-24" value={moduleForm.description} onChange={e => setModuleForm(prev => ({...prev, description: e.target.value}))} />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-400">Main Content</label>
                <textarea className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl outline-none focus:border-blue-500 h-64 font-serif text-lg leading-relaxed" value={moduleForm.content} onChange={e => setModuleForm(prev => ({...prev, content: e.target.value}))} required />
              </div>

              <div className="space-y-4">
                 <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase text-gray-400">Attachments (PDF/Images)</label>
                    <input type="file" className="hidden" id="att-upload" onChange={(e) => handleFileUpload(e, 'attachment')} />
                    <label htmlFor="att-upload" className="text-[10px] font-black text-blue-600 uppercase tracking-widest cursor-pointer hover:underline">+ Upload Document</label>
                 </div>
                 <div className="flex flex-wrap gap-3">
                    {moduleForm.attachments?.map(a => (
                      <div key={a.id} className="bg-gray-50 border-2 border-gray-100 px-4 py-2 rounded-xl flex items-center space-x-3 group shadow-sm animate-fadeIn">
                        <span className="text-xs font-bold text-gray-600 max-w-[150px] truncate">{a.name}</span>
                        <div className="flex items-center space-x-1">
                          <button type="button" onClick={() => setPreviewItem(a)} className="p-1.5 text-blue-500 hover:bg-blue-100 rounded-lg transition" title="Preview">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                          </button>
                          <button type="button" onClick={() => removeAttachment(a.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition" title="Remove">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </div>
                      </div>
                    ))}
                    {(!moduleForm.attachments || moduleForm.attachments.length === 0) && <p className="text-xs text-gray-300 italic">No files attached.</p>}
                 </div>
              </div>

              <div className="flex justify-end space-x-4 pt-4 border-t">
                <button type="button" onClick={resetModuleForm} className="px-8 py-4 text-xs font-black uppercase text-gray-400 hover:text-gray-600 transition">Discard</button>
                <button type="submit" className="bg-blue-600 text-white px-12 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all hover:scale-105 active:scale-95">Save Module</button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4">
            {modules.map(m => (
              <div key={m.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 flex items-center justify-between hover:shadow-md transition">
                <div className="flex items-center space-x-6">
                  <img src={m.imageUrl || 'https://picsum.photos/200'} className="w-16 h-16 rounded-2xl object-cover border" alt="" />
                  <div>
                    <div className="flex items-center space-x-2">
                       <h3 className="text-lg font-black text-gray-800">{m.title}</h3>
                       <span className="text-[10px] font-black text-blue-500 uppercase bg-blue-50 px-2 py-0.5 rounded-full">{m.category}</span>
                    </div>
                    <p className="text-xs text-gray-400">{m.description}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => startEdit(m)} className="p-3 bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                  <button onClick={() => {if(confirm('Delete?')) onDeleteModule(m.id)}} className="p-3 bg-gray-50 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-black text-gray-800 tracking-tight uppercase">User Management</h2>
            <button onClick={() => setShowAddUser(true)} className="bg-blue-600 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition shadow-lg">+ Add User</button>
          </div>
          {showAddUser && (
            <form onSubmit={handleAddUser} className="bg-white p-10 rounded-[2.5rem] border-2 border-blue-100 shadow-2xl space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input placeholder="Email" className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl font-bold" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} required />
                <input placeholder="Full Name" className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl font-bold" value={newUser.fullName} onChange={e => setNewUser({...newUser, fullName: e.target.value})} required />
                <input type="password" placeholder="Password" className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl font-bold" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required />
                <input placeholder="Department" className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl font-bold" value={newUser.department} onChange={e => setNewUser({...newUser, department: e.target.value})} />
              </div>
              <div className="flex justify-end space-x-4"><button type="button" onClick={() => setShowAddUser(false)} className="px-8 py-4 font-black text-xs uppercase text-gray-400">Cancel</button><button type="submit" className="bg-blue-600 text-white px-12 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl">Confirm User</button></div>
            </form>
          )}
          <div className="bg-white rounded-[2rem] border overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr><th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase">User Identity</th><th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase">Dept</th><th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase">Role</th><th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase text-right">Action</th></tr>
              </thead>
              <tbody className="divide-y">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 transition">
                    <td className="px-8 py-5"><p className="font-bold text-gray-800">{u.fullName}</p><p className="text-[10px] text-gray-400">{u.username}</p></td>
                    <td className="px-8 py-5 text-sm font-bold text-gray-500">{u.department}</td>
                    <td className="px-8 py-5"><span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase ${u.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>{u.role}</span></td>
                    <td className="px-8 py-5 text-right">{u.username !== 'admin@bestpacific.com' && <button onClick={() => onDeleteUser(u.id)} className="p-2 text-gray-300 hover:text-red-500 transition"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Admin Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-12 bg-gray-900/95 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full h-full max-w-5xl rounded-[2.5rem] overflow-hidden flex flex-col relative shadow-2xl">
            <div className="p-6 flex items-center justify-between border-b bg-gray-50">
              <h3 className="font-black text-gray-800 uppercase text-xs tracking-widest">Preview: {previewItem.name}</h3>
              <button onClick={() => setPreviewItem(null)} className="bg-white hover:bg-red-50 text-gray-400 hover:text-red-500 p-2 rounded-xl border transition"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <div className="flex-grow bg-gray-200">
              {previewUrl && (
                previewItem.type === 'pdf' ? (
                  <iframe src={previewUrl} className="w-full h-full border-none" title="admin-preview" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-4"><img src={previewUrl} className="max-w-full max-h-full object-contain rounded-xl shadow-lg" alt="preview" /></div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
