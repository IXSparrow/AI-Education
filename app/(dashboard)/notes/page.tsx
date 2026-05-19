'use client';

import React, { useEffect, useState } from 'react';
import { 
  FileText, Upload, Sparkles, BookOpen, AlertCircle, RefreshCw, 
  HelpCircle, Trash, Layers, Eye, CheckCircle, ChevronRight 
} from 'lucide-react';
import { FileUploadBox } from '@/components/FileUploadBox';
import { Flashcard } from '@/components/Flashcard';
import { LoadingState, EmptyState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

export default function NotesPage() {
  const [notes, setNotes] = useState<any[]>([]);
  const [selectedNote, setSelectedNote] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'flashcards' | 'questions'>('summary');
  const [loading, setLoading] = useState(true);

  // Note creator state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isCompiling, setIsCompiling] = useState(false);

  // File upload state
  const [uploadMode, setUploadMode] = useState(false);

  async function fetchNotes() {
    setLoading(true);
    try {
      const response = await fetch('/api/progress'); // get progress also gives recent attempts or we can get user notes
      const data = await response.json();
      
      // Let's get notes specifically
      const notesRes = await fetch('/api/notes/list');
      const notesData = await notesRes.json();
      if (notesData.success) {
        setNotes(notesData.notes);
        if (notesData.notes.length > 0 && !selectedNote) {
          setSelectedNote(notesData.notes[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleCompile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setIsCompiling(true);

    try {
      const response = await fetch('/api/ai/generate-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          sourceType: 'text'
        })
      });

      const data = await response.json();
      if (data.success) {
        setTitle('');
        setContent('');
        setUploadMode(false);
        fetchNotes(); // reload notes list
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCompiling(false);
    }
  };

  const handleFileAttached = (file: File) => {
    setTitle(file.name.replace(/\.[^/.]+$/, ""));
    setContent(`File attached: ${file.name}. Size: ${(file.size / 1024).toFixed(2)} KB. Initializing OCR parser text...
    
    Here is the simulated transcribed lecture content:
    An electric generator is a device that converts mechanical energy into electrical energy. It works on the principle of electromagnetic induction discovered by Michael Faraday. When a coil of wire rotates inside a magnetic field, the magnetic flux linking with the coil changes continuously. This changing magnetic flux induces an electromotive force (EMF) in the coil. According to Faraday's law of electromagnetic induction, the magnitude of the induced EMF is directly proportional to the rate of change of magnetic flux. Fleming's Right Hand Rule is used to determine the direction of the induced current. This forms the basis of electrical power stations producing alternating current (AC).`);
  };

  if (loading) return <LoadingState message="Connecting to notes archive..." />;

  // Parse JSON content of the selected note
  let noteData: any = null;
  if (selectedNote?.content) {
    try {
      noteData = JSON.parse(selectedNote.content);
    } catch (e) {
      noteData = {
        summary: selectedNote.content,
        flashcards: [],
        importantQuestions: []
      };
    }
  }

  return (
    <RoleGuard allowedRoles={['STUDENT']}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">Smart Notes Compiler</h1>
            <p className="text-xs text-slate-400">Summarize lectures, create interactive flashcards, and compile list of exam questions.</p>
          </div>

          <button
            onClick={() => setUploadMode(!uploadMode)}
            className="px-5 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-purple-500/20"
          >
            <Sparkles className="w-4 h-4" />
            <span>{uploadMode ? 'View Saved Notes' : 'Compile New Notes'}</span>
          </button>
        </div>

        {uploadMode ? (
          /* Note Generation Form */
          <div className="glass-panel p-8 rounded-3xl border border-purple-500/20 max-w-2xl mx-auto space-y-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <span>AI Notes Generator</span>
            </h3>

            <div className="space-y-4">
              <FileUploadBox 
                onFileSelect={handleFileAttached}
                title="Drag & Drop Lecture Audio / PDF"
                description="Our AI will transcribe and compile notes automatically"
              />

              <div className="text-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">Or paste text transcript below</div>

              <form onSubmit={handleCompile} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Note Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Electromagnetic Induction Lecture"
                    className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Lecture Script / Syllabus Text</label>
                  <textarea
                    required
                    rows={8}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Paste textbook sections, transcripts, or notes..."
                    className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-650 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isCompiling || !title || !content}
                  className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800/40 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg"
                >
                  {isCompiling ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-purple-200" />
                      <span>Transcribing & Summarizing...</span>
                    </>
                  ) : (
                    <>
                      <span>Compile Smart Notes</span>
                      <Sparkles className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* Notes Explorer Layout */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sidebar list of saved notes */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 h-[600px] flex flex-col">
              <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-slate-850 pb-3">
                <FileText className="w-5 h-5 text-purple-400" />
                <span>Archive ({notes.length})</span>
              </h3>

              {notes.length > 0 ? (
                <div className="space-y-3 flex-1 overflow-y-auto pr-1 custom-scrollbar">
                  {notes.map((note) => (
                    <div
                      key={note.id}
                      onClick={() => setSelectedNote(note)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                        selectedNote?.id === note.id
                          ? 'border-purple-500 bg-purple-500/10'
                          : 'border-slate-850 bg-slate-950/45 hover:border-slate-700'
                      }`}
                    >
                      <h4 className="font-bold text-white text-xs line-clamp-1">{note.title}</h4>
                      <div className="flex justify-between items-center text-[9px] text-slate-500 mt-2">
                        <span>Source: {note.sourceType}</span>
                        <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 flex-1 flex flex-col justify-center gap-2">
                  <AlertCircle className="w-6 h-6 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-500">No notes found. Create your first compiler note today.</p>
                </div>
              )}
            </div>

            {/* Note details area (2 cols) */}
            <div className="lg:col-span-2 space-y-6">
              {selectedNote && noteData ? (
                <div className="glass-panel p-6 md:p-8 rounded-3xl border border-slate-800 space-y-6 min-h-[600px] flex flex-col justify-between">
                  <div className="space-y-6">
                    {/* Header Details */}
                    <div className="pb-4 border-b border-slate-850 flex justify-between items-start gap-4">
                      <div>
                        <h2 className="text-2xl font-extrabold text-white tracking-tight">{selectedNote.title}</h2>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Compiled: {new Date(selectedNote.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex border-b border-slate-850 text-xs">
                      {(['summary', 'flashcards', 'questions'] as const).map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          className={`px-4 py-2 font-bold capitalize transition-all border-b-2 -mb-[2px] ${
                            activeTab === tab 
                              ? 'border-purple-500 text-purple-400' 
                              : 'border-transparent text-slate-400 hover:text-white'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    {/* Tab Content Panels */}
                    {activeTab === 'summary' && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Executive Summary:</span>
                          <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-4 rounded-xl border border-slate-850 whitespace-pre-line">
                            {noteData.summary}
                          </p>
                        </div>

                        {noteData.notes && (
                          <div className="space-y-2">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Detailed Key Points:</span>
                            <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line prose prose-invert max-w-none">
                              {noteData.notes}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === 'flashcards' && (
                      <div className="space-y-4">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4">Click cards to flip and review explanations:</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {noteData.flashcards && noteData.flashcards.length > 0 ? (
                            noteData.flashcards.map((fc: any, i: number) => (
                              <Flashcard key={i} front={fc.front} back={fc.back} />
                            ))
                          ) : (
                            <p className="text-xs text-slate-500 italic col-span-2">No concept flashcards generated.</p>
                          )}
                        </div>
                      </div>
                    )}

                    {activeTab === 'questions' && (
                      <div className="space-y-4">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4">Expected Board Examination Questions:</span>
                        {noteData.importantQuestions && noteData.importantQuestions.length > 0 ? (
                          <div className="space-y-4">
                            {noteData.importantQuestions.map((q: any, i: number) => (
                              <div key={i} className="p-4 rounded-xl bg-slate-900/60 border border-slate-850 space-y-2 text-xs">
                                <p className="font-bold text-white flex gap-2">
                                  <span className="text-purple-400">Q{i+1}:</span>
                                  <span>{q.question}</span>
                                </p>
                                <p className="text-slate-400 leading-relaxed pl-6">
                                  <strong className="text-slate-350">Suggested Answer:</strong> {q.answer}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 italic">No practice questions compiled.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <EmptyState 
                  title="No active note selected" 
                  description="Choose an compiled smart note from the archive list, or compile a new set of slides."
                  actionText="Compile New Notes"
                  onAction={() => setUploadMode(true)}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
