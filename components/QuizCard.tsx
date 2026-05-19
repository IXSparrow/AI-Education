import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, Award, RefreshCw, ChevronRight } from 'lucide-react';

interface Question {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

interface QuizCardProps {
  quizId: string;
  title: string;
  difficulty: string;
  questions: Question[];
  onComplete?: (results: any) => void;
}

export function QuizCard({ quizId, title, difficulty, questions, onComplete }: QuizCardProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: string]: string }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  // Timer state
  const [timer, setTimer] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [apiSummary, setApiSummary] = useState<any>(null);
  const [isSubmittingApi, setIsSubmittingApi] = useState(false);

  useEffect(() => {
    if (quizFinished || isSubmitted) return;
    const interval = setInterval(() => {
      setTimer(t => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [quizFinished, isSubmitted]);

  const handleSelectOption = (option: string) => {
    if (showExplanation) return; // Lock options after submitting single answer or final quiz
    setSelectedAnswers(prev => ({
      ...prev,
      [questions[currentIdx].id]: option
    }));
  };

  const handleNextQuestion = () => {
    setShowExplanation(false);
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(idx => idx + 1);
    } else {
      handleSubmitQuiz();
    }
  };

  const handleSubmitQuiz = async () => {
    setIsSubmittingApi(true);
    setQuizFinished(true);

    try {
      const response = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId,
          answers: selectedAnswers,
          timeTaken: timer
        })
      });

      const data = await response.json();
      if (data.success) {
        setApiSummary(data);
        if (onComplete) onComplete(data);
      }
    } catch (e) {
      console.error('Quiz submit error:', e);
    } finally {
      setIsSubmittingApi(false);
      setIsSubmitted(true);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  const currentQuestion = questions[currentIdx];
  const selectedOption = selectedAnswers[currentQuestion?.id];

  if (!currentQuestion) return <div className="text-white p-4">No questions available in this quiz.</div>;

  if (quizFinished) {
    return (
      <div className="glass-panel p-8 rounded-3xl text-center space-y-6 max-w-xl mx-auto border border-purple-500/20 shadow-2xl">
        <div className="w-16 h-16 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded-full flex items-center justify-center mx-auto">
          <Award className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">Quiz Completed!</h2>
          <p className="text-sm text-slate-400">{title}</p>
        </div>

        {isSubmittingApi ? (
          <div className="py-4 text-slate-400 flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-purple-400" />
            <span>Calculating results...</span>
          </div>
        ) : apiSummary ? (
          <div className="grid grid-cols-3 gap-4 py-4">
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
              <span className="text-xs text-slate-400 block mb-1">Score</span>
              <span className="text-xl font-extrabold text-purple-400">{Math.round(apiSummary.summary.score)}%</span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
              <span className="text-xs text-slate-400 block mb-1">Accuracy</span>
              <span className="text-xl font-extrabold text-emerald-400">{Math.round(apiSummary.summary.accuracy)}%</span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
              <span className="text-xs text-slate-400 block mb-1">Time</span>
              <span className="text-xl font-extrabold text-white">{formatTime(timer)}</span>
            </div>
          </div>
        ) : (
          <div className="text-rose-400 text-sm">Failed to submit attempt online. Progress was not updated.</div>
        )}

        {/* Detailed question review */}
        {apiSummary && (
          <div className="text-left space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            <h4 className="font-bold text-sm text-slate-300">Question Performance Review:</h4>
            {apiSummary.results.map((res: any, i: number) => (
              <div key={i} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-2 text-xs">
                <p className="font-bold text-white flex items-center gap-2">
                  {res.isCorrect ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  )}
                  <span>Q{i+1}: {res.question}</span>
                </p>
                <div className="pl-6 space-y-1">
                  <p className="text-slate-400">Your answer: <span className={res.isCorrect ? 'text-emerald-400' : 'text-rose-400'}>{res.selectedOption}</span></p>
                  {!res.isCorrect && <p className="text-slate-400">Correct answer: <span className="text-emerald-400">{res.correctOption}</span></p>}
                  <p className="text-slate-400 leading-relaxed mt-1"><strong className="text-slate-300">Explanation:</strong> {res.explanation}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <button 
          onClick={() => {
            setCurrentIdx(0);
            setSelectedAnswers({});
            setIsSubmitted(false);
            setShowExplanation(false);
            setTimer(0);
            setQuizFinished(false);
            setApiSummary(null);
          }}
          className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-sm transition-colors duration-200"
        >
          Retake Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 rounded-3xl border border-purple-500/20 shadow-xl space-y-6">
      {/* Header Info */}
      <div className="flex justify-between items-center pb-4 border-b border-purple-500/10">
        <div>
          <h3 className="text-lg font-bold text-white line-clamp-1">{title}</h3>
          <span className="text-xs text-purple-400 font-semibold uppercase tracking-wider">{difficulty} Difficulty</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-sm bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-800">
          <Clock className="w-4 h-4 text-purple-400 animate-pulse" />
          <span className="font-mono">{formatTime(timer)}</span>
        </div>
      </div>

      {/* Progress indicators */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Question {currentIdx + 1} of {questions.length}</span>
        <div className="w-32 bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-purple-500 h-full transition-all duration-300"
            style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <h4 className="text-md font-bold text-white leading-relaxed">{currentQuestion.question}</h4>

      {/* Options */}
      <div className="space-y-3">
        {currentQuestion.options.map((option, idx) => {
          const isSelected = selectedOption === option;
          let optionStyles = 'border-slate-800 bg-slate-900/35 hover:border-slate-700';

          if (isSelected) {
            optionStyles = 'border-purple-500 bg-purple-500/10 text-purple-200';
          }

          if (showExplanation) {
            const isCorrectOption = option === currentQuestion.answer;
            if (isCorrectOption) {
              optionStyles = 'border-emerald-500 bg-emerald-500/10 text-emerald-300';
            } else if (isSelected) {
              optionStyles = 'border-rose-500 bg-rose-500/10 text-rose-300';
            }
          }

          return (
            <button
              key={idx}
              disabled={showExplanation}
              onClick={() => handleSelectOption(option)}
              className={`w-full text-left p-4 rounded-xl border text-sm transition-all duration-200 flex items-center justify-between ${optionStyles}`}
            >
              <span>{option}</span>
              {showExplanation && option === currentQuestion.answer && (
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              )}
              {showExplanation && isSelected && option !== currentQuestion.answer && (
                <XCircle className="w-4 h-4 text-rose-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Answer Verification Button & Explanation Panel */}
      {showExplanation && (
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1.5">
          <p className="font-bold text-slate-300">Explanation:</p>
          <p className="text-slate-400 leading-relaxed">{currentQuestion.explanation}</p>
        </div>
      )}

      <div className="flex justify-end pt-4 border-t border-purple-500/10">
        {!showExplanation ? (
          <button
            disabled={!selectedOption}
            onClick={() => setShowExplanation(true)}
            className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800/40 text-white rounded-xl text-xs font-bold transition-all duration-200"
          >
            Check Answer
          </button>
        ) : (
          <button
            onClick={handleNextQuestion}
            className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all duration-200"
          >
            <span>{currentIdx < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
export default QuizCard;
