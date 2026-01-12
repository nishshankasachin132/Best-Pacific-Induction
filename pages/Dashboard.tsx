
import React, { useState } from 'react';
import { InductionModule, User } from '../types';

interface DashboardProps {
  modules: InductionModule[];
  onOpenModule: (id: string) => void;
  completedIds: string[];
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ modules, onOpenModule, completedIds, user }) => {
  const [showCertificate, setShowCertificate] = useState(false);
  const progressPercent = modules.length > 0 ? Math.round((completedIds.length / modules.length) * 100) : 0;
  const isAllComplete = progressPercent === 100 && modules.length > 0;

  const handlePrint = () => {
    // Standard browser print triggers the PDF download/save dialog
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-20">
      {/* 
          CRITICAL PRINT CSS:
          We use visibility: hidden on everything and then selectively make the certificate visible.
          This is the most robust way to print a specific element across all browsers.
      */}
      <style>{`
        @media print {
          /* Hide everything on the page */
          body * {
            visibility: hidden;
            background: none !important;
          }
          
          /* Show only the certificate container and its contents */
          #certificate, #certificate * {
            visibility: visible !important;
          }

          /* Position the certificate perfectly on the print page */
          #certificate {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 40px !important;
            border: 20pt double #0f172a !important;
            box-shadow: none !important;
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Remove unwanted margins/paddings from body/html */
          html, body {
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          /* Hide UI elements specifically */
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Certificate Modal */}
      {showCertificate && (
        <div 
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0a1b33]/95 backdrop-blur-3xl animate-in fade-in duration-500 overflow-y-auto certificate-modal-overlay no-print"
          onClick={() => setShowCertificate(false)}
        >
          <div 
            className="relative w-full max-w-5xl my-8 cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowCertificate(false)}
              className="absolute -top-14 right-0 text-white hover:text-red-400 transition-all font-black uppercase tracking-[0.3em] text-[10px] flex items-center bg-white/10 px-6 py-2.5 rounded-full backdrop-blur-md border border-white/20"
            >
              Close Viewer ✕
            </button>
            
            <div className="bg-white p-12 md:p-24 rounded-sm shadow-2xl border-[20px] md:border-[30px] border-double border-slate-900 relative overflow-hidden" id="certificate">
              <div className="absolute inset-0 pointer-events-none opacity-[0.02] grayscale">
                <img src="https://images.unsplash.com/photo-1558444479-c84825927c3e?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover" alt="" />
              </div>

              <div className="relative z-10 text-center space-y-12">
                <div className="flex flex-col items-center">
                  <div className="flex flex-col leading-tight mb-4">
                    <span className="text-[12px] font-bold text-blue-600 italic uppercase tracking-[0.3em]">Sri Lanka</span>
                    <span className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Best Pacific</span>
                  </div>
                  <div className="h-1.5 w-40 bg-slate-900 rounded-full"></div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl md:text-7xl font-serif text-slate-900 italic font-light tracking-tight">Certificate of Completion</h1>
                  <p className="text-slate-500 font-black uppercase tracking-[0.4em] text-xs md:text-sm">Best Pacific Textiles Lanka Private Limited</p>
                </div>

                <div className="py-8">
                  <p className="text-slate-400 font-medium text-lg italic">This proudly certifies that</p>
                  <h2 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight py-4 underline decoration-blue-200 underline-offset-8 uppercase italic">{user.fullName}</h2>
                  <p className="text-slate-400 font-medium text-lg italic">has successfully completed the comprehensive</p>
                  <p className="text-2xl font-black text-blue-600 uppercase tracking-widest mt-4">Corporate Induction Program</p>
                </div>

                <div className="grid grid-cols-2 gap-12 pt-12">
                  <div className="border-t border-slate-100 pt-6">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Completion Date</p>
                    <p className="text-lg font-black text-slate-800">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                  <div className="border-t border-slate-100 pt-6">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Department</p>
                    <p className="text-lg font-black text-slate-800 uppercase">Human Resources</p>
                  </div>
                </div>

                <div className="pt-12">
                   <div className="w-56 h-24 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl mx-auto flex items-center justify-center opacity-40">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Digital Verification Seal</span>
                   </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center mt-10">
              <button 
                onClick={handlePrint}
                className="bg-blue-600 hover:bg-blue-700 text-white px-14 py-4 rounded-2xl font-black uppercase tracking-[0.3em] text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center"
              >
                Download / Print Document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900/40 backdrop-blur-md rounded-[4rem] p-10 md:p-20 text-white shadow-2xl border border-white/5 group no-print">
        <div className="absolute top-0 right-0 w-2/3 h-full opacity-30 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-600/40 via-transparent to-transparent group-hover:opacity-40 transition-opacity duration-1000"></div>
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <img src="https://images.unsplash.com/photo-1558444479-c84825927c3e?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover grayscale brightness-50" alt="" />
        </div>
        
        <div className="relative z-10 space-y-10">
          <div className="flex items-center space-x-4">
            <span className="bg-blue-600/20 text-blue-400 border border-blue-400/30 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-lg">Onboarding Station</span>
            <div className="h-px w-12 bg-blue-500/20 rounded-full"></div>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-[0.9]">
            Welcome to <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Best Pacific</span>
          </h1>
          
          <div className="space-y-8 max-w-4xl">
            <p className="text-slate-200 text-xl md:text-2xl leading-relaxed font-bold tracking-tight">
              Begin your professional journey with Best Pacific Textiles Lanka, a leader in high-performance textiles.
            </p>
            
            <div className="bg-white/5 backdrop-blur-3xl border border-white/10 p-10 rounded-[3rem] space-y-6">
              <p className="text-blue-400 font-black text-xs uppercase tracking-[0.4em]">Protocol Guidance</p>
              <div className="text-slate-300 text-xs md:text-[13px] leading-relaxed uppercase tracking-tight font-black space-y-4 opacity-70">
                <p>Access our innovation framework through these secure induction modules.</p>
                <p>Certifications are issued upon successful verification of all learning units.</p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center gap-12 pt-6">
            <div className="flex-1 max-w-md">
              <div className="flex justify-between text-[11px] font-black mb-4 uppercase tracking-[0.3em] text-blue-400">
                <span>System Progress</span>
                <span>{progressPercent}% Complete</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-4 border border-white/5 overflow-hidden p-0.5">
                <div 
                  className="bg-gradient-to-r from-blue-600 to-indigo-500 h-full rounded-full transition-all duration-1000 shadow-[0_0_20px_rgba(37,99,235,0.6)]" 
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>
            
            {isAllComplete ? (
              <button 
                onClick={() => setShowCertificate(true)}
                className="bg-white text-[#0a1b33] px-12 py-5 rounded-[2rem] font-black uppercase tracking-[0.3em] text-[11px] shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center border-4 border-white/20"
              >
                Download Certification
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </button>
            ) : (
              <div className="flex items-center space-x-6 bg-white/5 px-10 py-5 rounded-[2.5rem] border border-white/10 backdrop-blur-xl">
                 <div className="text-center">
                    <p className="text-4xl font-black text-white leading-none tracking-tighter">{completedIds.length}/{modules.length}</p>
                    <p className="text-[10px] uppercase font-black text-blue-400/60 tracking-widest mt-2">Units Secured</p>
                 </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="pb-20 no-print">
        <div className="flex items-center space-x-8 mb-16">
           <h2 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase italic">Instructional Path</h2>
           <div className="h-px flex-grow bg-gradient-to-r from-blue-500/30 to-transparent"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {modules.map((module, index) => {
            const isCompleted = completedIds.includes(module.id);
            const isLocked = index > 0 && !completedIds.includes(modules[index - 1].id);
            const isCurrent = !isCompleted && !isLocked;

            return (
              <div 
                key={module.id} 
                onClick={() => !isLocked && onOpenModule(module.id)}
                className={`group relative rounded-[3rem] overflow-hidden transition-all duration-700 border-2 ${
                  isLocked ? 'grayscale opacity-30 cursor-not-allowed border-white/5 bg-white/5' : 
                  isCompleted ? 'border-blue-500/30 bg-white shadow-lg' :
                  isCurrent ? 'border-blue-400 bg-white shadow-[0_0_50px_rgba(59,130,246,0.15)] scale-[1.05]' : 'border-white/10 bg-white/5 hover:bg-white hover:border-blue-200'
                } cursor-pointer`}
              >
                <div className="relative h-64 overflow-hidden">
                  <img src={module.imageUrl || 'https://picsum.photos/800/400'} alt={module.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-125 group-hover:rotate-1" />
                  <div className={`absolute inset-0 bg-gradient-to-t ${isCompleted ? 'from-blue-900/90' : 'from-slate-900/90'} via-slate-900/20 to-transparent`}></div>
                  
                  {isCompleted && (
                    <div className="absolute top-8 right-8 bg-green-500 text-white p-2.5 rounded-full shadow-xl border-4 border-white">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                  
                  {isLocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#0a1b33]/60 backdrop-blur-[2px]">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                  )}
                  
                  <div className="absolute bottom-8 left-8">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white bg-blue-600 px-5 py-2 rounded-full shadow-lg">
                      {module.estimatedTime}
                    </span>
                  </div>
                </div>
                
                <div className={`p-10 space-y-6 ${!isLocked && !isCompleted && !isCurrent ? 'group-hover:text-slate-900' : ''}`}>
                  <h3 className={`text-3xl font-black leading-none tracking-tighter uppercase italic ${isLocked ? 'text-white/20' : isCurrent || isCompleted ? 'text-slate-900' : 'text-white'}`}>{module.title}</h3>
                  <p className={`text-sm font-bold line-clamp-2 leading-relaxed opacity-80 ${isLocked ? 'text-white/10' : isCurrent || isCompleted ? 'text-slate-500' : 'text-slate-300'}`}>{module.description}</p>
                  
                  <div className={`flex items-center justify-between pt-8 border-t ${isCurrent || isCompleted ? 'border-slate-100' : 'border-white/10'}`}>
                    <span className={`text-[10px] font-black uppercase tracking-[0.3em] ${isLocked ? 'text-white/10' : isCurrent || isCompleted ? 'text-blue-600' : 'text-blue-400'}`}>{module.category}</span>
                    {!isLocked && (
                      <span className={`text-[10px] font-black uppercase tracking-[0.4em] ${isCompleted ? 'text-green-600' : 'text-blue-600'} group-hover:translate-x-3 transition-transform duration-500`}>
                        {isCompleted ? 'Review Asset' : 'Begin Module'} →
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
