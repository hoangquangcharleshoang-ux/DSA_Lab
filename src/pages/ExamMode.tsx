import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Topic, Exercise } from '../types';
import { Calendar, CheckSquare, Award, Clock, ArrowRight, BookOpen, Cpu, AlertCircle, RefreshCw, Flame } from 'lucide-react';
import ConfirmationModal from '../components/ConfirmationModal';

interface ExamModeProps {
  onNavigate: (page: string, targetId?: string) => void;
}

interface SelectedExamSet {
  codeExercise: Exercise | null;
  simAlgorithm: string | null; // e.g., 'bubble' | 'bfs'
  theoryTopic: Topic | null;
  struggledItem: { type: 'topic' | 'exercise'; data: any } | null;
}

export default function ExamMode({ onNavigate }: ExamModeProps) {
  const { topics, exercises, addStudySession, studySessions, showToast } = useStore();

  const [activeSet, setActiveSet] = useState<SelectedExamSet | null>(null);
  const [examStarted, setExamStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes in seconds
  const [timerIntervalId, setTimerIntervalId] = useState<any>(null);
  
  // Custom Modal State
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // Auto assemble "Quick 30-min Review Set"
  const generateExamSet = () => {
    // 1. One Code Exercise
    const codeCandidates = exercises;
    const randomCode = codeCandidates.length > 0 
      ? codeCandidates[Math.floor(Math.random() * codeCandidates.length)] 
      : null;

    // 2. One Simulation algorithm topic matching Bubble, Selection, BFS, DFS
    const simCandidates = ['bubble', 'selection', 'bfs', 'dfs'];
    const randomSim = simCandidates[Math.floor(Math.random() * simCandidates.length)];

    // 3. One Theory Topic
    const theoryCandidates = topics;
    const randomTheory = theoryCandidates.length > 0
      ? theoryCandidates[Math.floor(Math.random() * theoryCandidates.length)]
      : null;

    // 4. One struggled or review item (where confidence < 3 or needReview is true or has userNotes/personalMistakes/low confidenceScore)
    const struggledTopics = topics.filter((t) => t.needReview || t.confidence < 3);
    const struggledExs = exercises.filter(
      (e) => e.status === 'review' || e.needReview || (e.confidenceScore !== undefined && e.confidenceScore < 60) || (e.personalMistakes && e.personalMistakes.length > 0) || e.userNotes
    );

    let randomStruggled: { type: 'topic' | 'exercise'; data: any } | null = null;
    if (struggledExs.length > 0 || struggledTopics.length > 0) {
      const chooseEx = Math.random() > 0.5;
      if (chooseEx && struggledExs.length > 0) {
        randomStruggled = { type: 'exercise', data: struggledExs[Math.floor(Math.random() * struggledExs.length)] };
      } else if (struggledTopics.length > 0) {
        randomStruggled = { type: 'topic', data: struggledTopics[Math.floor(Math.random() * struggledTopics.length)] };
      } else {
        // Fallback to whichever is not empty
        const list = struggledExs.length > 0 
          ? struggledExs.map(e => ({ type: 'exercise' as const, data: e }))
          : struggledTopics.map(t => ({ type: 'topic' as const, data: t }));
        randomStruggled = list[Math.floor(Math.random() * list.length)];
      }
    } else {
      // Fallback
      randomStruggled = randomCode ? { type: 'exercise', data: randomCode } : null;
    }

    setActiveSet({
      codeExercise: randomCode,
      simAlgorithm: randomSim,
      theoryTopic: randomTheory,
      struggledItem: randomStruggled,
    });
    setExamStarted(false);
    setTimeLeft(1800);
    if (timerIntervalId) clearInterval(timerIntervalId);
  };

  const handleStartExam = () => {
    if (!activeSet) return;
    setExamStarted(true);
    
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          // Auto complete
          addStudySession(30, 'exam', activeSet.theoryTopic ? [activeSet.theoryTopic.id] : []);
          showToast('Hết giờ ôn thi đề 30 phút! Hệ thống đã tự động lưu trữ ghi chú lịch sử học.', 'info');
          setExamStarted(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    setTimerIntervalId(id);
  };

  const handleCompleteExamEarly = () => {
    setIsConfirmOpen(true);
  };

  const confirmCompleteExamEarly = () => {
    setIsConfirmOpen(false);
    if (timerIntervalId) clearInterval(timerIntervalId);
    const minutesSpent = Math.max(1, Math.round((1800 - timeLeft) / 60));
    addStudySession(minutesSpent, 'exam', activeSet?.theoryTopic ? [activeSet.theoryTopic.id] : []);
    setExamStarted(false);
    setActiveSet(null);
    showToast(`Đã ghi nhận ${minutesSpent} phút nỗ lực ôn thi dũng cảm! Hãy tiếp tục phát huy.`, 'success');
  };

  const formatSeconds = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6" id="exam-mode-view-root">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-display font-bold text-zinc-100 flex items-center gap-2">
            <Award className="w-6 h-6 text-indigo-400" />
            Exam Mode (Ôn thi thông minh)
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Trình tự động cấu trúc đề ôn thi ngẫu nhiên dựa trên các lỗ hổng kiến thức và chủ đề còn yếu của bạn.</p>
        </div>

        {/* Start button */}
        {!examStarted && (
          <button
            onClick={generateExamSet}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-505 text-zinc-100 font-bold text-xs rounded-xl transition cursor-pointer self-start"
          >
            <RefreshCw className="w-4 h-4" />
            Tạo đề ôn nhanh 30 phút
          </button>
        )}
      </div>

      {activeSet ? (
        <div className="space-y-6 text-left">
          
          {/* Active timer runner display */}
          <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-indigo-950/40 p-5 rounded-xl border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-indigo-400">Chế độ ôn thi đang mở</span>
              <h2 className="text-base font-bold text-zinc-100">Cấu trúc đề luyện nhanh 30 phút</h2>
              <p className="text-xs text-zinc-400 max-w-xl">Hệ thống đã lựa ra 4 chủ điểm cần kíp để bạn tập trung hoàn thành dứt điểm trong hôm nay.</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-zinc-950 py-2.5 px-5 rounded-lg border border-zinc-800 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-400" />
                <span className="font-mono font-bold text-lg text-zinc-200">{formatSeconds(timeLeft)}</span>
              </div>

              {!examStarted ? (
                <button
                  onClick={handleStartExam}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-505 text-zinc-100 font-bold text-xs rounded-lg transition"
                >
                  Bắt đầu tính giờ
                </button>
              ) : (
                <button
                  onClick={handleCompleteExamEarly}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-505 text-zinc-100 font-bold text-xs rounded-lg transition"
                >
                  Nộp bài & Kết thúc
                </button>
              )}
            </div>
          </div>

          {/* Render 4 selected exam items */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Task 1: Coding problem */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between hover:border-zinc-700 transition space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 text-[9px] font-bold rounded">PHẦN 1: CODE EXERCISE</span>
                  <span className="text-xs text-zinc-500">Mã bài: #{activeSet.codeExercise?.id || 'N/A'}</span>
                </div>
                <h3 className="font-bold text-sm text-zinc-200">{activeSet.codeExercise ? activeSet.codeExercise.title : 'Chưa thiết lập'}</h3>
                <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
                  {activeSet.codeExercise ? activeSet.codeExercise.statement : 'Không có đề bài.'}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-805 pt-3">
                <span className="text-[10px] text-zinc-500">Mục tiêu: Gõ lại cấu trúc mẫu và khớp testcase</span>
                <button
                  onClick={() => {
                    if (activeSet.codeExercise) {
                      onNavigate('code_trainer', activeSet.codeExercise.id);
                    }
                  }}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 cursor-pointer"
                >
                  Đi làm ngay
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Task 2: Simulator algorithm */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between hover:border-zinc-700 transition space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 text-[9px] font-bold rounded">PHẦN 2: MÔ PHỎNG</span>
                  <span className="text-xs text-zinc-500 uppercase font-mono">{activeSet.simAlgorithm}</span>
                </div>
                <h3 className="font-bold text-sm text-zinc-200">
                  Mô phỏng: <span className="uppercase">{activeSet.simAlgorithm}</span>
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Hãy mở trình Algorithm Simulator, quan sát sự vận chuyển đổi của biến số, con trỏ dòng lệnh để ghi nhớ đường đi sâu của giải thuật này.
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-805 pt-3">
                <span className="text-[10px] text-zinc-500">Mục tiêu: Đọc chạy hết toàn bước thuật toán</span>
                <button
                  onClick={() => onNavigate('simulator')}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 cursor-pointer"
                >
                  Đi tới debug
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Task 3: Theoretical Topic */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between hover:border-zinc-700 transition space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold rounded">PHẦN 3: LÝ THUYẾT TRỌNG TÂM</span>
                  <span className="text-xs text-zinc-500">{activeSet.theoryTopic?.category}</span>
                </div>
                <h3 className="font-bold text-sm text-zinc-200">{activeSet.theoryTopic ? activeSet.theoryTopic.name : 'Chưa thiết lập'}</h3>
                <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
                  {activeSet.theoryTopic ? activeSet.theoryTopic.theory : 'Không có mô tả.'}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-805 pt-3">
                <span className="text-[10px] text-zinc-500">Mục tiêu: Đọc nhẩm mã giả, nhớ độ phức tạp</span>
                <button
                  onClick={() => {
                    if (activeSet.theoryTopic) {
                      onNavigate('topics', activeSet.theoryTopic.id);
                    }
                  }}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 cursor-pointer"
                >
                  Đi tới đọc
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Task 4: Sruggling or review item */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between hover:border-zinc-700 transition space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-rose-500/10 text-rose-450 text-[9px] font-bold rounded">PHẦN 4: KHẮC PHỤC SAI LẦM</span>
                  <span className="text-xs text-zinc-500">Nhóm: {activeSet.struggledItem?.type === 'topic' ? 'Lý thuyết' : 'Bài tập'}</span>
                </div>
                <h3 className="font-bold text-sm text-zinc-200">
                  {activeSet.struggledItem?.type === 'exercise' ? activeSet.struggledItem.data.title : activeSet.struggledItem?.data.name}
                </h3>
                <p className="text-xs text-zinc-405 italic leading-relaxed line-clamp-3">
                  {activeSet.struggledItem?.type === 'exercise' 
                    ? `Sai sót đã ghi chú: ${activeSet.struggledItem.data.userNotes || 'Đợt ôn luyện của các bài tập điểm yếu.'}` 
                    : `Hồi ức cần ôn. Tự tin điểm thấp: (${activeSet.struggledItem?.data.confidence}/5)`}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-805 pt-3">
                <span className="text-[10px] text-rose-450 font-medium">Bảo vệ điểm số phòng thi!</span>
                <button
                  onClick={() => {
                    if (activeSet.struggledItem) {
                      if (activeSet.struggledItem.type === 'exercise') {
                        onNavigate('code_trainer', activeSet.struggledItem.data.id);
                      } else {
                        onNavigate('topics', activeSet.struggledItem.data.id);
                      }
                    }
                  }}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 cursor-pointer"
                >
                  Giải quyết điểm yếu
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* Empty entry page */
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 sm:p-12 text-center max-w-xl mx-auto space-y-6">
          <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-2xl inline-block">
            <Calendar className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-display font-bold text-zinc-100">Khóa Luyện Kỳ Thi 30 Phút</h2>
            <p className="text-xs leading-relaxed text-zinc-400">
              Hãy nhấn nút tạo đề thi thử bên trên. Hệ thống thuật toán sẽ tự kiểm soát khối óc dữ liệu của bạn, bốc ngẫu nhiên ra 1 đề lý thuyết, 1 đề tự code mẫu, 1 đề mô phỏng chạy con trỏ và 1 đề điểm yếu của chính bạn để vượt ải dứt điểm.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-850 text-xs">
            <div className="space-y-0.5">
              <span className="text-zinc-500 text-[10px] uppercase font-bold text-mini block">Thời lượng</span>
              <span className="font-semibold text-zinc-300">30 phút</span>
            </div>
            <div className="space-y-0.5 border-x border-zinc-800">
              <span className="text-zinc-500 text-[10px] uppercase font-bold block">Tổng số mục</span>
              <span className="font-semibold text-zinc-300">4 phần</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-zinc-500 text-[10px] uppercase font-bold block">Mục tiêu</span>
              <span className="font-semibold text-zinc-300">Khử điểm yếu</span>
            </div>
          </div>

          <button
            onClick={generateExamSet}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-555 text-zinc-100 font-bold text-xs rounded-xl transition cursor-pointer"
          >
            Tạo đề luyện thi ngay
          </button>
        </div>
      )}

      {/* Reusable confirmation modal for early exit */}
      <ConfirmationModal
        isOpen={isConfirmOpen}
        title="Nộp bài sớm?"
        message="Bạn có chắc chắn hoàn thành bài ôn thi sớm không? Hệ thống sẽ ghi nhận và lưu trữ nỗ lực ôn luyện tương ứng của bạn vào nhật ký học tập dũng cảm."
        confirmLabel="Xác nhận nộp bài"
        cancelLabel="Kiểm tra lại"
        type="info"
        onConfirm={confirmCompleteExamEarly}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  );
}
