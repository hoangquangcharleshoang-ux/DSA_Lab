import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { MockExamMode, MockExamQuestion } from '../types';
import { 
  GraduationCap, 
  Clock, 
  HelpCircle, 
  ChevronRight, 
  CheckCircle, 
  FileText, 
  Play, 
  ArrowLeft, 
  AlertTriangle, 
  Save, 
  CheckCircle2, 
  Trash2,
  Calendar,
  BookOpen,
  Check,
  Award,
  CircleAlert
} from 'lucide-react';
import ConfirmationModal from '../components/ConfirmationModal';

export default function MockExam() {
  const { 
    exercises, 
    weeks, 
    mockExams, 
    createMockExam, 
    startMockExam, 
    submitMockExam, 
    updateMockExamAnswer, 
    updateMockExamScore, 
    deleteMockExam,
    addStudySession,
    showToast
  } = useStore();

  const [selectedMode, setSelectedMode] = useState<MockExamMode>("30m");
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [activeTabIdx, setActiveTabIdx] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0); // in seconds
  const [viewingHistoryId, setViewingHistoryId] = useState<string | null>(null);
  
  // Custom confirmation modal states
  const [isSubmitConfirmOpen, setIsSubmitConfirmOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [examToDelete, setExamToDelete] = useState<string | null>(null);

  const activeExam = mockExams.find(e => e.id === activeExamId);
  const viewingExam = mockExams.find(e => e.id === viewingHistoryId);

  // Timer countdown hook
  useEffect(() => {
    if (!activeExam || activeExam.status !== 'doing') return;
    
    // Set initial timer if just started
    if (timeLeft === 0 && activeExam.startedAt) {
      const elapsedSeconds = Math.floor((Date.now() - new Date(activeExam.startedAt).getTime()) / 1000);
      const remaining = Math.max(0, (activeExam.durationMinutes * 60) - elapsedSeconds);
      setTimeLeft(remaining);
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeExam, timeLeft]);

  const handleCreateAndStart = () => {
    const examId = createMockExam(selectedMode);
    startMockExam(examId);
    setActiveExamId(examId);
    const examObj = mockExams.find(e => e.id === examId) || { durationMinutes: selectedMode === "30m" ? 30 : selectedMode === "60m" ? 60 : 120 };
    setTimeLeft(examObj.durationMinutes * 60);
    setActiveTabIdx(0);
    setViewingHistoryId(null);
  };

  const handleAutoSubmit = () => {
    if (!activeExamId) return;
    submitMockExam(activeExamId);
    // Record study session duration
    const examObj = mockExams.find(e => e.id === activeExamId);
    if (examObj) {
      addStudySession(examObj.durationMinutes, 'exam', undefined, examObj.questions.map(q => q.exerciseId));
    }
    showToast('⏱️ Hết thời gian làm bài! Đề thi đã tự động được nộp.', 'info');
  };

  const handleSubmitManual = () => {
    if (!activeExamId) return;
    setIsSubmitConfirmOpen(true);
  };

  const confirmSubmitManual = () => {
    if (!activeExamId) return;
    submitMockExam(activeExamId);
    const examObj = mockExams.find(e => e.id === activeExamId);
    if (examObj) {
      addStudySession(examObj.durationMinutes, 'exam', undefined, examObj.questions.map(q => q.exerciseId));
    }
    setActiveExamId(null);
    setViewingHistoryId(activeExamId);
    setActiveTabIdx(0);
    setIsSubmitConfirmOpen(false);
    showToast('Đã nộp bài thi thành công! Hãy bắt đầu tự chấm điểm phản xạ.', 'success');
  };

  const confirmDeleteExam = () => {
    if (examToDelete) {
      deleteMockExam(examToDelete);
      if (viewingHistoryId === examToDelete) {
        setViewingHistoryId(null);
      }
      setExamToDelete(null);
      showToast('Đã xóa bỏ kỳ thi tuyển thử thành công!', 'success');
    }
    setIsDeleteConfirmOpen(false);
  };

  const handleTypeAnswer = (questionId: string, txt: string) => {
    if (!activeExamId) return;
    updateMockExamAnswer(activeExamId, questionId, txt);
  };

  const handleGradeScore = (examId: string, questionId: string, score: number) => {
    updateMockExamScore(examId, questionId, score);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Render taking active exam mode
  if (activeExam) {
    const questions = activeExam.questions;
    const currentQ = questions[activeTabIdx];
    const isTheory = currentQ?.section === "theory";
    const refExercise = !isTheory ? exercises.find(e => e.id === currentQ?.exerciseId) : null;
    const isTimeUrgent = timeLeft < 300; // under 5 minutes

    return (
      <div className="space-y-6 text-left" id="active-mock-exam-taking-view">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
              <span className="text-[10px] font-bold text-rose-450 uppercase tracking-widest">Đang tính giờ thi thử</span>
            </div>
            <h2 className="text-lg font-bold font-display text-zinc-100">{activeExam.title}</h2>
            <p className="text-xs text-zinc-400">Không tải lại trang, tập trung phản xạ thuật toán nhanh nhất.</p>
          </div>

          <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border transition ${isTimeUrgent ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 animate-pulse' : 'bg-zinc-950 border-zinc-800 text-indigo-400'}`}>
            <Clock className="w-5 h-5" />
            <div className="text-right">
              <span className="text-[9px] uppercase tracking-wide block text-zinc-500">Thời gian còn lại</span>
              <span className="text-xl font-mono font-extrabold">{formatTime(timeLeft)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question List Sidebar */}
          <div className="lg:col-span-3 space-y-3">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-3">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Tiến độ câu hỏi ({questions.length})</span>
              <div className="space-y-2">
                {questions.map((q, idx) => {
                  const isTabActive = activeTabIdx === idx;
                  const hasAnswer = (q.userAnswer && q.userAnswer.trim().length > 3);
                  return (
                    <button
                      key={q.id}
                      onClick={() => setActiveTabIdx(idx)}
                      className={`w-full p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between text-xs ${
                        isTabActive 
                          ? 'bg-indigo-600 border-indigo-505 text-zinc-550 font-bold shadow-md' 
                          : 'bg-zinc-950 border-zinc-850 text-zinc-300 hover:bg-zinc-900'
                      }`}
                    >
                      <div className="truncate pr-1">
                        <span className="text-[9px] font-mono uppercase block opacity-70">Câu {idx + 1} - {q.section}</span>
                        <span className="font-semibold block truncate">{q.title}</span>
                      </div>
                      {hasAnswer && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0"></span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-zinc-800 mt-2">
                <button
                  onClick={handleSubmitManual}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-zinc-100 font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition flex items-center justify-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  NỘP BÀI THI THỬ
                </button>
              </div>
            </div>
          </div>

          {/* Core Question Editor */}
          <div className="lg:col-span-9 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5">
            {currentQ && (
              <div className="space-y-4">
                <div className="border-b border-zinc-800 pb-3 flex justify-between items-center bg-zinc-950/20 p-2.5 rounded-lg">
                  <div>
                    <span className="px-2.5 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/15 text-[9px] font-mono font-bold rounded-full uppercase">
                      Câu {activeTabIdx + 1} - Phân hệ: {currentQ.section}
                    </span>
                    <h3 className="text-base font-bold text-zinc-150 mt-1">{currentQ.title}</h3>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-1 bg-zinc-800 text-zinc-400 rounded">
                    {currentQ.difficulty.toUpperCase()}
                  </span>
                </div>

                <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-850 space-y-2">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">Yêu cầu câu hỏi:</span>
                  <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed font-sans">
                    {isTheory ? currentQ.note : refExercise?.statement}
                  </p>
                </div>

                {!isTheory && refExercise && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    <div className="bg-zinc-950 border border-zinc-850 p-3 rounded-lg">
                      <strong className="text-indigo-405 block mb-1 text-[10px] uppercase">Ví dụ INPUT:</strong>
                      <pre className="text-zinc-400 whitespace-pre-wrap">{refExercise.sampleInput || 'N/A'}</pre>
                    </div>
                    <div className="bg-zinc-950 border border-zinc-850 p-3 rounded-lg">
                      <strong className="text-indigo-405 block mb-1 text-[10px] uppercase">Ví dụ OUTPUT đặc thù:</strong>
                      <pre className="text-zinc-400 whitespace-pre-wrap">{refExercise.sampleOutput || 'N/A'}</pre>
                    </div>
                  </div>
                )}

                <div className="space-y-3 pt-2">
                  <span className="text-[10px] uppercase font-bold text-zinc-450 tracking-wider block">Trình bày câu trả lời của bạn:</span>
                  {isTheory ? (
                    <textarea
                      value={currentQ.userAnswer || ''}
                      onChange={(e) => handleTypeAnswer(currentQ.id, e.target.value)}
                      placeholder="Nhập kiến thuyết phân tích tại đây..."
                      className="w-full bg-zinc-955 border border-zinc-800 text-xs text-zinc-200 rounded-xl p-4 min-h-[180px] font-sans leading-relaxed outline-none focus:border-indigo-500"
                    />
                  ) : (
                    <div className="space-y-3">
                      <textarea
                        value={currentQ.userAnswer || ''}
                        onChange={(e) => handleTypeAnswer(currentQ.id, e.target.value)}
                        placeholder="void solve() { // Hãy bổ khuyết mã nguồn hoặc mã giả logic tại đây... }"
                        className="w-full bg-zinc-955 border border-zinc-800 text-xs text-zinc-150 rounded-xl p-4 min-h-[250px] font-mono leading-relaxed outline-none focus:border-indigo-500"
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    disabled={activeTabIdx === 0}
                    onClick={() => setActiveTabIdx(prev => prev - 1)}
                    className="px-4 py-2 text-xs bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed select-none transition"
                  >
                    Quay lại
                  </button>
                  <button
                    disabled={activeTabIdx === questions.length - 1}
                    onClick={() => setActiveTabIdx(prev => prev + 1)}
                    className="px-4 py-2 text-xs bg-indigo-600 hover:bg-indigo-505 text-zinc-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed select-none transition"
                  >
                    Tiếp theo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Render viewing history detail (Reviewed or Submitted)
  if (viewingExam) {
    const questions = viewingExam.questions;
    const currentQ = questions[activeTabIdx];
    const isTheory = currentQ?.section === "theory";
    const refExercise = !isTheory ? exercises.find(e => e.id === currentQ?.exerciseId) : null;

    return (
      <div className="space-y-6 text-left" id="mock-exam-grading-interface">
        <div className="flex items-center justify-between border-b border-zinc-805 pb-4">
          <div className="space-y-1">
            <button 
              onClick={() => setViewingHistoryId(null)}
              className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại sảnh đề thi
            </button>
            <h1 className="text-xl font-bold font-display text-zinc-100 mt-2">{viewingExam.title}</h1>
            <p className="text-xs text-zinc-450">Trạng thái: {viewingExam.status === "reviewed" ? "Đã đối chiếu & chấm điểm" : "Chờ bạn tự chấm điểm"}</p>
          </div>

          <div className="px-5 py-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-center">
            <span className="text-[10px] text-indigo-400 font-extrabold uppercase block">Điểm thi dự phóng</span>
            <span className="text-2xl font-extrabold text-indigo-405 font-display">
              {viewingExam.totalScore !== undefined ? viewingExam.totalScore : 0} <span className="text-sm font-normal text-zinc-500">/ 100</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* List index questions */}
          <div className="lg:col-span-3 space-y-2">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Mục lục câu hỏi</span>
            {questions.map((q, idx) => {
              const active = idx === activeTabIdx;
              const graded = q.selfScore !== undefined;
              return (
                <button
                  key={q.id}
                  onClick={() => setActiveTabIdx(idx)}
                  className={`w-full p-3 rounded-xl border text-left cursor-pointer transition ${
                    active 
                      ? 'bg-indigo-650 border-indigo-500 text-zinc-100 font-bold' 
                      : 'bg-zinc-950/60 border-zinc-850 text-zinc-400 hover:bg-zinc-900'
                  }`}
                >
                  <div className="truncate pr-1">
                    <span className="text-[9px] font-mono uppercase block opacity-70">Câu {idx + 1} - {q.section}</span>
                    <span className="font-semibold block truncate">{q.title}</span>
                  </div>
                  <div className="mt-1 flex gap-2 items-center">
                    {graded ? (
                      <span className="text-[10px] px-1.5 bg-zinc-800 text-indigo-400 rounded-md font-mono font-bold">Điểm: {q.selfScore}/10</span>
                    ) : (
                      <span className="text-[9.5px] px-1.5 bg-yellow-500/10 text-yellow-500 border border-yellow-500/10 rounded font-medium">Chưa chấm</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Core comparison and self-score panel */}
          <div className="lg:col-span-9 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
            {currentQ && (
              <div className="space-y-5">
                <div className="border-b border-zinc-800 pb-3">
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 text-[9px] font-mono rounded-full uppercase">
                    Chi tiết đối chiếu: {currentQ.title}
                  </span>
                  <h3 className="text-base font-bold text-zinc-150 mt-1.5">Phân tích thuật mẫu & Lời giải</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left user submitted code */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-bold text-zinc-455 tracking-wider block">Bài viết của bạn:</span>
                    <pre className="font-mono text-xs p-4 bg-zinc-950 rounded-xl border border-zinc-850 text-zinc-300 overflow-x-auto whitespace-pre-wrap max-h-[300px]">
                      {currentQ.userAnswer || '(Không ghi đáp án)'}
                    </pre>
                  </div>

                  {/* Right algorithm model reference */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-bold text-emerald-450 tracking-wider block">Giải thuật tham chiếu chuẩn:</span>
                    <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-xl max-h-[300px] overflow-y-auto space-y-3 text-xs leading-relaxed">
                      <div>
                        <strong className="text-zinc-400 block mb-0.5">Ý tưởng hướng đi chính:</strong>
                        <p className="text-zinc-300 font-sans">
                          {isTheory ? currentQ.note : refExercise?.idea}
                        </p>
                      </div>

                      {!isTheory && refExercise && (
                        <>
                          <div className="py-1 px-2.5 bg-zinc-900 rounded border border-zinc-800 flex justify-between font-mono text-[10px]">
                            <span>Thời gian: <b className="text-emerald-400">{refExercise.complexity.time}</b></span>
                            <span>Không gian: <b className="text-emerald-400">{refExercise.complexity.space}</b></span>
                          </div>

                          <div className="space-y-1">
                            <strong className="text-zinc-400 block mb-0.5">Mã giả logic (Pseudocode):</strong>
                            <pre className="p-2 bg-zinc-900 rounded text-[10px] font-mono text-zinc-500 text-left whitespace-pre-wrap">
                              {refExercise.pseudocode}
                            </pre>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Score panel adjustment */}
                <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-xl space-y-4 text-left">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wide flex items-center gap-1.5">
                      <Award className="w-4 h-4" />
                      Nhập điểm tự chấm (Thang điểm 0 - 10)
                    </h4>
                    <p className="text-[11px] text-zinc-500">So sánh giải thuật của bản thân đối với giải thuật mẫu, điền chữ viết rõ ràng, phân tích O() đúng thì tự chấm điểm cao.</p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((sc) => {
                      const selected = currentQ.selfScore === sc;
                      return (
                        <button
                          key={sc}
                          onClick={() => handleGradeScore(viewingExam.id, currentQ.id, sc)}
                          className={`w-11 h-10 font-mono font-bold text-xs rounded-lg transition-all border cursor-pointer ${
                            selected
                              ? 'bg-indigo-650 border-indigo-500 text-zinc-100 ring-2 ring-indigo-500/30 font-extrabold'
                              : 'bg-zinc-900 border-zinc-800 hover:bg-zinc-805 text-zinc-300'
                          }`}
                        >
                          {sc}
                        </button>
                      );
                    })}
                  </div>

                  {currentQ.selfScore !== undefined && (
                    <div className="mt-2 text-[11px] font-sans antialiased text-left">
                      {currentQ.selfScore < 7 ? (
                        <span className="flex items-center gap-1.5 text-rose-405 font-medium leading-none">
                          <CircleAlert className="w-4 h-4 flex-shrink-0 text-rose-500" />
                          Điểm tự chấm &lt; 7. Hệ thống tự động đẩy bài tập chuẩn này vào <b>Lỗi sai của tôi</b> để hành động ôn tập.
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-emerald-450 font-medium leading-none">
                          <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-500" />
                          Điểm tự chấm đạt chuẩn A+! Mức độ tự tin (Confidence score) của bạn cho danh mục này đã được tăng tiến.
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center border-t border-zinc-800 pt-4">
                  <button
                    disabled={activeTabIdx === 0}
                    onClick={() => setActiveTabIdx(prev => prev - 1)}
                    className="px-4 py-2 text-xs bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed select-none transition"
                  >
                    Quay lại câu trước
                  </button>
                  <button
                    disabled={activeTabIdx === questions.length - 1}
                    onClick={() => setActiveTabIdx(prev => prev + 1)}
                    className="px-4 py-2 text-xs bg-indigo-600 hover:bg-indigo-505 text-zinc-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed select-none transition"
                  >
                    Tiếp theo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Primary Default Dashboard Center lobby
  return (
    <div className="space-y-6 text-left" id="mock-exam-dashboard-hub">
      <div className="border-b border-zinc-805 pb-5 space-y-1">
        <h1 className="text-2xl font-display font-extrabold text-zinc-100 flex items-center gap-2">
          <GraduationCap className="w-7 h-7 text-indigo-500" />
          A+ Mock Exam Hub
        </h1>
        <p className="text-xs text-zinc-400">
          Rèn luyện năng lực phản xạ phòng thi và giải đề chất lượng cao. Đề thi tự động phân bổ cân đối bám sát các phân hệ dữ liệu lớn Week 1-15.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create Form Config */}
        <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl p-6.5 space-y-5">
          <h2 className="text-sm font-bold text-zinc-200 uppercase tracking-widest flex items-center gap-1.5 border-b border-zinc-800 pb-2.5 font-display">
            <Clock className="w-4 h-4 text-indigo-400" />
            Cấu hình thời lượng thi thử
          </h2>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2.5 text-xs">
              <button
                onClick={() => setSelectedMode("30m")}
                className={`flex gap-3.5 items-center p-4 border rounded-xl text-left cursor-pointer transition-all ${
                  selectedMode === "30m" 
                    ? 'border-indigo-505 bg-indigo-950/10 text-indigo-400 font-bold shadow-sm' 
                    : 'border-zinc-800 hover:bg-zinc-805 text-zinc-420'
                }`}
              >
                <Clock className="w-5 h-5 shrink-0" />
                <div>
                  <h4 className="font-bold text-zinc-200">Đề Ôn Sàng Lọc (30 phút)</h4>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Chứa 4 câu: 3 câu lập trình trọng điểm, 1 câu lý thuyết cốt lõi.</p>
                </div>
              </button>

              <button
                onClick={() => setSelectedMode("60m")}
                className={`flex gap-3.5 items-center p-4 border rounded-xl text-left cursor-pointer transition-all ${
                  selectedMode === "60m" 
                    ? 'border-indigo-505 bg-indigo-950/10 text-indigo-400 font-bold shadow-sm' 
                    : 'border-zinc-800 hover:bg-zinc-805 text-zinc-420'
                }`}
              >
                <Clock className="w-5 h-5 shrink-0" />
                <div>
                  <h4 className="font-bold text-zinc-200">Đề Ôn Thực Chiến (60 phút)</h4>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Chứa 6 câu bao phủ Complexity, Danh sách, Cây, Quy hoạch động, Đồ thị và Lý luận.</p>
                </div>
              </button>

              <button
                onClick={() => setSelectedMode("full-review")}
                className={`flex gap-3.5 items-center p-4 border rounded-xl text-left cursor-pointer transition-all ${
                  selectedMode === "full-review" 
                    ? 'border-indigo-505 bg-indigo-950/10 text-indigo-400 font-bold shadow-sm' 
                    : 'border-zinc-800 hover:bg-zinc-805 text-zinc-420'
                }`}
              >
                <Clock className="w-5 h-5 shrink-0" />
                <div>
                  <h4 className="font-bold text-zinc-200">Full Review Toàn Bản (120 phút)</h4>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Chứa 12 câu, rèn luyện sức bền tuyệt đối bóc tách toàn diện Week 1-15.</p>
                </div>
              </button>
            </div>

            <div className="p-4.5 bg-zinc-950 border border-zinc-850 rounded-xl space-y-2 text-xs text-zinc-400 leading-relaxed font-sans">
              <span className="text-[10.5px] font-bold text-indigo-400 uppercase tracking-wide block">🎯 Hệ thống rà cứu ưu tiên:</span>
              Danh mục kéo đề thi luôn tự động phân tích độ phủ tự tin của cá nhân bạn:
              <ul className="list-disc pl-4 space-y-1 mt-1 text-[11px] text-zinc-500 font-medium">
                <li>Gia tốc kéo bài tập bị gắn cờ cần ôn (<code className="text-zinc-400">needReview</code>).</li>
                <li>Hút trọng tâm các câu tự chấm điểm tự tin dưới trung bình (<code className="text-zinc-400">confidenceScore &lt; 60</code>).</li>
                <li>Lấy các câu có lượt xem giải thuật chưa từng lặp lại hoặc lượt làm ít.</li>
              </ul>
            </div>

            <button
              onClick={handleCreateAndStart}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-505 text-zinc-100 font-bold text-xs rounded-xl shadow-lg transition tracking-wide flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current text-zinc-100" />
              BẮT ĐẦU PHÒNG THI THỬ
            </button>
          </div>
        </div>

        {/* History List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6.5">
            <h2 className="text-xs font-bold text-zinc-450 uppercase tracking-widest border-b border-zinc-800 pb-2.5 mb-4 text-left font-display">
              Lịch sử các phòng ôn đã nộp ({mockExams.length})
            </h2>

            {mockExams.length === 0 ? (
              <div className="py-14 text-center text-xs space-y-2.5">
                <FileText className="w-9 h-9 text-zinc-700 mx-auto" />
                <p className="text-zinc-500 italic font-medium max-w-sm mx-auto leading-relaxed">
                  Chưa ghi nhận kỳ thi thử nào. Hãy chọn thời gian một phòng thi tại sảnh cấu hình bên trái để kích hoạt chỉ số.
                </p>
              </div>
            ) : (
              <div className="space-y-3 font-sans">
                {[...mockExams].reverse().map((ex) => {
                  const reviewed = ex.status === 'reviewed';
                  return (
                    <div
                      key={ex.id}
                      className="p-4 border border-zinc-800 rounded-xl bg-zinc-950/40 hover:bg-zinc-950/80 transition flex items-center justify-between text-left"
                    >
                      <div className="space-y-1">
                        <h4 className="font-bold text-xs text-zinc-200">{ex.title}</h4>
                        <div className="flex gap-4 text-[10px] font-mono text-zinc-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(ex.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                          <span>⌛ {ex.durationMinutes}m</span>
                          <span>📝 {ex.questions.length} câu</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-[9px] text-zinc-500 block">ĐIỂM CHẤM</span>
                          <span className="text-sm font-extrabold text-indigo-400 font-display">
                            {ex.totalScore !== undefined ? `${ex.totalScore}` : 'N/A'}/100
                          </span>
                        </div>

                        <button
                          onClick={() => {
                            setViewingHistoryId(ex.id);
                            setActiveTabIdx(0);
                          }}
                          className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 hover:border-indigo-500 text-zinc-200 hover:text-indigo-400 text-xs font-bold rounded-lg cursor-pointer transition"
                        >
                          {reviewed ? "Xem Lại" : "Chấm điểm"}
                        </button>

                        <button
                          onClick={() => {
                            setExamToDelete(ex.id);
                            setIsDeleteConfirmOpen(true);
                          }}
                          className="p-2 text-zinc-700 hover:text-rose-500 rounded transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Mock Exam Submission */}
      <ConfirmationModal
        isOpen={isSubmitConfirmOpen}
        title="Nộp bài thi thử?"
        message="Bạn có chắc chắn muốn nộp đề thi thử này để chấm dứt nỗ lực làm bài và chuyển sang giai đoạn tự chấm điểm phản xạ không?"
        confirmLabel="Nộp bài ngay"
        cancelLabel="Làm bài tiếp"
        type="success"
        onConfirm={confirmSubmitManual}
        onCancel={() => setIsSubmitConfirmOpen(false)}
      />

      {/* Confirmation Modal for Mock Exam Log Deletion */}
      <ConfirmationModal
        isOpen={isDeleteConfirmOpen}
        title="Xóa lịch sử thi thử?"
        message="Hành động này sẽ gỡ bỏ vĩnh viễn kỳ thi thử ra khỏi danh mục lưu trữ cá nhân của bạn. Bạn có chắc chắn muốn tiếp tục?"
        confirmLabel="Xóa vĩnh viễn"
        cancelLabel="Hủy bỏ"
        type="danger"
        onConfirm={confirmDeleteExam}
        onCancel={() => {
          setIsDeleteConfirmOpen(false);
          setExamToDelete(null);
        }}
      />
    </div>
  );
}
