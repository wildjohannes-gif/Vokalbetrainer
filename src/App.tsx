import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  ChevronRight, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Settings2, 
  ArrowRightLeft,
  Trophy,
  Filter
} from 'lucide-react';
import { VOCABULARY_DATA } from './data';
import { Vocabulary, Direction, SessionStats } from './types';

export default function App() {
  const [view, setView] = useState<'setup' | 'quiz' | 'results'>('setup');
  
  // Filters
  const [selectedBook, setSelectedBook] = useState<string>('all');
  const [selectedUnit, setSelectedUnit] = useState<string>('all');
  const [selectedPage, setSelectedPage] = useState<string>('all');
  const [direction, setDirection] = useState<Direction>('EN_TO_DE');

  // Quiz State
  const [quizList, setQuizList] = useState<Vocabulary[]>([]);
  const [stats, setStats] = useState<SessionStats>({
    correct: 0,
    wrong: 0,
    total: 0,
    currentIndex: 0
  });
  const [options, setOptions] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Derived Data for Filters
  const books = useMemo(() => Array.from(new Set(VOCABULARY_DATA.map(v => v.book))), []);
  const units = useMemo(() => {
    const filtered = selectedBook === 'all' ? VOCABULARY_DATA : VOCABULARY_DATA.filter(v => v.book === selectedBook);
    return Array.from(new Set(filtered.map(v => v.unit)));
  }, [selectedBook]);
  const pages = useMemo(() => {
    let filtered = VOCABULARY_DATA;
    if (selectedBook !== 'all') filtered = filtered.filter(v => v.book === selectedBook);
    if (selectedUnit !== 'all') filtered = filtered.filter(v => v.unit === selectedUnit);
    return Array.from(new Set(filtered.map(v => v.page)));
  }, [selectedBook, selectedUnit]);

  const startQuiz = () => {
    let filtered = VOCABULARY_DATA;
    if (selectedBook !== 'all') filtered = filtered.filter(v => v.book === selectedBook);
    if (selectedUnit !== 'all') filtered = filtered.filter(v => v.unit === selectedUnit);
    if (selectedPage !== 'all') filtered = filtered.filter(v => v.page === selectedPage);

    if (filtered.length === 0) return;

    // Shuffle
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    setQuizList(shuffled);
    setStats({
      correct: 0,
      wrong: 0,
      total: shuffled.length,
      currentIndex: 0
    });
    setView('quiz');
    generateOptions(shuffled[0], filtered);
  };

  const generateOptions = (current: Vocabulary, allAvailable: Vocabulary[]) => {
    const correctAnswer = direction === 'EN_TO_DE' ? current.german : current.english;
    const distractors = allAvailable
      .filter(v => (direction === 'EN_TO_DE' ? v.german : v.english) !== correctAnswer)
      .map(v => direction === 'EN_TO_DE' ? v.german : v.english);
    
    // Unique distractors
    const uniqueDistractors = Array.from(new Set(distractors));
    const shuffledDistractors = uniqueDistractors.sort(() => Math.random() - 0.5).slice(0, 3);
    
    const finalOptions = [...shuffledDistractors, correctAnswer].sort(() => Math.random() - 0.5);
    setOptions(finalOptions);
    setSelectedAnswer(null);
    setIsCorrect(null);
  };

  const handleAnswer = (answer: string) => {
    if (selectedAnswer) return;
    
    const current = quizList[stats.currentIndex];
    const correctAnswer = direction === 'EN_TO_DE' ? current.german : current.english;
    const correct = answer === correctAnswer;
    
    setSelectedAnswer(answer);
    setIsCorrect(correct);
    
    setStats(prev => ({
      ...prev,
      correct: correct ? prev.correct + 1 : prev.correct,
      wrong: !correct ? prev.wrong + 1 : prev.wrong
    }));
  };

  const nextQuestion = () => {
    if (stats.currentIndex + 1 < stats.total) {
      const nextIndex = stats.currentIndex + 1;
      setStats(prev => ({ ...prev, currentIndex: nextIndex }));
      generateOptions(quizList[nextIndex], VOCABULARY_DATA);
    } else {
      setView('results');
    }
  };

  const reset = () => {
    setView('setup');
    setStats({ correct: 0, wrong: 0, total: 0, currentIndex: 0 });
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-slate-900 font-sans selection:bg-indigo-100">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <BookOpen size={20} />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">VokabelMeister</h1>
          </div>
          {view !== 'setup' && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1"
            >
              <RotateCcw size={16} />
              Abbrechen
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {view === 'setup' && (
            <motion.div 
              key="setup"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-slate-900">Bereit zum Lernen?</h2>
                <p className="text-slate-500">Wähle deine Filter und starte die Abfrage.</p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Filter size={12} /> Buch
                    </label>
                    <select 
                      value={selectedBook}
                      onChange={(e) => {
                        setSelectedBook(e.target.value);
                        setSelectedUnit('all');
                        setSelectedPage('all');
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    >
                      <option value="all">Alle Bücher</option>
                      {books.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Settings2 size={12} /> Unit
                    </label>
                    <select 
                      value={selectedUnit}
                      onChange={(e) => {
                        setSelectedUnit(e.target.value);
                        setSelectedPage('all');
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    >
                      <option value="all">Alle Units</option>
                      {units.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <BookOpen size={12} /> Seite
                    </label>
                    <select 
                      value={selectedPage}
                      onChange={(e) => setSelectedPage(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    >
                      <option value="all">Alle Seiten</option>
                      {pages.map(p => <option key={p} value={p}>Seite {p}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <ArrowRightLeft size={12} /> Richtung
                    </label>
                    <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
                      <button 
                        onClick={() => setDirection('EN_TO_DE')}
                        className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${direction === 'EN_TO_DE' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        EN → DE
                      </button>
                      <button 
                        onClick={() => setDirection('DE_TO_EN')}
                        className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${direction === 'DE_TO_EN' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        DE → EN
                      </button>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={startQuiz}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 group"
                >
                  Lernen starten
                  <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {view === 'quiz' && (
            <motion.div 
              key="quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-8"
            >
              {/* Main Quiz Area */}
              <div className="lg:col-span-3 space-y-8">
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-12 text-center space-y-6">
                    <div className="inline-block px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-widest rounded-full">
                      {direction === 'EN_TO_DE' ? 'Englisch' : 'Deutsch'}
                    </div>
                    <h3 className="text-5xl font-bold text-slate-900 tracking-tight">
                      {direction === 'EN_TO_DE' ? quizList[stats.currentIndex].english : quizList[stats.currentIndex].german}
                    </h3>
                    {quizList[stats.currentIndex].comment && (
                      <p className="text-slate-400 italic text-lg">
                        "{quizList[stats.currentIndex].comment}"
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-8 bg-slate-50 border-t border-slate-200">
                    {options.map((option, idx) => {
                      const isCorrectAnswer = direction === 'EN_TO_DE' 
                        ? option === quizList[stats.currentIndex].german 
                        : option === quizList[stats.currentIndex].english;
                      
                      let buttonClass = "w-full p-6 text-left rounded-2xl border-2 transition-all flex items-center justify-between group ";
                      
                      if (selectedAnswer === option) {
                        buttonClass += isCorrectAnswer 
                          ? "bg-emerald-50 border-emerald-500 text-emerald-700 shadow-md" 
                          : "bg-rose-50 border-rose-500 text-rose-700 shadow-md";
                      } else if (selectedAnswer && isCorrectAnswer) {
                        buttonClass += "bg-emerald-50 border-emerald-500 text-emerald-700 opacity-80";
                      } else if (selectedAnswer) {
                        buttonClass += "bg-white border-slate-100 text-slate-300 opacity-50";
                      } else {
                        buttonClass += "bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md text-slate-700";
                      }

                      return (
                        <button
                          key={idx}
                          disabled={!!selectedAnswer}
                          onClick={() => handleAnswer(option)}
                          className={buttonClass}
                        >
                          <span className="text-lg font-medium">{option}</span>
                          {selectedAnswer === option && (
                            isCorrectAnswer ? <CheckCircle2 className="text-emerald-500" /> : <XCircle className="text-rose-500" />
                          )}
                          {selectedAnswer && isCorrectAnswer && selectedAnswer !== option && (
                            <CheckCircle2 className="text-emerald-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedAnswer && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-center"
                  >
                    <button 
                      onClick={nextQuestion}
                      className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl"
                    >
                      {stats.currentIndex + 1 === stats.total ? 'Ergebnisse ansehen' : 'Nächste Vokabel'}
                      <ChevronRight size={20} />
                    </button>
                  </motion.div>
                )}
              </div>

              {/* Sidebar Stats */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                      <span>Fortschritt</span>
                      <span>{Math.round(((stats.currentIndex + (selectedAnswer ? 1 : 0)) / stats.total) * 100)}%</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-indigo-600"
                        initial={{ width: 0 }}
                        animate={{ width: `${((stats.currentIndex + (selectedAnswer ? 1 : 0)) / stats.total) * 100}%` }}
                      />
                    </div>
                    <p className="text-center text-sm font-medium text-slate-500">
                      {stats.currentIndex + (selectedAnswer ? 1 : 0)} von {stats.total} Vokabeln
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 text-center">
                      <div className="text-2xl font-bold text-emerald-600">{stats.correct}</div>
                      <div className="text-[10px] font-bold uppercase text-emerald-400">Richtig</div>
                    </div>
                    <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 text-center">
                      <div className="text-2xl font-bold text-rose-600">{stats.wrong}</div>
                      <div className="text-[10px] font-bold uppercase text-rose-400">Falsch</div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-3 text-slate-500">
                      <BookOpen size={16} />
                      <div className="text-sm truncate">
                        <span className="font-semibold text-slate-700">{selectedUnit === 'all' ? 'Alle Units' : selectedUnit}</span>
                        <br />
                        <span className="text-xs">{selectedPage === 'all' ? 'Alle Seiten' : `Seite ${selectedPage}`}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'results' && (
            <motion.div 
              key="results"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-md mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden"
            >
              <div className="bg-indigo-600 p-12 text-center text-white space-y-4">
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto backdrop-blur-sm">
                  <Trophy size={40} />
                </div>
                <h2 className="text-3xl font-bold">Gut gemacht!</h2>
                <p className="text-indigo-100">Du hast die Session beendet.</p>
              </div>
              
              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center space-y-1">
                    <div className="text-4xl font-black text-slate-900">{stats.correct}</div>
                    <div className="text-xs font-bold uppercase text-slate-400">Richtig</div>
                  </div>
                  <div className="text-center space-y-1">
                    <div className="text-4xl font-black text-slate-900">{stats.wrong}</div>
                    <div className="text-xs font-bold uppercase text-slate-400">Falsch</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-500">Genauigkeit</span>
                    <span className="text-slate-900">{Math.round((stats.correct / stats.total) * 100)}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500" 
                      style={{ width: `${(stats.correct / stats.total) * 100}%` }}
                    />
                  </div>
                </div>

                <button 
                  onClick={reset}
                  className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw size={20} />
                  Nochmal lernen
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
