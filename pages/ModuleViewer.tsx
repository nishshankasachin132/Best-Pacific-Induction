
import React, { useState, useEffect } from 'react';
import { InductionModule, Attachment } from '../types';
import { generateModuleSummary, askInductionQuestion } from '../services/geminiService';

interface ModuleViewerProps {
  module: InductionModule;
  onBack: () => void;
  onComplete: () => void;
  isCompleted: boolean;
}

const ModuleViewer: React.FC<ModuleViewerProps> = ({ module, onBack, onComplete, isCompleted }) => {
  const [summary, setSummary] = useState<string>('');
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [selectedAttachment, setSelectedAttachment] = useState<Attachment | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [viewedAttachments, setViewedAttachments] = useState<Set<string>>(new Set());
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      setIsLoadingSummary(true);
      const res = await generateModuleSummary(module.content);
      setSummary(res || '');
      setIsLoadingSummary(false);
    };
    fetchSummary();
    window.scrollTo(0, 0);
  }, [module.content]);

  useEffect(() => {
    if (selectedAttachment && selectedAttachment.url.startsWith('data:')) {
      try {
        const parts = selectedAttachment.url.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || '';
        const b64 = parts[1];
        const binary = atob(b64);
        const array = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          array[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([array], { type: mime });
        const url = URL.createObjectURL(blob);
        setBlobUrl(url);
        return () => URL.revokeObjectURL(url);
      } catch (e) {
        setBlobUrl(selectedAttachment.url);
      }
    } else if (selectedAttachment) {
      setBlobUrl(selectedAttachment.url);
    }
  }, [selectedAttachment]);

  const handleAttachmentClick = (att: Attachment) => {
    setSelectedAttachment(att);
    setViewedAttachments(prev => new Set([...Array.from(prev), att.id]));
  };

  const handleComplete = () => {
    onComplete();
    setShowSuccess(true);
  };

  const allAttachmentsViewed = (module.attachments?.length || 0) === viewedAttachments.size;

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setIsAsking(true);
    const res = await askInductionQuestion(question, module.content);
    setAnswer(res || '');
    setIsAsking(false);
  };

  return (
    <div className="max-w-6xl mx-auto pb-20 space-y-12">
      {showSuccess && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white rounded-[3rem] p-16 max-w-lg text-center shadow-2xl space-y-8">
            <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner animate-bounce">✓</div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Module Mastered</h2>
              <p className="text-slate-500 font-medium">Step completed successfully.</p>
            </div>
            <button onClick={() => { setShowSuccess(false); onBack(); }} className="w-full bg-slate-900 hover:bg-slate-800 text-white py-5 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] shadow-2xl transition-all active:scale-95">Next Mission</button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center text-slate-400 hover:text-blue-600 font-black text-[10px] uppercase tracking-[0.2em] transition-all group">
          <div className="mr-3 p-2.5 rounded-xl bg-white shadow-sm border border-slate-100 group-hover:bg-blue-50 group-hover:scale-110 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
          </div>
          Return to Hub
        </button>

        {!isCompleted && allAttachmentsViewed ? (
          <button onClick={handleComplete} className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-blue-500/20 animate-pulse">Confirm Unit Completion ✓</button>
        ) : !isCompleted && (
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 bg-slate-100 px-8 py-4 rounded-2xl border border-slate-200">Pending Review</div>
        )}
      </div>

      <div className="bg-white rounded-[4rem] shadow-2xl shadow-slate-200/50 overflow-hidden border border-slate-100">
        <div className="relative h-[28rem]">
          <img src={module.imageUrl || `https://picsum.photos/seed/${module.id}/1200/600`} alt={module.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent flex items-end p-16">
            <div className="space-y-4">
              <span className="bg-blue-600 text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4 inline-block shadow-lg">{module.category}</span>
              <h1 className="text-5xl md:text-7xl font-black text-white uppercase italic tracking-tighter leading-none decoration-blue-500 decoration-8 underline underline-offset-8">{module.title}</h1>
            </div>
          </div>
        </div>

        <div className="p-16 grid grid-cols-1 lg:grid-cols-3 gap-20">
          <div className="lg:col-span-2 space-y-12">
            <div className="space-y-8">
              <p className="text-2xl text-slate-600 leading-relaxed font-bold italic border-l-8 border-blue-500 pl-10">"{module.description}"</p>
              <div className="text-slate-800 leading-[2] space-y-8 text-xl whitespace-pre-wrap font-medium">{module.content}</div>
            </div>

            {module.attachments && module.attachments.length > 0 && (
              <div className="pt-12 space-y-8">
                <div className="flex items-center space-x-4">
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Resource Assets</h3>
                  <div className="h-px flex-grow bg-slate-100"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {module.attachments.map(att => (
                    <button key={att.id} onClick={() => handleAttachmentClick(att)} className={`flex items-center justify-between p-6 rounded-3xl border-2 transition-all group ${viewedAttachments.has(att.id) ? 'border-blue-100 bg-blue-50/20' : 'border-slate-50 bg-slate-50 hover:border-blue-200 hover:bg-white shadow-sm'}`}>
                      <div className="text-left">
                        <p className="font-black text-slate-900 text-sm tracking-tight">{att.name}</p>
                        <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mt-1">{viewedAttachments.has(att.id) ? '✓ Viewed' : 'Secure View'}</p>
                      </div>
                      <div className={`p-3 rounded-2xl ${att.type === 'pdf' ? 'bg-white text-red-500' : 'bg-white text-blue-500'} shadow-sm group-hover:scale-110 transition-transform`}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-12">
            <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all"></div>
              <h3 className="text-xl font-black mb-6 flex items-center uppercase tracking-tighter"><span className="mr-3 text-blue-500 italic">⚡</span> Gemini Specialist</h3>
              <form onSubmit={handleAsk} className="space-y-6">
                <textarea className="w-full p-6 text-sm rounded-[2rem] bg-white/5 border border-white/10 outline-none h-32 text-white placeholder:text-white/30 focus:bg-white/10 transition-all font-medium" placeholder="Inquire about this step..." value={question} onChange={(e) => setQuestion(e.target.value)} />
                <button disabled={isAsking || !question} className="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] shadow-xl shadow-blue-500/20 transition-all active:scale-95 disabled:opacity-50">{isAsking ? 'Processing Guide...' : 'Engage AI Assist'}</button>
              </form>
              {answer && <div className="mt-8 p-6 bg-white/5 rounded-3xl border border-white/10 text-xs text-blue-100 italic font-medium leading-relaxed animate-in slide-in-from-top-2 duration-500">"{answer}"</div>}
            </div>
            
            <div className="bg-slate-50 rounded-[3rem] p-10 border border-slate-200/60">
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Briefing Intelligence</h3>
               <p className="text-xs text-slate-600 leading-relaxed italic font-medium">{isLoadingSummary ? 'Analyzing data...' : summary}</p>
            </div>
          </div>
        </div>
      </div>

      {selectedAttachment && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 md:p-12 bg-slate-900/95 backdrop-blur-2xl animate-in zoom-in-95 duration-500">
          <div className="bg-white w-full h-full rounded-[4rem] overflow-hidden flex flex-col relative shadow-2xl">
            <div className="p-8 flex items-center justify-between border-b bg-slate-50/50">
              <div className="flex items-center space-x-6">
                <h3 className="font-black text-slate-900 uppercase text-xs tracking-[0.2em]">{selectedAttachment.name}</h3>
                {blobUrl && <a href={blobUrl} target="_blank" rel="noreferrer" className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest bg-blue-50 px-5 py-2 rounded-full">Open Native Hub ↗</a>}
              </div>
              <button onClick={() => setSelectedAttachment(null)} className="bg-white hover:bg-red-50 text-slate-400 hover:text-red-500 p-3 rounded-2xl border border-slate-200 transition-all shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="flex-grow bg-slate-100 relative">
              {blobUrl ? (
                selectedAttachment.type === 'pdf' ? (
                  <iframe src={blobUrl} className="w-full h-full border-none" title="viewer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-10 overflow-auto">
                    <img src={blobUrl} alt="preview" className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl" />
                  </div>
                )
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Decrypting Asset...</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModuleViewer;
