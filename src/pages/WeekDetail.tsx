import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { WeekPlan } from '../types';
import { 
  CheckCircle, 
  AlertCircle, 
  BookOpen, 
  Brain, 
  FileCode, 
  Activity, 
  Play, 
  Save, 
  Star, 
  CheckSquare, 
  Square, 
  Award,
  BookMarked,
  ListChecks,
  Code
} from 'lucide-react';

interface WeekDetailProps {
  initialWeekId?: string | null;
  onNavigate: (page: string, targetId?: string) => void;
}

export default function WeekDetail({ initialWeekId = null, onNavigate }: WeekDetailProps) {
  const { weeks, updateWeek } = useStore();

  const [activeWeekId, setActiveWeekId] = useState<string>(initialWeekId || 'week_1');
  const [activeSubTab, setActiveSubTab] = useState<'theory' | 'pseudocode' | 'exercises' | 'checklists' | 'personal'>('theory');

  // Sync state if initialWeekId changes
  useEffect(() => {
    if (initialWeekId) {
      setActiveWeekId(initialWeekId);
    }
  }, [initialWeekId]);

  const activeWeek = weeks.find((w) => w.id === activeWeekId) || weeks[0];

  // Temporary local states for personal notes and mistakes to implement seamless editing
  const [localNotes, setLocalNotes] = useState('');
  const [localMistakes, setLocalMistakes] = useState('');
  const [isSavedNotify, setIsSavedNotify] = useState(false);

  useEffect(() => {
    if (activeWeek) {
      setLocalNotes(activeWeek.notes || '');
      setLocalMistakes(activeWeek.mistakes || '');
    }
  }, [activeWeek]);

  if (!activeWeek) {
    return (
      <div className="text-center py-12 bg-zinc-900 border border-zinc-800 rounded-xl max-w-2xl mx-auto">
        <AlertCircle className="w-12 h-12 text-rose-550 mx-auto mb-3" />
        <p className="text-zinc-400">Không tìm thấy giáo trình tuần này. Hãy quay lại Dashboard.</p>
      </div>
    );
  }

  // Handle saving of notes and mistakes
  const handleSavePersonalLogs = () => {
    updateWeek(activeWeek.id, {
      notes: localNotes,
      mistakes: localMistakes,
      lastReviewedAt: new Date().toISOString()
    });
    setIsSavedNotify(true);
    setTimeout(() => setIsSavedNotify(false), 2000);
  };

  // Toggle checks inside lists
  const toggleMustKnow = (taskId: string) => {
    const updated = activeWeek.mustKnowChecklist.map((task) => {
      if (task.id === taskId) return { ...task, done: !task.done };
      return task;
    });
    updateWeek(activeWeek.id, { mustKnowChecklist: updated });
  };

  const toggleAPlusClass = (taskId: string) => {
    const updated = activeWeek.aPlusChecklist.map((task) => {
      if (task.id === taskId) return { ...task, done: !task.done };
      return task;
    });
    updateWeek(activeWeek.id, { aPlusChecklist: updated });
  };

  // Convert status to readable text and color
  const statusConfig = {
    'not-started': { label: 'Chưa học', color: 'bg-zinc-800 text-zinc-400 border-zinc-700' },
    'learning': { label: 'Đang học', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
    'review': { label: 'Cần ôn lại', color: 'bg-rose-500/10 text-rose-450 border-rose-500/20' },
    'mastered': { label: 'Đã thuộc lòng', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  };

  return (
    <div className="space-y-8 text-left" id="week-detail-view-root">
      
      {/* Title block */}
      <div>
        <h1 className="text-3xl font-display font-bold text-zinc-100 tracking-tight">Kế hoạch Giáo trình chi tiết theo Tuần</h1>
        <p className="text-sm text-zinc-400 mt-1">Ôn tập chi tiết 15 tuần giáo trình, tự đánh giá tự tin, rèn luyện mã giả và ghi lại sai lầm.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: 15-Week side directory (4 cols) */}
        <div className="lg:col-span-4 bg-[#0c0c0e]/95 border border-zinc-800 rounded-2xl p-4.5 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="flex justify-between items-center px-1 pb-1">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Danh mục 15 Tuần</h3>
            <span className="text-[10px] font-mono text-zinc-500">Tuần 1-15</span>
          </div>

          <div className="space-y-2">
            {weeks.map((wk) => {
              const isSelected = wk.id === activeWeekId;
              const { label, color } = statusConfig[wk.status];

              return (
                <div
                  key={wk.id}
                  onClick={() => {
                    setActiveWeekId(wk.id);
                    setActiveSubTab('theory');
                  }}
                  className={`p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-650/10 border-indigo-500 text-zinc-200'
                      : 'bg-zinc-910/60 border-zinc-850 hover:bg-zinc-910 hover:border-zinc-700 text-zinc-400'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2.5">
                    <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase bg-indigo-950/20 px-1.5 py-0.5 rounded">
                      {wk.id.replace('_', ' ')}
                    </span>
                    
                    <span className={`text-[9px] font-semibold border rounded px-1.5 shrink-0 ${color}`}>
                      {label}
                    </span>
                  </div>

                  <h4 className="font-bold text-xs mt-1.5 text-zinc-200 truncate">{wk.title.split(': ')[1] || wk.title}</h4>
                  
                  {/* Performance Indicators */}
                  <div className="flex items-center gap-3 mt-1.5 text-[10px] text-zinc-500 font-mono">
                    <span className="flex items-center gap-1">🎯 Tự tin: {wk.confidenceScore}%</span>
                    {wk.needReview && (
                      <span className="text-rose-455">📌 Cần ôn</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Main Detailed Study Pad (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="bg-[#0c0c0e]/95 border border-zinc-800 rounded-2xl p-6 space-y-6" id="week-study-pad">
            
            {/* Week detailed title card */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-850 pb-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase bg-indigo-600/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/15">
                    HỌC PHẦN CHỦ ĐẠO
                  </span>
                  {activeWeek.needReview && (
                    <span className="text-[10px] font-semibold text-rose-400 flex items-center gap-1">
                      ⚠️ Ghim ôn tập thi cử
                    </span>
                  )}
                </div>
                <h2 className="text-2xl font-display font-extrabold text-zinc-100 tracking-tight">{activeWeek.title}</h2>
              </div>

              {/* Action toggles (needReview checkbox) */}
              <div className="flex items-center gap-3 self-start sm:self-center">
                <button
                  onClick={() => updateWeek(activeWeek.id, { needReview: !activeWeek.needReview })}
                  className={`text-xs px-3.5 py-2.5 rounded-xl border font-bold transition flex items-center gap-1.5 cursor-pointer select-none ${
                    activeWeek.needReview
                      ? 'bg-rose-500/15 border-rose-500/30 text-rose-405'
                      : 'bg-zinc-910 border-zinc-850 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <AlertCircle className="w-4 h-4" />
                  {activeWeek.needReview ? 'Đang Ghim ôn thi' : 'Ghim ôn thi'}
                </button>
              </div>
            </div>

            {/* Editable Status & Confidence Bar in study pad */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-zinc-910/40 border border-zinc-850 p-4.5 rounded-2xl">
              
              {/* Status Switcher segment */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Trạng thái rèn luyện</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['not-started', 'learning', 'review', 'mastered'] as const).map((st) => {
                    const isSelected = activeWeek.status === st;
                    let activeBtnClass = 'bg-zinc-800 text-zinc-200';
                    if (st === 'learning') activeBtnClass = 'bg-indigo-600 text-zinc-100 shadow';
                    if (st === 'review') activeBtnClass = 'bg-rose-600 text-zinc-100 shadow';
                    if (st === 'mastered') activeBtnClass = 'bg-emerald-600 text-zinc-100 shadow';

                    return (
                      <button
                        key={st}
                        onClick={() => updateWeek(activeWeek.id, { status: st })}
                        className={`text-[10px] font-bold py-2 rounded-lg transition text-center cursor-pointer border border-transparent ${
                          isSelected ? activeBtnClass : 'bg-zinc-950 text-zinc-550 hover:text-zinc-300'
                        }`}
                      >
                        {st === 'not-started' && 'Chưa bắt đầu'}
                        {st === 'learning' && 'Đang học'}
                        {st === 'review' && 'Cần ôn lại'}
                        {st === 'mastered' && 'Điêu luyện'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Confidence Meter 0 - 100 */}
              <div className="space-y-1.5 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center text-xs">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Mức độ tự tin cá nhân (%)</label>
                    <span className="font-mono font-extrabold text-indigo-400">{activeWeek.confidenceScore}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={activeWeek.confidenceScore}
                    onChange={(e) => updateWeek(activeWeek.id, { confidenceScore: parseInt(e.target.value) })}
                    className="w-full h-1.5 bg-zinc-850 rounded-lg appearance-none cursor-pointer mt-3 accent-indigo-500"
                  />
                </div>
                
                <p className="text-[10px] text-zinc-500 italic">Mục tiêu: Đạt {'>'}=85% tự tin trước khi thi để nắm chắc cơ hội điểm A+.</p>
              </div>

            </div>

            {/* Inner detailed section selectors */}
            <div className="flex border-b border-zinc-850 overflow-x-auto gap-2">
              <button
                onClick={() => setActiveSubTab('theory')}
                className={`flex items-center gap-1.5 px-4 py-2.5 border-b-2 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  activeSubTab === 'theory'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Lý thuyết rút gọn
              </button>
              <button
                onClick={() => setActiveSubTab('pseudocode')}
                className={`flex items-center gap-1.5 px-4 py-2.5 border-b-2 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  activeSubTab === 'pseudocode'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileCode className="w-4 h-4" />
                Mã giả Pseudocode
              </button>
              <button
                onClick={() => setActiveSubTab('exercises')}
                className={`flex items-center gap-1.5 px-4 py-2.5 border-b-2 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  activeSubTab === 'exercises'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Award className="w-4 h-4" />
                Thực hành Giải thuật ({activeWeek.exerciseList.length})
              </button>
              <button
                onClick={() => setActiveSubTab('checklists')}
                className={`flex items-center gap-1.5 px-4 py-2.5 border-b-2 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  activeSubTab === 'checklists'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <ListChecks className="w-4 h-4" />
                Checklists Ôn thi (A+)
              </button>
              <button
                onClick={() => setActiveSubTab('personal')}
                className={`flex items-center gap-1.5 px-4 py-2.5 border-b-2 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  activeSubTab === 'personal'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Brain className="w-4 h-4" />
                Sổ tay & Sai lầm
              </button>
            </div>

            {/* Inner Study Content Box Display */}
            <div className="min-h-[260px] text-sm text-zinc-350 leading-relaxed text-left" id="week-tab-content-terminal">
              
              {/* Subtab Theory Summary */}
              {activeSubTab === 'theory' && (
                <div className="space-y-4">
                  <div className="bg-zinc-950 border border-zinc-850 p-5 rounded-xl">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3.5">Nội dung cốt lõi của tuần</h3>
                    <p className="whitespace-pre-line text-zinc-200 text-sm leading-relaxed">{activeWeek.theorySummary}</p>
                  </div>

                  {/* Covered individual lists items */}
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Các chủ đề con bao phủ:</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {activeWeek.topics.map((t, i) => (
                        <span key={i} className="text-xs bg-zinc-900 border border-zinc-800 text-indigo-300 px-3 py-1 rounded-lg">
                          📖 {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Subtab Pseudocode list */}
              {activeSubTab === 'pseudocode' && (
                <div className="space-y-4">
                  {activeWeek.pseudocodeList.length === 0 ? (
                    <p className="text-xs text-zinc-500 italic">Chưa thiết lập mã giả chính cho tuần học này.</p>
                  ) : (
                    activeWeek.pseudocodeList.map((pseudo, idx) => (
                      <div key={idx} className="space-y-2 border border-zinc-850 p-4 rounded-xl bg-zinc-950">
                        <h4 className="font-bold text-xs text-indigo-400 flex items-center gap-1.5">
                          <Code className="w-3.5 h-3.5" />
                          {pseudo.title}
                        </h4>
                        <pre className="p-3 bg-zinc-900/40 rounded border border-zinc-850 text-xs font-mono text-indigo-300 overflow-x-auto whitespace-pre">
                          {pseudo.code}
                        </pre>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Subtab Exercise lists of the Week */}
              {activeSubTab === 'exercises' && (
                <div className="space-y-4">
                  {activeWeek.exerciseList.length === 0 ? (
                    <p className="text-xs text-zinc-500 italic">Chưa liên kết bài luyện tập nào riêng cho tuần học này.</p>
                  ) : (
                    activeWeek.exerciseList.map((ex, idx) => (
                      <div key={idx} className="bg-zinc-950 border border-zinc-850 rounded-xl p-4 space-y-3 hover:border-zinc-750 transition duration-150">
                        <div className="flex justify-between items-center sm:items-start gap-4">
                          <div>
                            <span className={`text-[8px] font-mono tracking-wider font-semibold px-2 py-0.5 rounded border uppercase inline-block mb-1 bg-amber-500/10 text-amber-500 border-amber-500/10`}>
                              {ex.difficulty}
                            </span>
                            <h4 className="font-bold text-sm text-zinc-200 mt-0.5">{ex.title}</h4>
                          </div>

                          <button
                            onClick={() => onNavigate('code_trainer', 'quick_sort')} // fallbacks or we can pass a code
                            className="flex items-center gap-1 bg-indigo-650 hover:bg-indigo-600 font-bold text-xs text-zinc-100 p-2 px-3 rounded-lg transition shrink-0 cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            Gõ Code
                          </button>
                        </div>

                        <div className="text-xs text-zinc-400 border-l-2 border-zinc-700 pl-3 leading-relaxed py-1 space-y-1">
                          <p className="font-semibold text-zinc-300">Đặc tả đề bài:</p>
                          <p>{ex.statement}</p>
                        </div>

                        {ex.sampleInput && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono bg-zinc-900/60 p-2.5 rounded border border-zinc-850">
                            <div>
                              <span className="text-zinc-500 block">Ví dụ Input:</span>
                              <span className="text-zinc-300 whitespace-pre">{ex.sampleInput}</span>
                            </div>
                            <div>
                              <span className="text-zinc-500 block">Ví dụ Output:</span>
                              <span className="text-indigo-400 whitespace-pre">{ex.sampleOutput}</span>
                            </div>
                          </div>
                        )}

                        {ex.idea && (
                          <p className="text-xs text-zinc-500">
                            <strong>Ý tưởng thuật toán:</strong> {ex.idea}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Subtab Checklists: Must Know and A+ */}
              {activeSubTab === 'checklists' && (
                <div className="space-y-6">
                  
                  {/* Must Know Checklist segment */}
                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 space-y-3">
                    <div className="flex items-center gap-1.5 pb-2 border-b border-zinc-850">
                      <BookMarked className="w-4 h-4 text-indigo-400" />
                      <h4 className="font-bold text-xs text-zinc-200 uppercase tracking-widest">Tiêu chí vững chắc ôn thi (Cơ bản - Must Know)</h4>
                    </div>

                    <div className="space-y-2">
                      {activeWeek.mustKnowChecklist.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => toggleMustKnow(task.id)}
                          className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer select-none transition ${
                            task.done 
                              ? 'bg-zinc-950/20 border-zinc-850/40 text-zinc-550' 
                              : 'bg-zinc-900/30 border-zinc-850 text-zinc-250 hover:bg-zinc-900'
                          }`}
                        >
                          <button className="pt-0.5">
                            {task.done ? (
                              <CheckCircle className="w-4.5 h-4.5 text-indigo-500 fill-indigo-500/10" />
                            ) : (
                              <Square className="w-4.5 h-4.5 text-zinc-700" />
                            )}
                          </button>
                          <span className={`text-xs font-semibold ${task.done ? 'line-through text-zinc-500' : 'text-zinc-300'}`}>{task.task}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* A+ Checklist segment */}
                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 space-y-3">
                    <div className="flex items-center gap-1.5 pb-2 border-b border-zinc-850">
                      <Award className="w-4 h-4 text-emerald-400" />
                      <h4 className="font-bold text-xs text-emerald-400 uppercase tracking-widest">Tiêu chí đoạt điểm tuyệt đối (Thượng đẳng - A+ Score)</h4>
                    </div>

                    <div className="space-y-2">
                      {activeWeek.aPlusChecklist.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => toggleAPlusClass(task.id)}
                          className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer select-none transition ${
                            task.done 
                              ? 'bg-zinc-950/20 border-zinc-850/40 text-zinc-550' 
                              : 'bg-zinc-900/30 border-zinc-850 text-zinc-250 hover:bg-zinc-900'
                          }`}
                        >
                          <button className="pt-0.5">
                            {task.done ? (
                              <CheckCircle className="w-4.5 h-4.5 text-emerald-500 fill-emerald-500/10" />
                            ) : (
                              <Square className="w-4.5 h-4.5 text-zinc-700" />
                            )}
                          </button>
                          <span className={`text-xs font-semibold ${task.done ? 'line-through text-zinc-500' : 'text-zinc-300'}`}>{task.task}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* Subtab Personal: Notes and mistakes with manual save buttons */}
              {activeSubTab === 'personal' && (
                <div className="space-y-5">
                  
                  {/* Notes pad */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">📝 Sổ tay lý thuyết & Tư duy cá nhân</label>
                      <span className="text-[10px] text-zinc-500">Tự ghi lại các lưu ý đặc trưng của bạn</span>
                    </div>
                    <textarea
                      rows={4}
                      placeholder="Ghi ghép lại tóm tắt cấu trúc, cách thức liên tưởng sơ đồ..."
                      value={localNotes}
                      onChange={(e) => setLocalNotes(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-850 text-xs text-zinc-200 p-3.5 rounded-xl outline-none focus:border-indigo-500 font-sans"
                    />
                  </div>

                  {/* Mistakes diary */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-rose-455 uppercase tracking-widest">❌ Sổ Nhật ký Sai lầm (Tránh mất điểm)</label>
                      <span className="text-[10px] text-zinc-550">Lỗi biên dịch, nhầm thuật toán, out of bounds...</span>
                    </div>
                    <textarea
                      rows={4}
                      placeholder="Lỗi #1: Quên giải phóng con trỏ rác...\nLỗi #2: Không xử lý trường hợp mảng kích cỡ 1..."
                      value={localMistakes}
                      onChange={(e) => setLocalMistakes(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-850 text-xs text-rose-100 p-3.5 rounded-xl outline-none focus:border-rose-550/30 font-sans"
                    />
                  </div>

                  {/* Save button and indicator */}
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={handleSavePersonalLogs}
                      className="px-4.5 py-3 bg-indigo-600 hover:bg-indigo-500 text-zinc-100 text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      Lưu thay đổi Sổ tay
                    </button>
                    
                    {isSavedNotify && (
                      <span className="text-xs text-emerald-400 font-semibold animate-fade-in block">
                        ✓ Đã đồng bộ thành công vào LocalStorage!
                      </span>
                    )}
                  </div>

                </div>
              )}

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
