import React from 'react';
import { useStore } from '../store/useStore';
import { 
  BookOpen, 
  CheckCircle2, 
  AlertCircle, 
  Award, 
  Sparkles, 
  Calendar, 
  Flame, 
  TrendingUp, 
  ChevronRight, 
  Clock, 
  Play 
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (page: string, targetId?: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { weeks, studyDays, studySessions, settings, exercises, mockExams, mistakes = [], calculateReadinessScore } = useStore();

  // 1. Calculate stats based on 15 Weeks structure
  const totalWeeks = weeks.length;
  const learningWeeks = weeks.filter((w) => w.status === 'learning');
  const activeWeek = learningWeeks.length > 0 ? learningWeeks[0] : weeks.find(w => w.status === 'not-started') || weeks[0];
  
  const masteredCount = weeks.filter((w) => w.status === 'mastered').length;
  const exercisesReviewCount = exercises.filter((e) => e.status === 'review' || e.needReview || e.confidenceScore < 60).length;
  const reviewCount = weeks.filter((w) => w.status === 'review' || w.needReview).length + exercisesReviewCount;
  
  // Overall A+ curriculum completion score: based on completed Must Know + A+ checklists across all 15 weeks
  const totalChecklistItems = weeks.reduce((sum, w) => sum + w.mustKnowChecklist.length + w.aPlusChecklist.length, 0);
  const completedChecklistItems = weeks.reduce(
    (sum, w) => sum + w.mustKnowChecklist.filter(t => t.done).length + w.aPlusChecklist.filter(t => t.done).length,
    0
  );
  const overallAStatsPercent = totalChecklistItems ? Math.round((completedChecklistItems / totalChecklistItems) * 100) : 0;

  // A+ Readiness Score Engine
  const masteredWeeks = weeks.filter((w) => w.status === 'mastered').length;
  const pctWeeksMastered = totalWeeks ? (masteredWeeks / totalWeeks) * 100 : 0;

  const totalEx = exercises.length || 1;
  const masteredEx = exercises.filter((e) => e.status === 'mastered').length;
  const pctExMastered = (masteredEx / totalEx) * 100;

  const validScoreEx = exercises.filter(e => e.confidenceScore !== undefined && e.confidenceScore > 0);

  const mockExamCount = (mockExams || []).length;
  const unfixedMistakesCount = mistakes.filter(m => !m.fixed).length;

  // Call the official store computation engine to prevent discrepancies
  const readinessData = calculateReadinessScore();
  const readinessScore = readinessData.score;
  const readinessLabel = readinessData.label;
  const highRiskTopics = readinessData.highRiskTopics;
  const suggestions = readinessData.suggestions;

  let readinessLevel: 'A+ Ready' | 'Almost Ready' | 'Need More Review' | 'High Risk Topics' = 'Need More Review';
  let levelColor = 'text-rose-455 border-rose-500/20 bg-rose-500/5';
  let levelDesc = 'Gặp nhiều lỗ hổng kiến thức nghiêm trọng. Cần cày lại các tuần có tự tin thấp tức thì.';

  if (readinessLabel === 'A+ Ready') {
    readinessLevel = 'A+ Ready';
    levelColor = 'text-emerald-400 border-emerald-550/30 bg-emerald-500/5';
    levelDesc = 'Cực kỳ tự tin! Bạn đã sẵn sàng tuyệt đối để xử đẹp tất cả dạng đề khó nhằn của môn CSDLVGT.';
  } else if (readinessLabel === 'Almost Ready') {
    readinessLevel = 'Almost Ready';
    levelColor = 'text-indigo-400 border-indigo-505/30 bg-indigo-550/5';
    levelDesc = 'Rất khả quan! Chỉ cần tinh chỉnh nốt các phần mã giả chưa nhuần nhuyễn và lấp vài lỗ hổng lỗi sai.';
  } else if (readinessLabel === 'Need More Review') {
    readinessLevel = 'Need More Review';
    levelColor = 'text-amber-400 border-amber-500/20 bg-amber-500/5';
    levelDesc = 'Mức độ tương đối, nhưng rủi ro dính bẫy lỗi sai vẫn cao. Hãy ôn lại ít nhất 3 tuần yếu nhất.';
  } else {
    readinessLevel = 'High Risk Topics';
    levelColor = 'text-red-450 border-red-500/25 bg-red-500/5';
    levelDesc = 'Nguy cơ điểm thấp cao! Hãy mở Lộ trình và rèn luyện nghiêm ngặt tức thì.';
  }

  const highRiskWeeks = weeks
    .filter(w => w.status === 'review' || w.confidenceScore < 60)
    .slice(0, 3)
    .map(w => w.title.split(': ')[1] || w.title);

  // 2. Streak calculation
  const calculateStreak = () => {
    if (studySessions.length === 0) return 0;
    const sorted = [...studySessions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    let streak = 0;
    let checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);

    for (let i = 0; i < sorted.length; i++) {
      const sessionDate = new Date(sorted[i].date);
      sessionDate.setHours(0, 0, 0, 0);
      const diffTime = checkDate.getTime() - sessionDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (diffDays === 1) {
        streak++;
        checkDate = sessionDate;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (diffDays > 1) {
        break;
      }
    }
    return streak;
  };

  const streak = calculateStreak();

  // Find today's study minutes
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayMinutes = studySessions
    .filter((s) => new Date(s.date) >= todayStart)
    .reduce((sum, s) => sum + s.duration, 0);

  // Status mapping colors for week cards
  const statusColors = {
    'not-started': { label: 'Chưa học', bullet: 'bg-zinc-650', text: 'text-zinc-500', card: 'border-zinc-850 bg-zinc-910/30' },
    'learning': { label: 'Đang học', bullet: 'bg-indigo-500', text: 'text-indigo-400 font-bold', card: 'border-indigo-505/40 bg-indigo-950/5' },
    'review': { label: 'Cần ôn lại', bullet: 'bg-rose-500', text: 'text-rose-400 font-bold', card: 'border-rose-500/30 bg-rose-950/5' },
    'mastered': { label: 'Lý tưởng', bullet: 'bg-emerald-500', text: 'text-emerald-450 font-bold', card: 'border-emerald-550/30 bg-emerald-950/5' }
  };

  // Helper to calculate progress score for a single day (1-14)
  const getDayProgress = (day: typeof studyDays[0]) => {
    if (!day.tasks || day.tasks.length === 0) return 0;
    const done = day.tasks.filter((t) => t.done).length;
    return Math.round((done / day.tasks.length) * 100);
  };

  return (
    <div className="space-y-8" id="dashboard-view-root">
      
      {/* Banner / Header Title block */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-zinc-805 pb-6">
        <div className="text-left">
          <h1 className="text-3xl font-display font-extrabold text-zinc-100 tracking-tight flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-indigo-400" />
            DSA Personal Lab
          </h1>
          <p className="text-sm text-zinc-400 mt-1 font-sans">
            Trung tâm gia tốc cá nhân — Hướng ôn tập giật tối đa điểm <strong className="text-indigo-305">A+ trong 2 tuần</strong>, bao phủ Week 1 - 15.
          </p>
        </div>

        {/* Action widget: Streak & Goal */}
        <div className="flex gap-3 bg-zinc-900/40 p-2.5 rounded-2xl border border-zinc-800 self-start lg:self-center font-sans">
          <div className="flex items-center gap-2 p-1.5 px-3 bg-amber-500/5 border border-amber-500/10 rounded-lg">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500/30 animate-pulse" />
            <div className="text-left">
              <span className="text-[10px] uppercase text-amber-400 font-bold tracking-wider block">Streak ôn tập</span>
              <span className="text-xs font-bold text-zinc-200">{streak} ngày</span>
            </div>
          </div>
          <div className="flex items-center gap-2 p-1.5 px-3 bg-indigo-500/5 border border-indigo-500/10 rounded-lg">
            <Clock className="w-5 h-5 text-indigo-400" />
            <div className="text-left">
              <span className="text-[10px] uppercase text-indigo-400 font-bold tracking-wider block">Hôm nay</span>
              <span className="text-xs font-bold text-zinc-200">{todayMinutes}/{settings.dailyGoalMinutes} phút</span>
            </div>
          </div>
        </div>
      </div>

      {/* FINAL A+ READINESS SCORE CONTAINER */}
      <div className="bg-[#0c0c0e]/95 border border-zinc-805 rounded-2xl p-6 text-left relative overflow-hidden font-sans shadow-lg" id="aplus-readiness-dashboard-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="space-y-4 lg:col-span-8">
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-widest font-extrabold text-[#7c3aed] px-2.5 py-1 bg-purple-500/10 rounded-full border border-purple-500/20 inline-block font-mono">
                A+ Readiness Ranking
              </span>
              <h2 className="text-xl font-bold text-zinc-100 font-display flex items-center gap-2">
                Chỉ Số Sẵn Sàng Thi Đạt Điểm A+
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Được tổng hợp tự động dựa trên mức độ lý thuyết & thực hành của bạn ({pctWeeksMastered.toFixed(0)}% tuần và {pctExMastered.toFixed(0)}% bài tập đạt Mastered), điểm tự tin, lỗi sai đang tồn đọng, và kết quả phòng luyện thi thử.
              </p>
            </div>

            <div className={`p-4 rounded-xl border ${levelColor} space-y-1.5`}>
              <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider">
                <span className="text-sm">🎯</span>
                Trạng thái: <span className="underline decoration-2 underline-offset-4">{readinessLevel}</span>
              </div>
              <p className="text-xs leading-relaxed text-zinc-300 font-medium">
                {levelDesc}
              </p>
            </div>

            {/* Suggestions Render block */}
            <div className="space-y-2 bg-zinc-950/60 p-4 rounded-xl border border-zinc-850">
              <h3 className="text-[10.5px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                Đề xuất hành động khuyên học:
              </h3>
              <ul className="space-y-1.5 text-xs font-medium text-zinc-300 list-disc pl-4 leading-relaxed">
                {suggestions.map((sug, i) => (
                  <li key={i}>{sug}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Large circular/box meter on the right */}
          <div className="lg:col-span-4 w-full flex flex-col items-center justify-center p-5 px-6 bg-zinc-950/60 rounded-xl border border-zinc-850 text-center space-y-3.5 min-w-[200px]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Điểm Readiness</span>
            <div className="relative flex items-center justify-center">
              <div className="text-6xl font-extrabold text-zinc-100 font-display flex items-baseline select-none">
                {readinessScore}
                <span className="text-lg text-zinc-500 font-normal">/100</span>
              </div>
            </div>
            
            <div className="w-full bg-zinc-850 h-2.5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${readinessScore >= 80 ? 'bg-emerald-500' : readinessScore >= 65 ? 'bg-indigo-505' : readinessScore >= 45 ? 'bg-amber-500' : 'bg-rose-500'}`} 
                style={{ width: `${readinessScore}%` }}
              />
            </div>

            {/* Quick mini statistics row inside the readiness card */}
            <div className="grid grid-cols-2 gap-2 w-full text-[10px] border-t border-zinc-850/60 pt-3">
              <div className="bg-zinc-900/50 p-1.5 rounded border border-zinc-850 text-center space-y-0.5">
                <span className="text-zinc-550 block text-[9px] uppercase font-bold">Thi thử</span>
                <span className="font-mono text-zinc-200 font-bold">{mockExamCount} Đề làm</span>
              </div>
              <div className="bg-zinc-900/50 p-1.5 rounded border border-zinc-850 text-center space-y-0.5">
                <span className="text-zinc-550 block text-[9px] uppercase font-bold text-rose-500">Lỗi sai yếu</span>
                <span className="font-mono text-rose-455 font-bold">{unfixedMistakesCount} Chưa gỡ</span>
              </div>
            </div>
          </div>
        </div>

        {/* High Risk Warning Row if applicable */}
        {highRiskTopics.length > 0 && (
          <div className="mt-5 pt-4 border-t border-zinc-900 flex flex-wrap gap-2 items-center text-xs">
            <span className="px-2 py-0.5 bg-red-400/10 text-red-400 font-bold font-mono text-[10px] rounded border border-red-500/15 uppercase tracking-wide shrink-0">
              ⚠️ Top 5 High-Risk Topics:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {highRiskTopics.map((topic, index) => (
                <span key={index} className="px-2 py-0.5 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded font-bold font-mono text-[9px]">
                  {index + 1}. {topic}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Primary Metrics Grid (4 items) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-sans">
        
        {/* Metric 1: Week currently studying */}
        <div 
          onClick={() => onNavigate('week_detail', activeWeek.id)}
          className="bg-[#0c0c0e]/95 border border-zinc-800 hover:border-indigo-505/40 rounded-2xl p-5 cursor-pointer transition shadow-sm hover:shadow-md text-left relative overflow-hidden group"
          id="stat-card-active-week"
        >
          <div className="flex items-center justify-between mb-3 relative z-10">
            <span className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Tuần đang học</span>
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg group-hover:bg-indigo-650 group-hover:text-zinc-100 transition">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10 space-y-1">
            <div className="text-lg font-bold text-zinc-100 truncate line-clamp-1">{activeWeek.title.split(': ')[1] || activeWeek.title}</div>
            <div className="text-[10px] font-mono text-indigo-400 uppercase font-bold">⚓ {activeWeek.id.replace('_', ' ')}</div>
          </div>
          <div className="absolute -bottom-6 -right-6 w-16 h-16 bg-indigo-600/5 rounded-full group-hover:scale-125 transition-transform"></div>
        </div>

        {/* Metric 2: Mastered count */}
        <div className="bg-[#0c0c0e]/95 border border-zinc-800 rounded-2xl p-5 text-left relative overflow-hidden" id="stat-card-mastered">
          <div className="flex items-center justify-between mb-3">
            <span className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Tuần Mastered (Điêu luyện)</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-450 rounded-lg">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="text-3xl font-extrabold text-zinc-100">
              {masteredCount} <span className="text-sm font-normal text-zinc-500">/ 15 tuần</span>
            </div>
            <div className="w-full bg-zinc-850 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-505"
                style={{ width: `${(masteredCount / totalWeeks) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metric 3: Review count */}
        <div 
          onClick={() => onNavigate('week_detail', weeks.find(w => w.needReview || w.status === 'review')?.id || 'week_1')}
          className="bg-[#0c0c0e]/95 border border-zinc-800 hover:border-zinc-700/85 rounded-2xl p-5 cursor-pointer transition text-left relative overflow-hidden" 
          id="stat-card-reviews"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-zinc-400 text-xs font-bold uppercase tracking-wider text-rose-500">Cần ôn lại khẩn cấp</span>
            <div className="p-2 bg-rose-500/10 text-rose-455 rounded-lg">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-rose-550">{reviewCount}</div>
            <div className="text-xs text-rose-450 mt-1 uppercase tracking-wide font-semibold">Tập trung ghi nhớ</div>
          </div>
        </div>

        {/* Metric 4: General A+ preparation score */}
        <div className="bg-[#0c0c0e]/95 border border-zinc-800 rounded-2xl p-5 text-left relative overflow-hidden" id="stat-card-aplus-progress">
          <div className="flex items-center justify-between mb-3">
            <span className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Tiến trình A+</span>
            <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">{overallAStatsPercent}%</span>
          </div>
          <div className="space-y-2">
            <div className="text-xl font-bold text-zinc-100">{completedChecklistItems} <span className="text-xs text-zinc-500 font-normal">/ {totalChecklistItems} checklist items</span></div>
            <div className="w-full bg-zinc-850 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${overallAStatsPercent}%` }}
              />
            </div>
          </div>
        </div>

      </div>

      {/* Section 1: Visual Map of Week 1 to Week 15 */}
      <div className="bg-[#0c0c0e]/95 border border-zinc-800 rounded-2xl p-6 text-left" id="dashboard-weeks-progress-map">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-850 pb-4 mb-5">
          <div>
            <h2 className="text-lg font-display font-extrabold text-zinc-100 flex items-center gap-2">
              <CheckCircle2 className="w-5.5 h-5.5 text-indigo-400" />
              Tiến độ ôn tập Giáo trình 15 Tuần
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Bản tin học tập đúc kết. Click vào bất kì Thẻ tuần nào bên dưới để mở ngay giáo án chi tiết học tập.</p>
          </div>
          
          {/* Quick legend info */}
          <div className="flex flex-wrap gap-3.5 text-[10px] text-zinc-500 uppercase font-bold tracking-wide">
            <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-zinc-805 rounded-full"></div> Chưa học</span>
            <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-indigo-500 rounded-full"></div> Đang học</span>
            <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-rose-500 rounded-full"></div> Cần ôn lại</span>
            <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div> Điêu luyện</span>
          </div>
        </div>

        {/* 15 Weeks Grid (Responsive grid targeting desktop space nicely) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {weeks.map((wk) => {
            const config = statusColors[wk.status];
            return (
              <div
                key={wk.id}
                onClick={() => onNavigate('week_detail', wk.id)}
                className={`p-3.5 rounded-xl border cursor-pointer hover:border-indigo-400 transition-all duration-200 flex flex-col justify-between gap-3 text-left group ${config.card}`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono tracking-wider font-semibold uppercase text-zinc-500">
                      {wk.id.replace('_', ' ')}
                    </span>
                    <div className={`w-2 h-2 rounded-full ${config.bullet}`}></div>
                  </div>
                  <h4 className="font-extrabold text-xs text-zinc-200 group-hover:text-indigo-450 transition truncate">
                    {wk.title.split(': ')[1] || wk.title}
                  </h4>
                </div>

                <div className="flex justify-between items-center border-t border-zinc-850/60 pt-2 text-[10px] font-mono">
                  <span className={`${config.text}`}>{config.label}</span>
                  <span className="text-zinc-500">🎯 {wk.confidenceScore}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: 14-Day interactive Timeline Progress schedule */}
      <div className="bg-[#0c0c0e]/95 border border-zinc-800 rounded-2xl p-6 text-left" id="dashboard-14days-timeline">
        <div className="flex justify-between items-center border-b border-zinc-850 pb-4 mb-5">
          <div>
            <h2 className="text-lg font-display font-extrabold text-zinc-100 flex items-center gap-2">
              <Calendar className="w-5.5 h-5.5 text-indigo-400" />
              Lộ trình 14 ngày Chinh phục A+
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Tiến trình rèn luyện từng ngày. Click vào thẻ ngày bất kì để xem danh sách checklist hành động chi tiết.</p>
          </div>
          <button 
            onClick={() => onNavigate('study_plan')}
            className="text-xs text-indigo-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
          >
            Quản lý Lộ trình 
            <ChevronRight className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Timeline Carousel Grid mapping Day 1 to 14 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {studyDays.map((day) => {
            const progress = getDayProgress(day);
            const isCompleted = progress === 100;

            return (
              <div
                key={day.id}
                onClick={() => onNavigate('study_plan', day.id)}
                className={`p-3.5 rounded-xl border text-left cursor-pointer hover:border-indigo-400 transition-all duration-200 space-y-2 ${
                  isCompleted 
                    ? 'border-emerald-500/20 bg-emerald-950/5' 
                    : progress > 0 
                      ? 'border-indigo-500/20 bg-indigo-950/5' 
                      : 'border-zinc-850 bg-zinc-910/20'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className={`text-[10px] uppercase font-bold tracking-wider ${progress > 0 ? 'text-indigo-400' : 'text-zinc-550'}`}>
                    Day {day.dayNumber}
                  </span>
                  
                  {isCompleted ? (
                    <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded">OK</span>
                  ) : (
                    <span className="text-[9px] font-mono text-zinc-500">{progress}%</span>
                  )}
                </div>

                <p className="font-bold text-xs text-zinc-300 truncate leading-snug">{day.title.split(': ')[1] || day.title}</p>
                
                {/* Visual tiny layout progress bar */}
                <div className="w-full bg-zinc-900 h-1 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${isCompleted ? 'bg-emerald-500' : 'bg-indigo-505'}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom section layout splitting study sessions timeline on left, tips on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
        
        {/* Weekly Study hours log chart (8 cols) */}
        <div className="lg:col-span-8 bg-[#0c0c0e]/95 border border-zinc-800 rounded-2xl p-6 text-left space-y-5" id="dashboard-bar-chart-progress">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest block font-display">Sơ đồ tổng quan rèn luyện (7 ngày qua)</h3>
            <div className="flex gap-4 text-[9px] text-zinc-500 uppercase font-bold tracking-wider">
              <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-indigo-500 rounded-sm"></div> Lý thuyết</span>
              <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-emerald-500 rounded-sm"></div> Thực hành</span>
            </div>
          </div>

          <div className="h-44 flex items-end gap-3 justify-between pt-4">
            {/* Generate last 7 days metrics */}
            {(() => {
              const DayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
              const chartData = [];
              for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                d.setHours(0, 0, 0, 0);

                const label = DayNames[d.getDay()];
                const daySessions = studySessions.filter((s) => {
                  const sDate = new Date(s.date);
                  sDate.setHours(0, 0, 0, 0);
                  return sDate.getTime() === d.getTime();
                });

                const theory = daySessions
                  .filter((s) => s.type === 'theory' || s.type === 'exam')
                  .reduce((sum, s) => sum + s.duration, 0);

                const practice = daySessions
                  .filter((s) => s.type === 'exercise' || s.type === 'simulator')
                  .reduce((sum, s) => sum + s.duration, 0);

                chartData.push({
                  label,
                  theory,
                  practice,
                  total: theory + practice,
                  isToday: i === 0,
                  dateStr: d.toLocaleDateString('vi-VN', { month: 'numeric', day: 'numeric' })
                });
              }

              const maxMins = Math.max(...chartData.map(d => d.total), 30);

              return chartData.map((d, index) => {
                const percentTotal = (d.total / maxMins) * 100;
                const practiceH = d.total > 0 ? (d.practice / d.total) * percentTotal : 0;
                const theoryH = d.total > 0 ? (d.theory / d.total) * percentTotal : 0;

                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-1 group">
                    <div className="w-full bg-zinc-910/60 hover:bg-zinc-910/95 rounded-t-xl h-32 flex flex-col justify-end p-0.5 space-y-0.5 relative transition-colors duration-200">
                      
                      {/* Interactive custom hover tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 bg-zinc-950 border border-zinc-800 text-[10px] text-zinc-200 p-2.5 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap mb-2 leading-tight">
                        <span className="font-bold text-zinc-100">{d.dateStr}</span>
                        <div className="text-indigo-400 mt-1">Lý thuyết: {d.theory}m</div>
                        <div className="text-emerald-450 font-sans">Thực hành: {d.practice}m</div>
                      </div>

                      {d.practice > 0 && <div className="w-full bg-emerald-500 rounded-sm" style={{ height: `${practiceH}%` }} />}
                      {d.theory > 0 && <div className="w-full bg-indigo-500 rounded-sm" style={{ height: `${theoryH}%` }} />}
                      {d.total === 0 && <div className="w-full bg-zinc-800/10 h-1" />}
                    </div>
                    <span className={`text-[10px] uppercase font-bold text-center mt-1.5 ${d.isToday ? 'text-indigo-400 font-extrabold' : 'text-zinc-500'}`}>
                      {d.label}
                    </span>
                  </div>
                );
              });
            })()}
          </div>
        </div>

        {/* AI Trainer Banner (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          
          <div className="bg-gradient-to-br from-indigo-750 to-indigo-850 rounded-2xl p-5 relative overflow-hidden group text-left cursor-pointer shadow-lg transition duration-300" onClick={() => onNavigate('ai_coach')}>
            <div className="relative z-10 space-y-3.5">
              <div>
                <h3 className="font-bold text-lg text-white mb-0.5 flex items-center gap-1.5">
                  🎙️ Trợ lý AI Coach
                </h3>
                <p className="text-indigo-100 text-xs leading-relaxed">
                  Đồng hành gỡ rối các cấu trúc dữ liệu khó nhằn: Bảng băm, Cây đỏ đen, KMP search, hay đồ thị Dijkstra. Tìm kiếm câu trả lời ngay!
                </p>
              </div>
              <button className="w-full py-2.5 bg-zinc-100 text-indigo-700 rounded-xl text-xs font-extrabold hover:bg-white transition shadow-md cursor-pointer">
                Hỏi đáp AI Coach
              </button>
            </div>
            
            {/* Background elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-indigo-600 rounded-full opacity-55 transition-transform group-hover:scale-110"></div>
          </div>

          <div className="bg-[#0c0c0e]/95 border border-zinc-800 rounded-2xl p-4.5" id="dashboard-recent-sessions">
            <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-widest border-b border-zinc-800 pb-2 text-left font-display">Nhật ký phiên học gần nhất</h2>
            
            {/* Display sessions count */}
            {studySessions.length === 0 ? (
              <p className="text-xs text-zinc-500 italic py-4 text-left">Chưa ghi nhận thời gian học nào. Thử thực hành ngay nhé!</p>
            ) : (
              <div className="space-y-3 max-h-[160px] overflow-y-auto pr-1 pt-2.5 text-left font-sans text-xs">
                {[...studySessions].reverse().slice(0, 3).map((session, i) => (
                  <div key={i} className="border-l-2 border-zinc-700 pl-3 py-1 space-y-0.5 hover:border-indigo-400 transition-colors">
                    <div className="flex justify-between">
                      <span className="font-semibold text-zinc-300 text-[11px] truncate max-w-[150px]">
                        {session.type === 'theory' && '📚 Đọc lý thuyết'}
                        {session.type === 'exercise' && '🛠️ Luyện code logic'}
                        {session.type === 'simulator' && '🖥️ Chạy mô phỏng'}
                        {session.type === 'exam' && '⏱️ Ôn nhanh 30 phút'}
                      </span>
                      <span className="text-zinc-500 text-[10px]">{new Date(session.date).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <p className="text-[10px] text-zinc-500">
                      Thời lượng: <strong className="text-zinc-350">{session.duration} phút</strong>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#0c0c0e]/95 border border-zinc-800 rounded-2xl p-4.5" id="dashboard-review-exercises">
            <h2 className="text-xs font-bold text-rose-400 uppercase tracking-widest border-b border-zinc-800 pb-2 text-left font-display">Bài ôn tập cần chú ý ({exercisesReviewCount})</h2>
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 pt-2.5 text-left text-xs">
              {exercises.filter(e => e.status === 'review' || e.needReview || e.confidenceScore < 60).length === 0 ? (
                <p className="text-xs text-zinc-500 italic py-2 text-left">Tuyệt vời! Không có bài tập nào bị gắn cờ cần ôn luyện.</p>
              ) : (
                exercises.filter(e => e.status === 'review' || e.needReview || e.confidenceScore < 60).slice(0, 5).map((ex) => (
                  <div 
                    key={ex.id}
                    onClick={() => onNavigate('code_trainer', ex.id)}
                    className="p-2 border border-zinc-800 rounded-lg hover:border-indigo-500 cursor-pointer transition bg-zinc-950/40"
                  >
                    <div className="flex justify-between items-start gap-1">
                      <span className="font-semibold text-zinc-200 text-xs truncate max-w-[180px]">{ex.title}</span>
                      <span className="text-[9px] font-mono text-rose-450 bg-rose-500/10 px-1 rounded uppercase">{ex.difficulty}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-zinc-500 mt-1 font-mono">
                      <span>Week {ex.weekId ? ex.weekId.replace('week_', '') : '?'}: {ex.topic}</span>
                      <span className="text-indigo-400">Tự tin: {ex.confidenceScore}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
