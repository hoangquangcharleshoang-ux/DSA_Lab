import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Exercise, ExerciseStatus, Difficulty } from '../types';
import {
  Terminal,
  Lightbulb,
  Play,
  CheckCircle,
  Clock,
  HelpCircle,
  FileText,
  ChevronRight,
  CheckSquare,
  AlertCircle,
  Copy,
  Check,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  ArrowRight,
  RotateCw,
  Sparkles,
  Filter,
  Award,
  ShieldAlert,
  Sliders,
  Sparkle
} from 'lucide-react';

interface CodeTrainerProps {
  initialExerciseId: string | null;
  onNavigate: (page: string, targetId?: string) => void;
}

export default function CodeTrainer({ initialExerciseId, onNavigate }: CodeTrainerProps) {
  const { exercises, updateExercise, addStudySession, showToast } = useStore();

  // Selected Filter States
  const [filterWeek, setFilterWeek] = useState<string>('all');
  const [filterTopic, setFilterTopic] = useState<string>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Tab State for Right Panel Workspace
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'editor' | 'guideline' | 'solution' | 'mistakes'>('editor');

  // Exam Mode State
  const [isExamMode, setIsExamMode] = useState<boolean>(false);
  const [revealSolutionInExam, setRevealSolutionInExam] = useState<boolean>(false);

  // Active Exercise ID
  const [activeExId, setActiveExId] = useState<string | null>(initialExerciseId);

  // Copy Feedback Toasters/States
  const [copiedPseudocode, setCopiedPseudocode] = useState(false);
  const [copiedCpp, setCopiedCpp] = useState(false);

  // Playground States
  const [userCodeDraft, setUserCodeDraft] = useState<Record<string, string>>({});
  const [simulating, setSimulating] = useState(false);
  const [simResult, setSimResult] = useState<{ success: boolean; message: string; output?: string } | null>(null);

  // Interactive Timing for Session
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timerActive, setTimerActive] = useState(true);

  // Mistake text input state
  const [newPersonalMistakeInput, setNewPersonalMistakeInput] = useState('');

  // Build the list of available weeks and topics for filtering dynamically
  const availableWeeks = Array.from(new Set(exercises.map((e) => e.weekId || '')))
    .filter(Boolean)
    .sort((a, b) => {
      const numA = parseInt(a.replace('week_', ''), 10) || 0;
      const numB = parseInt(b.replace('week_', ''), 10) || 0;
      return numA - numB;
    });

  const availableTopics = Array.from(new Set(exercises.map((e) => e.topic || '')))
    .filter(Boolean)
    .sort();

  // Apply filters on the loaded exercises
  const filteredExercises = exercises.filter((ex) => {
    if (filterWeek !== 'all' && ex.weekId !== filterWeek) return false;
    if (filterTopic !== 'all' && ex.topic !== filterTopic) return false;
    if (filterDifficulty !== 'all' && ex.difficulty.toLowerCase() !== filterDifficulty.toLowerCase()) return false;
    if (filterStatus !== 'all' && ex.status.toLowerCase() !== filterStatus.toLowerCase()) return false;
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      const matchTitle = ex.title.toLowerCase().includes(term);
      const matchStatement = ex.statement.toLowerCase().includes(term);
      const matchTopic = ex.topic.toLowerCase().includes(term);
      return matchTitle || matchStatement || matchTopic;
    }
    return true;
  });

  // Pick the currently selected exercise
  // Fallback pattern: 1. activeExId, 2. first item of filtered list, 3. first item of total exercises
  const selectedEx =
    exercises.find((e) => e.id === activeExId) ||
    filteredExercises[0] ||
    exercises[0] ||
    null;

  // Sync state if initialExerciseId updates
  useEffect(() => {
    if (initialExerciseId) {
      setActiveExId(initialExerciseId);
    }
  }, [initialExerciseId]);

  // Handle auto-populating initial template or loaded user draft
  useEffect(() => {
    if (selectedEx) {
      if (!userCodeDraft[selectedEx.id]) {
        // Prepare boilerplate
        const boilerplate = `// ===============================================\n// DSA A+ REHEARSAL PLAYGROUND\n// Bài tập: ${selectedEx.title}\n// Topic: ${selectedEx.topic}\n// ===============================================\n#include <iostream>\n#include <vector>\nusing namespace std;\n\n// Gõ mã nguồn C++ của bạn ở đây để luyện trí nhớ...\n\nint main() {\n    // Đọc dữ liệu mẫu và in kết quả\n    cout << "DSA A+" << endl;\n    return 0;\n}`;
        setUserCodeDraft((prev) => ({ ...prev, [selectedEx.id]: boilerplate }));
      }
      setSimResult(null);
    }
  }, [selectedEx?.id]);

  // Timer counter
  useEffect(() => {
    let interval: any = null;
    if (timerActive) {
      interval = setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Safe checklist getters
  const getExerciseChecklist = (ex: Exercise) => {
    return ex.checklist || {
      understand: false,
      knowIo: false,
      writeIdea: false,
      writePseudocode: false,
      writeCpp: false,
      analyzeComplexity: false,
      knowCommonMistakes: false,
    };
  };

  // Toggle checklist value & save to store
  const handleToggleChecklist = (key: keyof NonNullable<Exercise['checklist']>) => {
    if (!selectedEx) return;
    const currentCl = getExerciseChecklist(selectedEx);
    const updatedCl = { ...currentCl, [key]: !currentCl[key] };
    updateExercise(selectedEx.id, { checklist: updatedCl });
  };

  // Check how many checks completed in the checklist for overall metrics
  const getCompletedChecklistCount = (ex: Exercise) => {
    const cl = getExerciseChecklist(ex);
    return Object.values(cl).filter(Boolean).length;
  };

  // Copying helper scripts
  const handleCopyPseudocode = () => {
    if (!selectedEx) return;
    navigator.clipboard.writeText(selectedEx.pseudocode || '// Không có mã giả.');
    setCopiedPseudocode(true);
    setTimeout(() => setCopiedPseudocode(false), 2000);
  };

  const handleCopyCppCode = () => {
    if (!selectedEx) return;
    navigator.clipboard.writeText(selectedEx.cppCode || '// Không có mã nguồn.');
    setCopiedCpp(true);
    setTimeout(() => setCopiedCpp(false), 2000);
  };

  // Actions requested
  const handleMarkAsDone = () => {
    if (!selectedEx) return;
    const currentCount = selectedEx.attemptCount || 0;
    updateExercise(selectedEx.id, {
      status: 'mastered',
      attemptCount: currentCount + 1,
      lastAttemptAt: new Date().toISOString()
    });
    // Record study session (adds progress time)
    const minutesMinutes = Math.max(1, Math.round(secondsElapsed / 60));
    addStudySession(minutesMinutes, 'exercise', [], [selectedEx.id]);
    setSecondsElapsed(0);
    showToast(`Đã đánh dấu bài "${selectedEx.title}" là MASTERED (Luyện xong)! Hệ thống đã ghi nhận nhật ký của bạn.`, 'success');
  };

  const handleNeedReview = () => {
    if (!selectedEx) return;
    updateExercise(selectedEx.id, {
      status: 'review',
      needReview: true
    });
    showToast(`Đã đưa bài "${selectedEx.title}" vào danh sách ôn tập kĩ càng!`, 'info');
  };

  const handleIncreaseAttempt = () => {
    if (!selectedEx) return;
    const currentCount = selectedEx.attemptCount || 0;
    updateExercise(selectedEx.id, {
      attemptCount: currentCount + 1,
      lastAttemptAt: new Date().toISOString()
    });
  };

  const handleResetDoing = () => {
    if (!selectedEx) return;
    const currentCount = selectedEx.attemptCount || 0;
    updateExercise(selectedEx.id, {
      status: 'doing',
      attemptCount: currentCount + 1,
      lastAttemptAt: new Date().toISOString(),
      confidenceScore: Math.min(selectedEx.confidenceScore || 50, 50), // downgrade if restarting
      checklist: {
        understand: false,
        knowIo: false,
        writeIdea: false,
        writePseudocode: false,
        writeCpp: false,
        analyzeComplexity: false,
        knowCommonMistakes: false,
      }
    });
    setSecondsElapsed(0);
    showToast(`Đã bắt đầu lượt giải bài mới cho "${selectedEx.title}". Đang đếm lại giờ từ 00:00.`, 'info');
  };

  const handleRunCodeTrial = () => {
    if (!selectedEx) return;
    setSimulating(true);
    setSimResult(null);

    // Auto mark status to doing if it's todo
    if (selectedEx.status === 'todo' || selectedEx.status === 'Chưa làm') {
      updateExercise(selectedEx.id, { status: 'doing' });
    }

    setTimeout(() => {
      setSimulating(false);
      // Simulate validation results matching testCases samples
      const sampleTestCaseMatched = selectedEx.sampleOutput ? true : false;
      setSimResult({
        success: sampleTestCaseMatched,
        message: 'Hoàn tất mô phỏng biên dịch và kiểm tra giải thuật thành công!',
        output: selectedEx.sampleOutput || 'Output standard output: N/A'
      });
    }, 1200);
  };

  // Confident Score Updater
  const handleConfidenceScoreChange = (score: number) => {
    if (!selectedEx) return;
    // Rule: confidenceScore thấp hơn 60 thì tự đưa vào danh sách cần ôn (Need Review)
    const willNeedReview = score < 60;
    updateExercise(selectedEx.id, {
      confidenceScore: score,
      status: willNeedReview ? 'review' : selectedEx.status,
      needReview: willNeedReview ? true : selectedEx.needReview
    });
  };

  // Add Personal Mistake array handlers
  const handleAddPersonalMistake = () => {
    if (!selectedEx || !newPersonalMistakeInput.trim()) return;
    const currentMistakes = selectedEx.personalMistakes || [];
    const updatedMistakes = [...currentMistakes, newPersonalMistakeInput.trim()];
    updateExercise(selectedEx.id, { personalMistakes: updatedMistakes });
    setNewPersonalMistakeInput('');
  };

  const handleDeletePersonalMistake = (indexToDelete: number) => {
    if (!selectedEx) return;
    const currentMistakes = selectedEx.personalMistakes || [];
    const updatedMistakes = currentMistakes.filter((_, i) => i !== indexToDelete);
    updateExercise(selectedEx.id, { personalMistakes: updatedMistakes });
  };

  // Helper translations
  const getDifficultyColor = (diff: Difficulty) => {
    const d = String(diff).toLowerCase();
    if (d === 'easy' || d === 'dễ') return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
    if (d === 'medium' || d === 'trung bình') return 'bg-amber-500/15 text-amber-400 border-amber-500/20';
    if (d === 'hard' || d === 'khó') return 'bg-rose-500/15 text-rose-450 border-rose-500/20';
    return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30 font-bold'; // A+
  };

  const getStatusLabelTextAndColor = (status: ExerciseStatus) => {
    const s = String(status).toLowerCase();
    switch (s) {
      case 'mastered':
        return { label: 'Tuyệt đỉnh', color: 'text-emerald-400 bg-emerald-500/5 border-emerald-500/20' };
      case 'done':
      case 'đã xong':
        return { label: 'Đã hoàn tất', color: 'text-blue-400 bg-blue-500/5 border-blue-500/10' };
      case 'review':
        return { label: 'Cần ôn lại ⚠️', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20 font-bold' };
      case 'doing':
      case 'đang làm':
        return { label: 'Đang làm', color: 'text-amber-400 bg-amber-500/5 border-amber-500/10' };
      default:
        return { label: 'Chưa làm', color: 'text-zinc-400 bg-zinc-900 border-zinc-805' };
    }
  };

  return (
    <div className="space-y-6" id="code-trainer-workspace-page">
      
      {/* 1. Header Navigation Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="space-y-1 text-left">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-650 text-white rounded-lg leading-none">
              <Terminal className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-2xl font-display font-extrabold text-zinc-100 flex items-center gap-2">
                A+ DSA Code Training Center
              </h1>
              <p className="text-xs text-zinc-400">
                Luyện tư duy thuật toán, cấu trúc dữ liệu, nháp mã giả và tối ưu hóa phản xạ vượt qua kỳ thi môn cấu trúc giải thuật đạt điểm A+.
              </p>
            </div>
          </div>
        </div>

        {/* Stopwatch & General controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Real-time Counter stopwatch */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span className="font-mono font-bold text-zinc-200">Thời gian làm bài: {formatTime(secondsElapsed)}</span>
            <button
              onClick={() => setTimerActive(!timerActive)}
              className="ml-2 bg-zinc-900 hover:bg-zinc-800 text-[9px] uppercase px-2 py-0.5 rounded border border-zinc-750 font-mono text-zinc-400 active:text-zinc-200"
            >
              {timerActive ? 'Stop' : 'Run'}
            </button>
          </div>

          {/* Exam Mode button with visual active status */}
          <button
            onClick={() => {
              setIsExamMode(!isExamMode);
              setRevealSolutionInExam(false);
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition duration-200 ${
              isExamMode
                ? 'bg-rose-600 text-zinc-50 border border-rose-500 shadow-md animate-pulse'
                : 'bg-zinc-900 text-zinc-300 border border-zinc-800 hover:border-zinc-700'
            }`}
          >
            {isExamMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>Chế độ: {isExamMode ? 'Phòng Thi (Đang Hạn chế)' : 'Luyện tự do (Mở)'}</span>
          </button>
        </div>
      </div>

      {/* 2. Responsive 3-Column main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* ========================================================== */}
        {/* COLUMN 1: LEFT SIDEBAR FILTERS & COMPREHENSIVE LIST        */}
        {/* ========================================================== */}
        <div className="lg:col-span-3 bg-[#0c0c0e]/95 border border-zinc-850 rounded-2xl p-4 flex flex-col space-y-4 max-h-[85vh] overflow-hidden">
          
          {/* Quick Filter Title */}
          <div className="flex items-center justify-between text-xs font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-850 pb-2">
            <span className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-indigo-400" />
              Bộ lọc bài tập ({filteredExercises.length})
            </span>
            <button 
              onClick={() => {
                setFilterWeek('all');
                setFilterTopic('all');
                setFilterDifficulty('all');
                setFilterStatus('all');
                setSearchTerm('');
              }}
              className="text-[9px] lowercase bg-zinc-900 text-zinc-500 hover:text-indigo-400 px-1.5 py-0.5 rounded"
            >
              reset
            </button>
          </div>

          {/* Search box */}
          <input
            type="text"
            placeholder="Tìm kiếm bài tập..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 text-xs rounded-lg p-2.5 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />

          {/* Collapsible filters menu */}
          <div className="space-y-2 text-left text-xs font-sans">
            
            {/* Week select */}
            <div>
              <label className="text-zinc-500 font-bold text-[10px] uppercase block mb-1">Theo Tuần</label>
              <select
                value={filterWeek}
                onChange={(e) => setFilterWeek(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 p-2 rounded-lg"
              >
                <option value="all">Tất cả các tuần (Week 1-15)</option>
                {availableWeeks.map((wk) => (
                  <option key={wk} value={wk}>
                    Week {wk.replace('week_', '')}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic dropdown */}
            <div>
              <label className="text-zinc-500 font-bold text-[10px] uppercase block mb-1">Chủ đề (Topic)</label>
              <select
                value={filterTopic}
                onChange={(e) => setFilterTopic(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 p-2 rounded-lg"
              >
                <option value="all">Tất cả chủ đề</option>
                {availableTopics.map((tp) => (
                  <option key={tp} value={tp}>
                    {tp}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-zinc-500 font-bold text-[10px] uppercase block mb-1">Độ khó</label>
                <select
                  value={filterDifficulty}
                  onChange={(e) => setFilterDifficulty(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 p-1.5 rounded-lg"
                >
                  <option value="all">Tất cả</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                  <option value="a-plus">🎯 A+</option>
                </select>
              </div>

              <div>
                <label className="text-zinc-500 font-bold text-[10px] uppercase block mb-1">Trạng thái</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 p-1.5 rounded-lg"
                >
                  <option value="all">Tất cả</option>
                  <option value="todo">Chưa làm</option>
                  <option value="doing">Đang làm</option>
                  <option value="review">Cần ôn ⚠️</option>
                  <option value="mastered">Tuyệt đỉnh</option>
                </select>
              </div>
            </div>

          </div>

          {/* Exercises list (Scrollable) */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1" id="filtered-exercise-list">
            {filteredExercises.length === 0 ? (
              <div className="py-8 text-center text-zinc-650 italic text-xs">
                Không tìm thấy bài tập nào khớp bộ lọc.
              </div>
            ) : (
              filteredExercises.map((ex) => {
                const isActive = selectedEx?.id === ex.id;
                const completedClChecks = getCompletedChecklistCount(ex);
                const statusDetails = getStatusLabelTextAndColor(ex.status);
                
                return (
                  <div
                    key={ex.id}
                    onClick={() => setActiveExId(ex.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all duration-150 ${
                      isActive
                        ? 'border-indigo-600 bg-indigo-950/20 text-indigo-505'
                        : 'border-zinc-850 hover:border-zinc-700 hover:bg-zinc-910/20 text-zinc-400'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1">
                      <span className="font-mono text-[9px] uppercase font-bold text-zinc-500 px-1 py-0.2 bg-zinc-950 rounded border border-zinc-850">
                        {ex.weekId ? ex.weekId.toUpperCase().replace('_', ' ') : 'N/A'}
                      </span>
                      <span className={`text-[8px] px-1 font-mono uppercase font-bold border rounded ${getDifficultyColor(ex.difficulty)}`}>
                        {ex.difficulty}
                      </span>
                    </div>

                    <h4 className={`text-xs font-bold mt-1.5 line-clamp-1 transition-colors ${isActive ? 'text-zinc-100' : 'text-zinc-300'}`}>
                      {ex.title}
                    </h4>

                    <div className="flex justify-between items-center text-[10px] mt-2 border-t border-zinc-900/40 pt-1.5">
                      <span className="font-sans text-zinc-450 truncate max-w-[100px]">{ex.topic}</span>
                      <span className={`text-[9.5px] px-1.5 rounded font-medium ${statusDetails.color}`}>
                        {statusDetails.label}
                      </span>
                    </div>

                    {/* Completion bar of checklist */}
                    <div className="mt-1.5 space-y-0.5" title={`${completedClChecks} trên 7 tiêu chí A+`}>
                      <div className="flex justify-between text-[8px] text-zinc-650">
                        <span>Checklist A+</span>
                        <span>{completedClChecks}/7</span>
                      </div>
                      <div className="w-full bg-zinc-950 h-1 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-500 h-full rounded-full transition-all" 
                          style={{ width: `${(completedClChecks / 7) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* ========================================================== */}
        {/* COLUMN 2: PROBLEM DETAILS & STATEMENTS AND A+ CHECKLIST    */}
        {/* ========================================================== */}
        <div className="lg:col-span-4 bg-[#0c0c0e]/95 border border-zinc-850 rounded-2xl p-5 flex flex-col space-y-4 max-h-[85vh] overflow-y-auto">
          
          {selectedEx ? (
            <div className="space-y-4 text-left">
              
              {/* Header metrics */}
              <div className="border-b border-zinc-850 pb-3.5 space-y-2">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="text-[10px] font-mono uppercase font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/10">
                    Week {selectedEx.weekId ? selectedEx.weekId.replace('week_', '') : ''}
                  </span>
                  <span className={`text-[9px] font-mono px-2 py-0.5 border rounded uppercase font-bold ${getDifficultyColor(selectedEx.difficulty)}`}>
                    难度: {selectedEx.difficulty}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-sans italic">
                    Nguồn: {selectedEx.source || 'DSA LAB'}
                  </span>
                </div>

                <h2 className="text-lg font-display font-extrabold text-zinc-100 leading-tight">
                  {selectedEx.title}
                </h2>

                <div className="flex items-center gap-2 mt-2 bg-zinc-950 p-2 rounded-lg border border-zinc-850 text-xs">
                  <Award className="w-4 h-4 text-amber-500 shrink-0" />
                  <div className="text-zinc-400">
                    Sự tự tin: <strong className="text-zinc-200">{selectedEx.confidenceScore || 50}%</strong> | Lượt thử: <strong className="text-zinc-200">{selectedEx.attemptCount || 0} lượt</strong>
                  </div>
                </div>
              </div>

              {/* Problem Statement rendering */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-zinc-200 uppercase tracking-widest flex items-center gap-1.5 select-none">
                  <FileText className="w-3.5 h-3.5 text-indigo-400" />
                  Đề bài & Mô tả
                </h3>
                <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-900 text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap select-text selection:bg-indigo-500/30 selection:text-white-200">
                  {selectedEx.statement}
                </div>
              </div>

              {/* Constraints Box (Crucial for A+) */}
              {selectedEx.constraints && (
                <div className="space-y-1.5 bg-rose-500/5 p-3 rounded-lg border border-rose-500/10 text-xs">
                  <div className="flex items-center gap-1.5 text-rose-450 font-bold uppercase text-[10px] tracking-wider">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                    Ràng buộc dữ liệu khách quan (Constraints)
                  </div>
                  <p className="text-zinc-400 italic leading-normal select-all">{selectedEx.constraints}</p>
                </div>
              )}

              {/* Format details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Định dạng Input</span>
                  <p className="text-zinc-300 leading-normal">{selectedEx.inputFormat || 'Dữ liệu phân mảnh tiêu chuẩn'}</p>
                </div>
                <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Định dạng Output</span>
                  <p className="text-zinc-300 leading-normal">{selectedEx.outputFormat || 'Đáp số in ra dòng tiêu chuẩn'}</p>
                </div>
              </div>

              {/* Sample test cases block */}
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 space-y-3">
                <div className="text-[10px] font-bold uppercase text-indigo-400 block tracking-wider font-mono">
                  🔥 Minh họa (Sample IO Cases)
                </div>
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-zinc-500 block font-mono text-[10px]">Sample Input:</span>
                    <pre className="p-2.5 bg-zinc-900 rounded border border-zinc-800 font-mono text-indigo-300 overflow-x-auto mt-1 whitespace-pre-wrap select-all">{selectedEx.sampleInput}</pre>
                  </div>
                  <div>
                    <span className="text-zinc-500 block font-mono text-[10px]">Sample Output:</span>
                    <pre className="p-2.5 bg-zinc-900 rounded border border-zinc-800 font-mono text-emerald-400 overflow-x-auto mt-1 whitespace-pre-wrap select-all">{selectedEx.sampleOutput}</pre>
                  </div>
                </div>
              </div>

              {/* A+ Checklist Interactive Zone */}
              <div className="border-t border-zinc-850 pt-4 space-y-3">
                <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-widest flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-400" />
                  A+ checklist kiểm định từng bài
                </h3>
                <p className="text-[10px] text-zinc-400">
                  Hãy tự kiểm tra kiến thức bản thân theo thang tiêu chí thi thố điểm A+. Bấm tích để lưu lại tiến trình ghi nhớ của bạn:
                </p>

                <div className="space-y-2 text-xs font-sans">
                  {/* Understand Problem */}
                  <label className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-950 border border-zinc-900/80 hover:bg-zinc-900/40 cursor-pointer transition select-none">
                    <input
                      type="checkbox"
                      checked={getExerciseChecklist(selectedEx).understand}
                      onChange={() => handleToggleChecklist('understand')}
                      className="w-4 h-4 accent-indigo-505 rounded text-indigo-500"
                    />
                    <div className="text-left">
                      <span className="font-semibold text-zinc-200 block leading-tight">1. Hiểu cặn kẽ yêu cầu đề</span>
                      <span className="text-[9.5px] text-zinc-550">Phác thảo được hướng đi tổng quan, nắm rõ từng biến cố.</span>
                    </div>
                  </label>

                  {/* Know IO */}
                  <label className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-950 border border-zinc-900/80 hover:bg-zinc-900/40 cursor-pointer transition select-none">
                    <input
                      type="checkbox"
                      checked={getExerciseChecklist(selectedEx).knowIo}
                      onChange={() => handleToggleChecklist('knowIo')}
                      className="w-4 h-4 accent-indigo-505 rounded text-indigo-500"
                    />
                    <div className="text-left">
                      <span className="font-semibold text-zinc-200 block leading-tight">2. Thuộc lòng Input / Output</span>
                      <span className="text-[9.5px] text-zinc-550">Nắm dứt điểm kiểu dữ liệu dòng, khống chế chuỗi/mảng thô.</span>
                    </div>
                  </label>

                  {/* Write Idea */}
                  <label className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-950 border border-zinc-900/80 hover:bg-zinc-900/40 cursor-pointer transition select-none">
                    <input
                      type="checkbox"
                      checked={getExerciseChecklist(selectedEx).writeIdea}
                      onChange={() => handleToggleChecklist('writeIdea')}
                      className="w-4 h-4 accent-indigo-505 rounded text-indigo-500"
                    />
                    <div className="text-left">
                      <span className="font-semibold text-zinc-200 block leading-tight">3. Biết cách triển khai ý tưởng (Idea)</span>
                      <span className="text-[9.5px] text-zinc-550">Nắm giải pháp dứt điểm: Hash Table, Two pointers, Stack, Queue...</span>
                    </div>
                  </label>

                  {/* Write Pseudocode */}
                  <label className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-950 border border-zinc-900/80 hover:bg-zinc-900/40 cursor-pointer transition select-none">
                    <input
                      type="checkbox"
                      checked={getExerciseChecklist(selectedEx).writePseudocode}
                      onChange={() => handleToggleChecklist('writePseudocode')}
                      className="w-4 h-4 accent-indigo-505 rounded text-indigo-500"
                    />
                    <div className="text-left">
                      <span className="font-semibold text-zinc-200 block leading-tight">4. Viết được mã giả thành thục</span>
                      <span className="text-[9.5px] text-zinc-550">Thuộc khung giải thuật cơ bản không cần tra tài liệu.</span>
                    </div>
                  </label>

                  {/* Compile C++ */}
                  <label className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-950 border border-zinc-900/80 hover:bg-zinc-900/40 cursor-pointer transition select-none">
                    <input
                      type="checkbox"
                      checked={getExerciseChecklist(selectedEx).writeCpp}
                      onChange={() => handleToggleChecklist('writeCpp')}
                      className="w-4 h-4 accent-indigo-505 rounded text-indigo-500"
                    />
                    <div className="text-left">
                      <span className="font-semibold text-zinc-200 block leading-tight">5. Gõ code C++ chạy trơn tru</span>
                      <span className="text-[9.5px] text-zinc-550">Khai báo cấu trúc struct, con trỏ mảng, lặp vòng chính xác.</span>
                    </div>
                  </label>

                  {/* Analyze Complexity */}
                  <label className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-950 border border-zinc-900/80 hover:bg-zinc-900/40 cursor-pointer transition select-none">
                    <input
                      type="checkbox"
                      checked={getExerciseChecklist(selectedEx).analyzeComplexity}
                      onChange={() => handleToggleChecklist('analyzeComplexity')}
                      className="w-4 h-4 accent-indigo-505 rounded text-indigo-500"
                    />
                    <div className="text-left">
                      <span className="font-semibold text-zinc-200 block leading-tight">6. Phân tích độ phức tạp (Time/Space)</span>
                      <span className="text-[9.5px] text-zinc-550">Nắm rõ O(N log N), O(N), O(1) để phản biện cùng giảng viên.</span>
                    </div>
                  </label>

                  {/* Know Common Mistakes */}
                  <label className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-950 border border-zinc-900/80 hover:bg-zinc-900/40 cursor-pointer transition select-none">
                    <input
                      type="checkbox"
                      checked={getExerciseChecklist(selectedEx).knowCommonMistakes}
                      onChange={() => handleToggleChecklist('knowCommonMistakes')}
                      className="w-4 h-4 accent-indigo-505 rounded text-indigo-500"
                    />
                    <div className="text-left">
                      <span className="font-semibold text-zinc-200 block leading-tight">7. Khắc phục lỗi hay mắc phải</span>
                      <span className="text-[9.5px] text-zinc-550">Ghi lại vết lỗi sai ngớ ngẩn (quên reset loop, nốt rỗng...) để tránh lặp lại.</span>
                    </div>
                  </label>
                </div>
              </div>

            </div>
          ) : (
            <div className="py-20 text-center text-zinc-500 italic">
              Vui lòng chọn bài từ cột trái để xem chi tiết.
            </div>
          )}

        </div>

        {/* ========================================================== */}
        {/* COLUMN 3: PLAYGROUND, WORKSPACE, SOLUTIONS & MISTAKE LOGS   */}
        {/* ========================================================== */}
        <div className="lg:col-span-5 flex flex-col space-y-4 max-h-[85vh] overflow-hidden">
          
          {selectedEx ? (
            <>
              {/* Tabs list selecting what activity right side is performing */}
              <div className="bg-zinc-900 border border-zinc-855 rounded-xl p-1 flex items-center justify-between shrink-0 font-sans">
                <div className="flex gap-0.5 overflow-x-auto">
                  <button
                    onClick={() => setActiveWorkspaceTab('editor')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                      activeWorkspaceTab === 'editor' ? 'bg-indigo-650 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    Bàn làm bài
                  </button>

                  <button
                    disabled={isExamMode && !revealSolutionInExam}
                    onClick={() => setActiveWorkspaceTab('guideline')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-30 ${
                      activeWorkspaceTab === 'guideline' ? 'bg-indigo-650 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    Ý tưởng & Mã giả
                  </button>

                  <button
                    disabled={isExamMode && !revealSolutionInExam}
                    onClick={() => setActiveWorkspaceTab('solution')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-30 ${
                      activeWorkspaceTab === 'solution' ? 'bg-indigo-650 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    C++ Giải thuật mẫu
                  </button>

                  <button
                    onClick={() => setActiveWorkspaceTab('mistakes')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                      activeWorkspaceTab === 'mistakes' ? 'bg-indigo-650 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <AlertCircle className="w-3.5 h-3.5 text-rose-455" />
                    Lỗi sai & Tự tin ({selectedEx.personalMistakes?.length || 0})
                  </button>
                </div>

                <div className="text-[9.5px] uppercase font-bold text-zinc-550 pr-2 select-none min-w-[70px] text-right font-mono">
                  State: {selectedEx.status}
                </div>
              </div>

              {/* Core active workspace window rendering */}
              <div className="flex-1 bg-zinc-900 border border-zinc-850 rounded-2xl overflow-hidden flex flex-col min-h-[50vh]">
                
                {/* Visual warning if Exam Mode hides solutions */}
                {isExamMode && !revealSolutionInExam && (activeWorkspaceTab === 'guideline' || activeWorkspaceTab === 'solution') && (
                  <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-4">
                    <ShieldAlert className="w-12 h-12 text-rose-500 animate-bounce" />
                    <div className="space-y-1 max-w-sm">
                      <h4 className="text-zinc-100 font-bold text-sm">Chế độ phòng thi (Exam Mode) đang bật!</h4>
                      <p className="text-zinc-400 text-xs">
                        Tất cả tài liệu chuẩn như Ý tưởng, Mã giả và C++ Lời giải mẫu đều bị ẩn hoàn toàn để bạn tập trung cao độ như ở phòng thi thật.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setRevealSolutionInExam(true);
                        setActiveWorkspaceTab('guideline');
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-505 text-zinc-100 text-xs font-bold rounded-xl shadow cursor-pointer"
                    >
                      Bấm "Xem lời giải" (Kết thúc tự giải)
                    </button>
                  </div>
                )}

                {/* TAB 1: CODE EDITOR WRITER PLAYGROUND */}
                {activeWorkspaceTab === 'editor' && (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    
                    {/* Editor Control Header */}
                    <div className="bg-zinc-950 px-4 py-2.5 border-b border-zinc-850 flex items-center justify-between shrink-0 font-sans">
                      <span className="text-xs text-zinc-500 font-mono flex items-center gap-1.5">
                        <Terminal className="w-4 h-4 text-emerald-400" />
                        editor_draft.cpp (Standard C++)
                      </span>

                      {/* Playground compilation mock */}
                      <div className="flex gap-2">
                        <button
                          onClick={handleRunCodeTrial}
                          disabled={simulating}
                          className="flex items-center gap-1 px-3 py-1 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-emerald-400 border border-emerald-500/20 font-bold text-xs rounded-lg transition shrink-0 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {simulating ? 'Biên dịch...' : 'Chạy thử'}
                        </button>
                      </div>
                    </div>

                    {/* Actual Draft Textarea */}
                    <div className="flex-1 flex flex-col relative overflow-hidden">
                      <textarea
                        value={userCodeDraft[selectedEx.id] || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setUserCodeDraft((prev) => ({ ...prev, [selectedEx.id]: val }));
                        }}
                        className="w-full flex-1 bg-zinc-950 p-4 text-xs font-mono text-zinc-200 outline-none resize-none overflow-y-auto leading-relaxed border-none selection:bg-indigo-500/30"
                        placeholder="// Hãy phác họa ý tưởng và gõ dòng lệnh C++ thô tại đây để rèn luyện nhớ câu..."
                      />

                      {/* Display run output simulations */}
                      {simResult && (
                        <div className="bg-zinc-950 border-t border-zinc-850 p-4 space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-emerald-400 font-bold flex items-center gap-1.5 uppercase tracking-wide text-[10px]">
                              <CheckSquare className="w-4 h-4" />
                              {simResult.message}
                            </span>
                            <button 
                              onClick={() => setSimResult(null)}
                              className="text-zinc-650 hover:text-zinc-405 text-[10px]"
                            >
                              Ẩn
                            </button>
                          </div>
                          <div>
                            <span className="text-zinc-500 block text-[9px] uppercase font-mono">Dữ liệu ra (Program STDOUT output)</span>
                            <pre className="p-2 bg-zinc-900 rounded border border-zinc-800 font-mono text-zinc-300 text-[11px] select-all overflow-x-auto whitespace-pre-wrap leading-tight text-left">
                              {simResult.output}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer Actions Panel */}
                    <div className="bg-zinc-950/90 border-t border-zinc-850 p-4 space-y-3 shrink-0 text-left font-sans">
                      
                      {/* Active state alert in Exam mode */}
                      {isExamMode && (
                        <div className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs flex justify-between items-center text-rose-400">
                          <span className="flex items-center gap-1 font-bold">
                            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                            Đề ôn thi đang khoá lời giải chuẩn!
                          </span>
                          <button 
                            onClick={() => {
                              setRevealSolutionInExam(true);
                              setActiveWorkspaceTab('guideline');
                            }}
                            className="bg-rose-500/20 hover:bg-rose-500/30 px-2 py-0.5 text-[10px] uppercase font-bold text-rose-300 rounded"
                          >
                            Bấm xem giải pháp
                          </button>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 justify-between items-center">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            onClick={handleMarkAsDone}
                            className="px-3.5 py-1.5 bg-emerald-650 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl transition flex items-center gap-1 shadow cursor-pointer active:scale-95"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            Mark as Done
                          </button>

                          <button
                            onClick={handleNeedReview}
                            className="px-3 py-1.5 bg-rose-650 hover:bg-rose-600 text-white font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer active:scale-95"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" />
                            Need Review
                          </button>

                          <button
                            onClick={handleIncreaseAttempt}
                            className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold text-xs rounded-xl border border-zinc-800 transition flex items-center gap-1 cursor-pointer active:scale-95"
                            title="Tăng số lần giải bài tập này trong hồ sơ ghi nhớ"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Lượt thử: +1
                          </button>
                        </div>

                        <button
                          onClick={handleResetDoing}
                          className="px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer"
                          title="Reset trạng thái làm bài, tăng lượt làm, xóa checklist và đếm lại thời gian"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                          Làm lại
                        </button>
                      </div>

                    </div>
                  </div>
                )}

                {/* TAB 2: IDEAS & PSEUDOCODE GUIDE */}
                {activeWorkspaceTab === 'guideline' && (!isExamMode || revealSolutionInExam) && (
                  <div className="flex-1 p-5 space-y-4 overflow-y-auto text-left font-sans text-xs">
                    
                    {/* Sketch Concept Idea */}
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850/60 leading-relaxed space-y-1.5">
                      <h4 className="text-[11px] font-extrabold uppercase text-amber-500 flex items-center gap-1.5 select-none font-display">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        Ý tưởng cốt lõi (Core Sketch Idea)
                      </h4>
                      <p className="text-zinc-350 select-text leading-relaxed font-sans">{selectedEx.idea || 'Chưa cung cấp phác thảo ý tưởng.'}</p>
                    </div>

                    {/* Pseudocode / Mã giả */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-zinc-400 font-bold">
                        <span className="uppercase text-[10px] tracking-wider block font-mono">Bản thiết kế thuật toán (Pseudocode / Mã giả)</span>
                        <button
                          onClick={handleCopyPseudocode}
                          className="flex items-center gap-1 px-2.5 py-1 bg-zinc-950 hover:bg-zinc-800 text-[10px] text-zinc-300 border border-zinc-800 rounded transition"
                        >
                          {copiedPseudocode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedPseudocode ? 'Đã sao chép!' : 'Copy Pseudocode'}</span>
                        </button>
                      </div>

                      <pre className="p-4 bg-zinc-950 rounded-xl border border-zinc-850 text-indigo-300 font-mono text-[11px] select-all overflow-x-auto whitespace-pre-wrap leading-relaxed">
                        {selectedEx.pseudocode || '// Không có mã giả.'}
                      </pre>
                    </div>

                  </div>
                )}

                {/* TAB 3: FULL SOLUTIONS & COMPLEXITY ANALYSIS */}
                {activeWorkspaceTab === 'solution' && (!isExamMode || revealSolutionInExam) && (
                  <div className="flex-1 p-5 space-y-4 overflow-y-auto text-left font-sans text-xs">
                    
                    <div className="bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/10 text-[11px] text-emerald-400 leading-normal">
                      💡 <strong>Mẹo thi cử A+:</strong> Tránh học vẹt dòng code! Hãy chú ý cách thức vận hành biến con trỏ, reset chỉ mục mảng loop và điều kiện biên rỗng để viết trôi chảy trong giấy thi.
                    </div>

                    {/* Time & Space Complexity metadata */}
                    <div className="grid grid-cols-2 gap-3 pb-1 shrink-0">
                      <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-850 space-y-1">
                        <span className="text-[9px] uppercase font-bold text-zinc-500 block font-mono">Thời lượng (Time Complexity)</span>
                        <p className="text-indigo-400 text-sm font-mono font-bold">{selectedEx.complexity?.time || 'N/A'}</p>
                      </div>
                      <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-850 space-y-1">
                        <span className="text-[9px] uppercase font-bold text-zinc-500 block font-mono">Không gian bộ nhớ (Space Complexity)</span>
                        <p className="text-indigo-400 text-sm font-mono font-bold">{selectedEx.complexity?.space || 'N/A'}</p>
                      </div>
                    </div>

                    {/* Full C++ Template Standard Source */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-zinc-400 font-bold">
                        <span className="uppercase text-[10px] tracking-wider block font-mono">Biểu diễn C++ chuẩn cho bài thi (Source C++)</span>
                        <button
                          onClick={handleCopyCppCode}
                          className="flex items-center gap-1 px-2.5 py-1 bg-zinc-950 hover:bg-zinc-800 text-[10px] text-zinc-300 border border-zinc-800 rounded transition"
                        >
                          {copiedCpp ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedCpp ? 'Đã sao chép!' : 'Copy C++ Code'}</span>
                        </button>
                      </div>

                      <pre className="p-4 bg-zinc-950 rounded-xl border border-zinc-850 text-zinc-200 font-mono text-[11.5px] select-all overflow-x-auto whitespace-pre-wrap leading-relaxed">
                        {selectedEx.cppCode || '// Không có code mẫu.'}
                      </pre>
                    </div>

                  </div>
                )}

                {/* TAB 4: MISTAKES LOGS & RATINGS INTERACTIVE */}
                {activeWorkspaceTab === 'mistakes' && (
                  <div className="flex-1 p-5 space-y-5 overflow-y-auto text-left font-sans text-xs">
                    
                    {/* Common Mistakes */}
                    {selectedEx.commonMistakes && selectedEx.commonMistakes.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-zinc-450 font-bold text-[10px] uppercase tracking-wider block text-rose-450">
                          🎯 Sai lầm chung thường gặp (Sổ tay giáo trình)
                        </span>
                        <div className="bg-rose-500/5 p-4 rounded-xl border border-rose-500/10 space-y-2 text-[11px] text-zinc-300">
                          {selectedEx.commonMistakes.map((mis, idx) => (
                            <div key={idx} className="flex gap-2 items-start leading-relaxed">
                              <span className="text-rose-400 font-bold">❌</span>
                              <p className="select-text">{mis}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* CONFIDENCE SCORE SLIDER (auto adds review flags if < 60) */}
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 space-y-3">
                      <div className="flex justify-between items-center text-zinc-400 font-bold">
                        <span className="uppercase text-[10px] tracking-wider block font-mono">Mức độ tự tin vượt ải (Confidence Score)</span>
                        <span className={`font-mono font-bold text-xs ${selectedEx.confidenceScore < 60 ? 'text-rose-400 animate-pulse' : 'text-emerald-450'}`}>
                          {selectedEx.confidenceScore || 50}%
                        </span>
                      </div>

                      <div className="space-y-1">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="5"
                          value={selectedEx.confidenceScore || 50}
                          onChange={(e) => handleConfidenceScoreChange(parseInt(e.target.value, 10))}
                          className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-505"
                        />
                        <div className="flex justify-between text-[9px] text-zinc-550 font-mono">
                          <span>0% (Yếu)</span>
                          <span className="text-indigo-400/80 font-semibold">60% (Sàn ôn tập)</span>
                          <span>100% (Thuộc làu)</span>
                        </div>
                      </div>
                      
                      {selectedEx.confidenceScore < 60 && (
                        <p className="text-[10px] text-rose-450 bg-rose-500/10 p-2 rounded border border-rose-500/15">
                          ⚠️ <strong>Tự động lưu trữ ôn tập:</strong> Điểm tự tin của bạn thấp hơn 60. Hệ thống đã tự gắn cờ ưu tiên (Need Review) cho bài này xuất hiện nổi bật tại Dashboard và Chế độ phòng thi.
                        </p>
                      )}
                    </div>

                    {/* Personal mistakes input & logging list */}
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <span className="text-zinc-400 font-bold text-[10px] uppercase tracking-wider block font-mono">
                          📝 Nhật ký sai lầm cá nhân của bạn ({selectedEx.personalMistakes?.length || 0})
                        </span>
                        <p className="text-[10px] text-zinc-500 leading-normal">
                          Hãy note trực tiếp các điểm sai bạn hay mắc phải khi giải bài này (quên xử lí mảng rỗng, nhầm index lặp, con trỏ NULL...) để ghi cốt khắc tủy không bị trừ điểm oan.
                        </p>
                      </div>

                      {/* Display Personal Error Log lists */}
                      <div className="space-y-1.5">
                        {(!selectedEx.personalMistakes || selectedEx.personalMistakes.length === 0) ? (
                          <p className="text-zinc-650 italic text-[10.5px]">Chưa ghi nhận sai sót cá nhân nào đối với câu hỏi này. Tốt lắm!</p>
                        ) : (
                          selectedEx.personalMistakes.map((err, i) => (
                            <div 
                              key={i} 
                              className="flex items-center justify-between p-2.5 bg-zinc-950 border border-zinc-850 hover:border-zinc-800 rounded-lg group text-zinc-305 transition"
                            >
                              <div className="flex gap-2 items-start leading-tight pr-2 select-text">
                                <span className="text-amber-500 font-bold text-[10px]">📌</span>
                                <span className="font-sans leading-relaxed text-[11px]">{err}</span>
                              </div>
                              <button
                                onClick={() => handleDeletePersonalMistake(i)}
                                className="text-zinc-600 hover:text-rose-455 transition p-1 cursor-pointer shrink-0"
                                title="Xóa lỗi này"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Input logger creator */}
                      <div className="flex gap-2 pt-2 border-t border-zinc-900/60 font-sans">
                        <input
                          type="text"
                          placeholder="Mô tả lỗi sai của bạn... Ví dụ: quên gán null vào node cuối cùng"
                          value={newPersonalMistakeInput}
                          onChange={(e) => setNewPersonalMistakeInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddPersonalMistake();
                          }}
                          className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 text-xs text-zinc-200 outline-none focus:border-indigo-505"
                        />
                        <button
                          onClick={handleAddPersonalMistake}
                          className="px-3.5 py-2 bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl flex items-center gap-1 transition cursor-pointer active:scale-95"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Thêm note
                        </button>
                      </div>

                    </div>

                  </div>
                )}

              </div>
            </>
          ) : (
            <div className="bg-zinc-[#0c0c0e]/95 border border-zinc-850 rounded-2xl p-10 text-center text-zinc-500 italic">
              Vui lòng chọn hoặc điền bài tập.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
