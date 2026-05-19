import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, GraduationCap, Mic, Image, BookOpen, Check, FileText } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AIChatBoxProps {
  initialSubject?: string;
  initialGrade?: string;
  subjects: { id: string; name: string; chapters: { id: string; title: string }[] }[];
}

export function AIChatBox({ initialSubject = 'Physics', initialGrade = 'Grade 12', subjects }: AIChatBoxProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hello! I'm **Cosmo**, your personal AI Tutor. Select a subject and ask me any doubt. I will help you understand it step-by-step!`
    }
  ]);
  const [selectedSubject, setSelectedSubject] = useState(initialSubject);
  const [selectedGrade, setSelectedGrade] = useState(initialGrade);
  const [explanationMode, setExplanationMode] = useState<'simple' | 'detailed' | 'example' | 'exam'>('simple');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);

  const [saveSuccess, setSaveSuccess] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeChapters = subjects.find(s => s.name === selectedSubject)?.chapters || [];
  const [selectedChapter, setSelectedChapter] = useState(activeChapters[0]?.id || '');

  useEffect(() => {
    if (activeChapters.length > 0 && !selectedChapter) {
      setSelectedChapter(activeChapters[0].id);
    }
  }, [selectedSubject, activeChapters, selectedChapter]);

  const followUps = {
    Physics: [
      "Can you give another real-world analogy for Torque?",
      "Why does a figure skater spin faster when pulling arms in?",
      "Solve a step-by-step problem on static equilibrium."
    ],
    Mathematics: [
      "Explain the concept of Limits using a graphical example.",
      "What is the difference between a limit and a value of a function?",
      "Show me how to prove the limit of sin(x)/x is 1."
    ]
  }[selectedSubject] || [
    "Give me a step-by-step numerical example.",
    "Explain this in the simplest way possible.",
    "What are some common exam questions on this?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: selectedSubject,
          grade: selectedGrade,
          question: textToSend,
          explanationMode,
          conversationId
        })
      });

      const data = await response.json();
      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.explanation }]);
        setConversationId(data.conversationId);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${data.error || 'Failed to fetch explanation.'}` }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAsNote = async () => {
    const lastAssistantMessage = [...messages].reverse().find(m => m.role === 'assistant');
    if (!lastAssistantMessage) return;

    setSaveSuccess(false);
    try {
      const response = await fetch('/api/ai/generate-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `AI Tutor Note - ${selectedSubject}: ${messages[messages.length - 2]?.content.substring(0, 30) || 'Doubt'}`,
          content: lastAssistantMessage.content,
          sourceType: 'text'
        })
      });
      const data = await response.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="glass-panel rounded-2xl flex flex-col h-[650px] overflow-hidden border border-purple-500/20 shadow-2xl">
      {/* Header Selectors */}
      <div className="p-4 bg-slate-900/60 border-b border-purple-500/10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Cosmo — Personal AI Tutor</h3>
            <p className="text-xs text-slate-400">Explainers, practice questions, doubt resolution</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Grade Selector */}
          <select 
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:ring-1 focus:ring-purple-500 focus:outline-none"
          >
            <option value="Grade 11">Grade 11</option>
            <option value="Grade 12">Grade 12</option>
          </select>

          {/* Subject Selector */}
          <select 
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:ring-1 focus:ring-purple-500 focus:outline-none"
          >
            <option value="Physics">Physics</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Chemistry">Chemistry</option>
          </select>
        </div>
      </div>

      {/* Explanation Mode Selector */}
      <div className="px-4 py-2.5 bg-slate-900/30 border-b border-purple-500/10 flex items-center justify-between gap-2 overflow-x-auto">
        <span className="text-xs text-slate-400 font-medium flex-shrink-0">Explain Mode:</span>
        <div className="flex items-center gap-1">
          {(['simple', 'detailed', 'example', 'exam'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setExplanationMode(mode)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all duration-200 ${
                explanationMode === mode 
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Message Output Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-950/20">
        {messages.map((message, idx) => (
          <div 
            key={idx} 
            className={`flex gap-3 max-w-[85%] ${message.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border ${
              message.role === 'user' 
                ? 'bg-purple-600/20 border-purple-500/30 text-purple-400' 
                : 'bg-emerald-600/20 border-emerald-500/30 text-emerald-400'
            }`}>
              {message.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>

            {/* Message Bubble */}
            <div className={`p-4 rounded-2xl border text-sm ${
              message.role === 'user'
                ? 'bg-purple-600/10 border-purple-500/20 text-white rounded-tr-none'
                : 'bg-slate-900/60 border-slate-800 text-slate-200 rounded-tl-none leading-relaxed'
            }`}>
              {/* Note actions on AI response */}
              {message.role === 'assistant' && idx > 0 && (
                <div className="flex justify-end gap-2 mb-2 pb-2 border-b border-slate-800/60">
                  <button 
                    onClick={handleSaveAsNote}
                    className="flex items-center gap-1 text-[11px] text-purple-400 hover:text-purple-300 font-semibold"
                  >
                    {saveSuccess ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Saved to Notes</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-3 h-3" />
                        <span>Save as Note</span>
                      </>
                    )}
                  </button>
                </div>
              )}
              {/* Parse Markdown representation */}
              <div className="whitespace-pre-line prose prose-invert max-w-none">
                {message.content}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 max-w-[85%]">
            <div className="w-8 h-8 rounded-full bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center flex-shrink-0 animate-pulse">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 text-slate-400 rounded-tl-none text-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.3s]" />
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.15s]" />
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
              <span>Cosmo is thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Follow-Ups */}
      <div className="px-4 py-2 bg-slate-900/20 border-t border-purple-500/10 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
        <span className="text-xs text-slate-400 font-medium">Suggestions:</span>
        {followUps.map((suggest, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(suggest)}
            className="px-3 py-1 rounded-full border border-slate-800 hover:border-purple-500/30 bg-slate-900/40 hover:bg-purple-950/20 text-xs text-slate-300 hover:text-white transition-all duration-200"
          >
            {suggest}
          </button>
        ))}
      </div>

      {/* Input box */}
      <div className="p-4 bg-slate-900/40 border-t border-purple-500/10 flex gap-2 items-center">
        <button 
          title="Upload image doubt"
          className="p-2.5 rounded-xl border border-slate-800 hover:border-purple-500/20 bg-slate-900/55 text-slate-400 hover:text-white transition-colors duration-200"
        >
          <Image className="w-4 h-4" />
        </button>
        <button 
          title="Voice doubt input"
          className="p-2.5 rounded-xl border border-slate-800 hover:border-purple-500/20 bg-slate-900/55 text-slate-400 hover:text-white transition-colors duration-200"
        >
          <Mic className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(input)}
          placeholder="Ask a question or explain what you are stuck on..."
          className="flex-1 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500 placeholder-slate-500"
        />

        <button
          onClick={() => handleSendMessage(input)}
          disabled={!input.trim() || isLoading}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800/40 text-white font-bold text-sm flex items-center gap-1.5 transition-all duration-200"
        >
          <span>Ask</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
export default AIChatBox;
