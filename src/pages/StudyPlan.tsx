import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { CheckSquare, Square, Calendar, ArrowRight, BookOpen, Clock, AlertCircle, Award, CheckCircle2 } from 'lucide-react';

interface StudyPlanProps {
  onNavigate: (page: string, targetId?: string) => void;
}

export default function StudyPlan({ onNavigate }: StudyPlanProps) {
  const { studyDays, toggleStudyTask, weeks } = useStore();
  const [selectedDayId, setSelectedDayId] = useState<string>('day_1');

  // Find the selected day details
  const currentDay = studyDays.find((d) => d.id === selectedDayId) || studyDays[0];

  // Map weeks for quick queries
  const getWeekName = (weekId: string) => {
    const wk = weeks.find((w) => w.id === weekId);
    return wk ? wk.title : weekId;
  };

  const getDayProgress = (day: typeof studyDays[0]) => {
    if (!day.tasks || day.tasks.length === 0) return 0;
    const doneCount = day.tasks.filter((t) => t.done).length;
    return Math.round((doneCount / day.tasks.length) * 100);
  };

  const totalTasksCount = studyDays.reduce((sum, d) => sum + d.tasks.length, 0);
  const totalTasksDone = studyDays.reduce((sum, d) => sum + d.tasks.filter((t) => t.done).length, 0);
  const overallProgressPercent = totalTasksCount ? Math.round((totalTasksDone / totalTasksCount) * 100) : 0;

  return (
    <div className="space-y-8 text-left" id="study-plan-root">
      
      {/* Header section with cumulative stats card */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border-b border-zinc-805 pb-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-zinc-100 tracking-tight flex items-center gap-2">
            <Calendar className="w-8 h-8 text-indigo-400" />
            Lộ trình Chinh phục điểm A+ (14 Ngày)
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            Lộ trình tăng tốc DSA khép kín được thiết kế đặc biệt bao phủ trọn vẹn lý thuyết và bài tập từ Week 1 tới Week 15 trong vòng 2 tuần trước khi bước vào phòng thi.
          </p>
        </div>

        {/* Big Overall Progress Card */}
        <div className="bg-[#0c0c0e]/90 border border-zinc-800 rounded-2xl p-4.5 w-full lg:w-80 space-y-3.5 shadow-md">
          <div className="flex justify-between items-center text-xs">
            <span className="text-zinc-400 font-semibold uppercase tracking-wider">Tiến độ tổng lực 14 ngày</span>
            <span className="font-mono font-bold text-indigo-400">{overallProgressPercent}%</span>
          </div>
          <div className="w-full bg-zinc-850 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-indigo-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${overallProgressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-zinc-500 font-mono">
            <span>Đã làm: {totalTasksDone}/{totalTasksCount} tasks</span>
            <span>Mục tiêu: Đạt 100% trước thi</span>
          </div>
        </div>
      </div>

      {/* Grid: Left side list of 14 Days (4 cols) | Right side detailed tasks for the selected Day (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
        
        {/* Navigation Sidebar List for Days */}
        <div className="lg:col-span-4 space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest px-2 mb-1">Danh sách ngày học</h3>
          
          <div className="space-y-2">
            {studyDays.map((day) => {
              const isSelected = day.id === selectedDayId;
              const progress = getDayProgress(day);
              const isCompleted = progress === 100;

              return (
                <div
                  key={day.id}
                  onClick={() => setSelectedDayId(day.id)}
                  className={`p-3.5 rounded-xl border transition-all duration-250 cursor-pointer flex flex-col gap-2 relative overflow-hidden group ${
                    isSelected
                      ? 'bg-indigo-650/10 border-indigo-500/80 text-zinc-100 shadow-sm'
                      : 'bg-zinc-910/70 border-zinc-850 hover:border-zinc-700 text-zinc-350'
                  }`}
                  id={`study-day-card-${day.dayNumber}`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold tracking-wide ${isSelected ? 'text-indigo-400' : 'text-zinc-400'}`}>
                          Day {day.dayNumber}
                        </span>
                        {isCompleted && (
                          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 fill-emerald-500/10 shrink-0" />
                        )}
                      </div>
                      <h4 className="font-bold text-xs truncate mt-0.5">{day.title}</h4>
                    </div>

                    <span className="font-mono text-[10px] font-bold text-zinc-400 bg-zinc-800/60 px-2 py-0.5 rounded-md shrink-0">
                      {progress}%
                    </span>
                  </div>

                  {/* Micro Progress Bar inside side card */}
                  <div className="w-full bg-zinc-900/40 h-1 rounded-full overflow-hidden mt-1">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${isCompleted ? 'bg-emerald-500' : 'bg-indigo-505'}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* Weeks badge summary row in day card */}
                  <div className="flex flex-wrap gap-1 mt-1">
                    {day.focusWeeks.map((wId) => (
                      <span key={wId} className="text-[8px] font-mono tracking-tight font-semibold bg-zinc-800/40 text-zinc-400 border border-zinc-800 px-1.5 py-0.5 rounded uppercase">
                        {wId.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Study Task List for the selected Day */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="bg-[#0c0c0e]/95 border border-zinc-800 rounded-2xl p-6 space-y-6" id="selected-day-tasks-board">
            
            {/* Day Title and focused weeks mapping */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-850 pb-5">
              <div className="space-y-1">
                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full uppercase font-bold tracking-wider">
                  Trọng tâm nghiên cứu Ngày {currentDay.dayNumber}
                </span>
                <h2 className="text-xl font-display font-bold text-zinc-100">{currentDay.title}</h2>
              </div>

              {/* Day's progress badge */}
              <div className="flex items-center gap-2 bg-zinc-900/60 border border-zinc-800 px-3.5 py-2 rounded-xl shrink-0 self-start sm:self-center">
                <div className="text-left">
                  <span className="text-[9px] uppercase tracking-wide text-zinc-500 font-bold block">Hoạt động Hôm Nay</span>
                  <div className="text-sm font-mono font-bold text-zinc-200">
                    {currentDay.tasks.filter(t => t.done).length} / {currentDay.tasks.length} Hoàn thành
                  </div>
                </div>
              </div>
            </div>

            {/* Focused Weeks Guide cards */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Giáo trình Tuần Tương Ứng</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentDay.focusWeeks.map((wId) => {
                  const weekDetails = weeks.find((w) => w.id === wId);
                  if (!weekDetails) return null;

                  return (
                    <div
                      key={wId}
                      onClick={() => onNavigate('week_detail', wId)}
                      className="bg-zinc-910/50 hover:bg-zinc-910 border border-zinc-850 hover:border-indigo-500/30 rounded-xl p-3.5 text-left cursor-pointer transition flex items-start gap-3 group"
                    >
                      <div className="p-2 bg-indigo-500/5 text-indigo-400 border border-indigo-500/10 rounded-lg group-hover:bg-indigo-600 group-hover:text-zinc-100 transition shrink-0">
                        <BookOpen className="w-4.5 h-4.5" />
                      </div>
                      <div className="space-y-0.5 overflow-hidden">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold">Xem Giáo Trình</span>
                        <h4 className="font-bold text-xs text-zinc-200 group-hover:text-indigo-400 transition truncate">{weekDetails.title}</h4>
                        <p className="text-[10px] text-zinc-500 truncate">{weekDetails.topics.join(', ')}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Task Checklist Items */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Danh mục hành động</h3>
                <span className="text-[10px] text-zinc-500 italic">Nhấp vào ô để ghi nhận tích cực tiến trình</span>
              </div>

              <div className="space-y-2.5">
                {currentDay.tasks.map((task) => {
                  return (
                    <div
                      key={task.id}
                      onClick={() => toggleStudyTask(currentDay.id, task.id)}
                      className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer select-none transition duration-200 ${
                        task.done
                          ? 'bg-zinc-950/40 border-zinc-850/60 text-zinc-500'
                          : 'bg-zinc-900/60 border-zinc-800 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900'
                      }`}
                    >
                      <button className="pt-0.5 text-zinc-400 shrink-0">
                        {task.done ? (
                          <CheckCircle2 className="w-5 h-5 text-indigo-500 fill-indigo-500/10" />
                        ) : (
                          <Square className="w-5 h-5 text-zinc-700 hover:text-zinc-500" />
                        )}
                      </button>

                      <div className="text-left space-y-1 overflow-hidden flex-1">
                        <p className={`text-xs font-semibold leading-relaxed ${task.done ? 'line-through text-zinc-550' : 'text-zinc-200'}`}>
                          {task.taskText}
                        </p>
                        
                        <div className="flex items-center gap-2">
                          {/* Task category badge */}
                          <span className={`text-[8px] font-mono tracking-wide px-1.5 py-0.5 rounded font-bold uppercase ${
                            task.type === 'theory' ? 'bg-indigo-500/10 text-indigo-400' :
                            task.type === 'practice' ? 'bg-emerald-500/10 text-emerald-400' :
                            task.type === 'pseudocode' ? 'bg-purple-500/10 text-purple-400' :
                            task.type === 'review' ? 'bg-rose-500/10 text-rose-400' :
                            'bg-amber-500/10 text-amber-500'
                          }`}>
                            {task.type}
                          </span>

                          {task.weekId && (
                            <span 
                              onClick={(e) => {
                                e.stopPropagation();
                                if (task.weekId) onNavigate('week_detail', task.weekId);
                              }}
                              className="text-[9px] text-zinc-500 hover:underline hover:text-indigo-400 truncate"
                            >
                              ⚓ {getWeekName(task.weekId)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Practical Advice Tips card depending on progress */}
            <div className="bg-zinc-910/30 border border-dashed border-zinc-800 rounded-xl p-4.5 text-left flex gap-3.5 items-start">
              <span className="text-2xl pt-0.5">💡</span>
              <div className="text-xs space-y-1 text-zinc-400">
                <h5 className="font-bold text-zinc-200 uppercase tracking-wide text-[10px]">Lời khuyên thi đấu trong ngày Hành trình</h5>
                <p className="leading-relaxed">
                  Đừng chỉ tích xong việc trên bảng! Hãy chủ động click vào <strong className="text-indigo-400 hover:underline cursor-pointer" onClick={() => { if (currentDay.focusWeeks[0]) onNavigate('week_detail', currentDay.focusWeeks[0]); }}>Giáo trình Tuần tương ứng</strong> để tự viết tay mã giả Pseudocode và hoàn thành danh sách bài tập. Đó mới là chìa khóa thấu hiểu đạt điểm tuyệt đối A+.
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
