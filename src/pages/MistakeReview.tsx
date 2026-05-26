import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Exercise, MistakeItem } from '../types';
import { 
  ShieldAlert, 
  Filter, 
  Search, 
  Check, 
  Edit3, 
  Play, 
  BookOpen, 
  AlertCircle, 
  Plus, 
  X, 
  FileText,
  BadgeAlert,
  HelpCircle,
  AlertTriangle,
  CheckCircle,
  FolderOpen
} from 'lucide-react';

interface MistakeReviewProps {
  onNavigate: (page: string, targetId?: string) => void;
}

export default function MistakeReview({ onNavigate }: MistakeReviewProps) {
  const { 
    exercises, 
    mistakes = [], 
    addMistake, 
    markMistakeFixed, 
    updateMistakeNote,
    updateExercise,
    showToast 
  } = useStore();

  // Filter and Search States
  const [selectedWeek, setSelectedWeek] = useState<string>('all');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedSource, setSelectedSource] = useState<string>('all');
  const [filterFixedStatus, setFilterFixedStatus] = useState<string>('unfixed'); // 'all', 'fixed', 'unfixed'
  const [searchQuery, setSearchQuery] = useState('');

  // Manual Mistake Modal/Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMistakeTitle, setNewMistakeTitle] = useState('');
  const [newMistakeText, setNewMistakeText] = useState('');
  const [newMistakeWeek, setNewMistakeWeek] = useState('week_1');
  const [newMistakeTopic, setNewMistakeTopic] = useState('');
  const [newMistakeSeverity, setNewMistakeSeverity] = useState<'info' | 'medium' | 'high'>('medium');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('');

  // Manual Note Editing state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [tempNoteText, setTempNoteText] = useState('');

  // 1. Collect and combine all source items into a unified presentation
  // Derived unique topics across exercises and mistakes
  const uniqueTopics = Array.from(new Set([
    ...exercises.map(e => e.topic).filter(Boolean),
    ...mistakes.map(m => m.topic).filter(Boolean)
  ])) as string[];

  // Statistics calculation
  const totalMistakesCount = mistakes.length;
  const unfixedCount = mistakes.filter(m => !m.fixed).length;
  const severeCount = mistakes.filter(m => !m.fixed && m.severity === 'high').length;
  const fixedCount = mistakes.filter(m => m.fixed).length;

  // Filter application to mistake array
  const filteredMistakes = mistakes.filter(m => {
    // Week Filter
    if (selectedWeek !== 'all' && m.weekId !== selectedWeek) return false;

    // Topic Filter
    if (selectedTopic !== 'all' && m.topic !== selectedTopic) return false;

    // Severity Filter
    if (selectedSeverity !== 'all' && m.severity !== selectedSeverity) return false;

    // Source Filter
    if (selectedSource !== 'all' && m.source !== selectedSource) return false;

    // Fixed/Unfixed status
    if (filterFixedStatus === 'fixed' && !m.fixed) return false;
    if (filterFixedStatus === 'unfixed' && m.fixed) return false;

    // Search Query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTitle = m.title.toLowerCase().includes(q);
      const matchText = m.mistakeText.toLowerCase().includes(q);
      const matchNote = (m.note || '').toLowerCase().includes(q);
      if (!matchTitle && !matchText && !matchNote) return false;
    }

    // Difficulty filter (cross reference to exercise index if applicable)
    if (selectedDifficulty !== 'all' && m.exerciseId) {
      const parentEx = exercises.find(e => e.id === m.exerciseId);
      if (!parentEx || parentEx.difficulty !== selectedDifficulty) return false;
    }

    return true;
  });

  // Derived list of "Exercises needing review / confidence debt" to suggest focused practice
  const weakExercises = exercises.filter(e => {
    const isWeak = (e.confidenceScore !== undefined && e.confidenceScore > 0 && e.confidenceScore < 60) || e.needReview || e.status === 'review';
    // Match basic filters
    if (selectedWeek !== 'all' && e.weekId !== selectedWeek) return false;
    if (selectedTopic !== 'all' && e.topic !== selectedTopic) return false;
    if (selectedDifficulty !== 'all' && e.difficulty !== selectedDifficulty) return false;
    return isWeak;
  });

  // Action methods
  const handleAddNewManualMistake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMistakeTitle.trim() || !newMistakeText.trim()) {
      showToast('Vui lòng điền tiêu đề và mô tả sai lầm.', 'error');
      return;
    }

    let resolvedExId = selectedExerciseId || undefined;
    let resolvedTitle = newMistakeTitle;
    let resolvedTopic = newMistakeTopic;

    if (resolvedExId) {
      const matchEx = exercises.find(ex => ex.id === resolvedExId);
      if (matchEx) {
        resolvedTitle = matchEx.title;
        resolvedTopic = matchEx.topic || 'Dòng giải thuật';
        // Force the parent exercise update
        updateExercise(resolvedExId, { needReview: true });
      }
    }

    addMistake({
      exerciseId: resolvedExId,
      weekId: newMistakeWeek,
      topic: resolvedTopic || 'Tổng hợp',
      title: resolvedTitle,
      mistakeText: newMistakeText,
      source: "personal",
      severity: newMistakeSeverity,
      fixed: false,
      note: ""
    });

    // Reset Form fields
    setNewMistakeTitle('');
    setNewMistakeText('');
    setNewMistakeTopic('');
    setSelectedExerciseId('');
    setShowAddForm(false);
    showToast('🎉 Đã lập ký lục sai lầm mới thành công! Hãy chú ý tìm cách giải quyết triệt để lỗi này.', 'success');
  };

  const handleFixMistake = (id: string) => {
    markMistakeFixed(id);
    showToast('🎉 Đã xác nhận khắc phục thành công! Bài tập liên kết đã được điều phối năng lực tự tin.', 'success');
  };

  const handleSaveNoteAction = (id: string) => {
    updateMistakeNote(id, tempNoteText);
    setEditingNoteId(null);
    showToast('Đã cập nhật ghi chú khắc học thành công!', 'success');
  };

  return (
    <div className="space-y-6 text-left" id="mistake-review-hub-root">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-zinc-855 pb-5 gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-display font-extrabold text-zinc-100 flex items-center gap-2">
            <ShieldAlert className="w-7 h-7 text-rose-500" />
            Lỗi Sai Của Tôi (Mistake Review Center)
          </h1>
          <p className="text-xs text-zinc-400">
            Hội tụ toàn diện hồ sơ sai sót, cạm bẫy Big-O và phương án khắc chế để lấp đầy hổng kiến thức trước thi.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-zinc-100 text-xs font-bold rounded-xl shadow-lg hover:shadow-xl cursor-pointer transition flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? "Ẩn hộp thoại" : "Ghi nhận lỗi mới"}
        </button>
      </div>

      {/* Manual mistake record panel */}
      {showAddForm && (
        <form onSubmit={handleAddNewManualMistake} className="bg-zinc-900 border border-zinc-805 rounded-2xl p-6 space-y-4 font-sans max-w-2xl">
          <h2 className="text-sm font-bold text-zinc-200 uppercase tracking-widest flex items-center gap-1.5 border-b border-zinc-800 pb-2">
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            Lập Hồ Sơ Ghi Nhận Sai Lầm Giải Thuật
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-zinc-400 block font-bold uppercase text-[10px]">Tiêu đề sai sót / Tên lỗi:</label>
              <input
                type="text"
                value={newMistakeTitle}
                onChange={(e) => setNewMistakeTitle(e.target.value)}
                placeholder="Ví dụ: Đụng độ Hash; DFS đệ quy tràn Stack"
                disabled={!!selectedExerciseId}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 outline-none focus:border-rose-500 text-zinc-200"
              />
            </div>

            <div className="space-y-1">
              <label className="text-zinc-400 block font-bold uppercase text-[10px]/none">Liên kết tới bài tập chuẩn (Nếu có):</label>
              <select
                value={selectedExerciseId}
                onChange={(e) => {
                  setSelectedExerciseId(e.target.value);
                  const selectedEx = exercises.find(ex => ex.id === e.target.value);
                  if (selectedEx) {
                    setNewMistakeTitle(selectedEx.title);
                    setNewMistakeTopic(selectedEx.topic || '');
                    setNewMistakeWeek(selectedEx.weekId || 'week_1');
                  }
                }}
                className="w-full bg-zinc-950 border border-zinc-805 rounded-lg p-2.5 outline-none focus:border-rose-500 text-zinc-300"
              >
                <option value="">Không liên kết (Lỗi lý thuyết chung)</option>
                {exercises.map(e => (
                  <option key={e.id} value={e.id}>Week {e.weekId?.replace('week_', '')} - {e.title}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-zinc-400 block font-bold uppercase text-[10px]">Thuộc tuần:</label>
              <select
                value={newMistakeWeek}
                onChange={(e) => setNewMistakeWeek(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-805 rounded-lg p-2.5 outline-none focus:border-rose-500 text-zinc-300"
              >
                {Array.from({ length: 15 }, (_, i) => `week_${i + 1}`).map((wkId) => (
                  <option key={wkId} value={wkId}>Tuần học {wkId.replace('week_', '')}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-zinc-400 block font-bold uppercase text-[10px]">Phân loại chủ đề:</label>
              <input
                type="text"
                value={newMistakeTopic}
                onChange={(e) => setNewMistakeTopic(e.target.value)}
                placeholder="Ví dụ: Đồ thị / Quy hoạch động"
                disabled={!!selectedExerciseId}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 outline-none focus:border-rose-500 text-zinc-200"
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-zinc-400 block font-bold uppercase text-[10px]">Mức độ nghiêm trọng:</label>
              <div className="flex gap-4 pt-1">
                {[
                  { key: 'info', label: 'Cần Lưu Ý (Info)', color: 'text-zinc-400' },
                  { key: 'medium', label: 'Cảnh Báo (Medium)', color: 'text-amber-500' },
                  { key: 'high', label: 'Rất Nghiêm Trọng (High)', color: 'text-rose-500' }
                ].map(sev => (
                  <label key={sev.key} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="severity"
                      checked={newMistakeSeverity === sev.key}
                      onChange={() => setNewMistakeSeverity(sev.key as any)}
                      className="accent-rose-500"
                    />
                    <span className={`text-xs font-semibold ${sev.color}`}>{sev.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-zinc-400 block font-bold uppercase text-[10px]">Mô tả bẫy lỗi sai / Sai phạm thuật toán đã vấp:</label>
              <textarea
                value={newMistakeText}
                onChange={(e) => setNewMistakeText(e.target.value)}
                placeholder="Hãy viết chi tiết vì sao sai (Quên kiểm tra mảng rỗng, gán sai con trỏ, nhầm lẫn Big-O...)"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 min-h-[90px] outline-none text-zinc-200 focus:border-rose-500"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-zinc-950 border border-zinc-800 text-zinc-400 text-xs font-bold rounded-lg hover:bg-zinc-800 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-rose-600 text-zinc-100 text-xs font-bold rounded-lg hover:bg-rose-500 transition"
            >
              Lưu hồ sơ lỗi
            </button>
          </div>
        </form>
      )}

      {/* STATISTICS PANEL CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="mistake-stats-cards">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Tổng lỗi sai hồ sơ</span>
          <div className="flex items-baseline gap-1 bg-zinc-950/20 p-1.5 rounded-lg mt-2 justify-center">
            <span className="text-2xl font-extrabold text-rose-500 font-display">{totalMistakesCount}</span>
            <span className="text-xs text-zinc-500">Mục ghi nhận</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Lỗi chưa khắc phục</span>
          <div className="flex items-baseline gap-1 bg-zinc-950/20 p-1.5 rounded-lg mt-2 justify-center">
            <span className="text-2xl font-extrabold text-[#f43f5e] font-display">{unfixedCount}</span>
            <span className="text-xs text-zinc-500">Chưa sửa</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Lỗ hổng high-octane (Severe)</span>
          <div className="flex items-baseline gap-1 bg-zinc-950/20 p-1.5 rounded-lg mt-2 justify-center">
            <span className="text-2xl font-extrabold text-amber-500 font-display">{severeCount}</span>
            <span className="text-xs text-zinc-500">Nghiêm trọng</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Đã dẹp bỏ lỗi</span>
          <div className="flex items-baseline gap-1 bg-zinc-950/20 p-1.5 rounded-lg mt-2 justify-center">
            <span className="text-2xl font-extrabold text-emerald-500 font-display">{fixedCount}</span>
            <span className="text-xs text-zinc-500">Thành công</span>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS PANEL */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span className="text-[10.5px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-rose-500" />
            Bộ lọc rà soát của Mistake Center
          </span>
          <span className="text-[10px] text-zinc-500 uppercase font-bold">{filteredMistakes.length} hồ sơ hiển thị</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
          {/* Week */}
          <div className="space-y-1">
            <label className="text-zinc-500 block text-[10px] font-bold uppercase">Lọc theo tuần</label>
            <select
              value={selectedWeek}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg p-2 outline-none focus:border-rose-500"
            >
              <option value="all">Tất cả tuần (1-15)</option>
              {Array.from({ length: 15 }, (_, i) => `week_${i + 1}`).map(wId => (
                <option key={wId} value={wId}>Tuần số {wId.replace('week_', '')}</option>
              ))}
            </select>
          </div>

          {/* Topic */}
          <div className="space-y-1">
            <label className="text-zinc-500 block text-[10px] font-bold uppercase">Chủ đề thuật toán</label>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg p-2 outline-none focus:border-rose-500"
            >
              <option value="all">Tất cả chủ đề</option>
              {uniqueTopics.map((tp, idx) => (
                <option key={idx} value={tp}>{tp}</option>
              ))}
            </select>
          </div>

          {/* Severity */}
          <div className="space-y-1">
            <label className="text-zinc-500 block text-[10px] font-bold uppercase">Lọc mức nghiêm trọng</label>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg p-2 outline-none focus:border-rose-500"
            >
              <option value="all">Tất cả mức độ</option>
              <option value="info">Mức nhẹ (Info)</option>
              <option value="medium">Cảnh báo (Medium)</option>
              <option value="high">Cao độ (High)</option>
            </select>
          </div>

          {/* Difficulty */}
          <div className="space-y-1">
            <label className="text-zinc-500 block text-[10px] font-bold uppercase">Độ khó bài liên kết</label>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg p-2 outline-none focus:border-rose-500"
            >
              <option value="all">Tất cả độ khó</option>
              <option value="easy">Dễ (Easy)</option>
              <option value="medium">Trung bình (Medium)</option>
              <option value="hard">Khó (Hard)</option>
              <option value="a-plus">A+ Level</option>
            </select>
          </div>

          {/* Fixed Status */}
          <div className="space-y-1">
            <label className="text-zinc-500 block text-[10px] font-bold uppercase">Tình trạng sửa lỗi</label>
            <select
              value={filterFixedStatus}
              onChange={(e) => setFilterFixedStatus(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg p-2 outline-none focus:border-rose-500"
            >
              <option value="all">Tất cả (Đã & Chưa sửa)</option>
              <option value="unfixed">Chưa khắc phục (Unfixed)</option>
              <option value="fixed">Đã khắc phục hoàn toàn (Fixed)</option>
            </select>
          </div>

          {/* Search text query */}
          <div className="space-y-1">
            <label className="text-zinc-500 block text-[10px] font-bold uppercase">Từ khóa tìm kiếm</label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tiêu đề, mô tả..."
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg p-2 pl-7 outline-none focus:border-rose-500 text-xs"
              />
              <Search className="w-3.5 h-3.5 text-zinc-650 absolute left-2.5 top-3" />
            </div>
          </div>
        </div>
      </div>

      {/* CORE MISTAKE SYSTEM DISPLAY GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="mistakes-review-grid-display">
        {filteredMistakes.map((m) => {
          const isHigh = m.severity === 'high';
          const isMed = m.severity === 'medium';
          const refEx = m.exerciseId ? exercises.find(ex => ex.id === m.exerciseId) : null;

          return (
            <div 
              key={m.id}
              className={`bg-zinc-900 border rounded-2xl p-5.5 flex flex-col justify-between transition ${m.fixed ? 'border-emerald-500/20 opacity-70 bg-emerald-950/5' : isHigh ? 'border-rose-500/20' : 'border-zinc-800'}`}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[9.5px] font-mono font-bold text-zinc-500 tracking-wider uppercase block">
                      Week {m.weekId?.replace('week_', '')} · {m.topic}
                    </span>
                    <h4 className="font-bold text-sm text-zinc-150 mt-0.5">{m.title}</h4>
                  </div>

                  <div className="flex gap-1.5 shrink-0">
                    <span className={`px-1.5 py-0.5 text-[9px] font-mono font-extrabold rounded-md border uppercase ${
                      m.fixed 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-505/20' 
                        : isHigh 
                        ? 'bg-rose-500/15 text-rose-450 border-rose-500/20' 
                        : isMed 
                        ? 'bg-amber-500/10 text-amber-500 border-amber-500/10' 
                        : 'bg-zinc-805 text-zinc-400 border-zinc-805'
                    }`}>
                      {m.fixed ? "Fixed" : m.severity.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="text-xs space-y-2 bg-zinc-955 p-3 rounded-xl border border-zinc-850">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase block">Chi tiết sai lệnh (Mistake prompt):</span>
                  <p className="text-zinc-300 font-sans leading-relaxed whitespace-pre-wrap">{m.mistakeText}</p>
                </div>

                {/* Additional notes edit area */}
                <div className="space-y-1.5 text-xs bg-zinc-950/40 p-3 rounded-xl border border-dashed border-zinc-800">
                  <div className="flex justify-between items-center">
                    <span className="text-[9.5px] font-mono text-zinc-450 uppercase block">Ghi chú khắc phục của bạn:</span>
                    {editingNoteId !== m.id && (
                      <button
                        onClick={() => {
                          setEditingNoteId(m.id);
                          setTempNoteText(m.note || '');
                        }}
                        className="text-zinc-500 hover:text-zinc-300 transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {editingNoteId === m.id ? (
                    <div className="space-y-2 pt-1">
                      <textarea
                        value={tempNoteText}
                        onChange={(e) => setTempNoteText(e.target.value)}
                        placeholder="Thêm phân tích cách né bẫy lỗi này..."
                        className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded p-1.5 min-h-[60px]"
                      />
                      <div className="flex gap-1.5 justify-end">
                        <button
                          onClick={() => handleSaveNoteAction(m.id)}
                          className="px-2.5 py-0.5 bg-indigo-600 text-zinc-150 font-bold rounded text-[10px]"
                        >
                          Lưu
                        </button>
                        <button
                          onClick={() => setEditingNoteId(null)}
                          className="px-2 py-0.5 bg-zinc-950 border border-zinc-800 text-zinc-400 rounded text-[10px]"
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-zinc-400 italic font-sans text-xs">
                      {m.note || 'Chưa thêm phân tích chống bẫy lỗi sai.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Action operations */}
              <div className="flex gap-2.5 border-t border-zinc-850 pt-3.5 mt-4 text-xs">
                {!m.fixed && (
                  <button
                    onClick={() => handleFixMistake(m.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-500/10 hover:bg-emerald-600 border border-emerald-500/20 text-emerald-450 hover:text-zinc-100 font-bold rounded-xl cursor-pointer transition select-none"
                  >
                    <Check className="w-4 h-4" />
                    Khắc phục (Fixed)
                  </button>
                )}

                {refEx ? (
                  <button
                    onClick={() => onNavigate('code_trainer', refEx.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-indigo-600 hover:bg-indigo-505 text-zinc-100 font-bold rounded-xl cursor-pointer transition shadow-sm select-none"
                  >
                    <Play className="w-4 h-4 text-emerald-300 fill-emerald-300" />
                    Luyện lại (Lab)
                  </button>
                ) : (
                  <div className="flex-1 text-center py-2 text-[11px] text-zinc-500 italic bg-zinc-950 rounded-xl select-none">
                    Lý thuyết chung (Không có lab)
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filteredMistakes.length === 0 && (
          <div className="md:col-span-2 py-12 text-center text-xs space-y-2 bg-zinc-900/40 border border-zinc-805 rounded-2xl">
            <FolderOpen className="w-8 h-8 text-zinc-600 mx-auto" />
            <p className="text-zinc-500 italic font-medium">Không tìm thấy hồ sơ lỗi sai nào ứng với bộ lọc của bạn.</p>
          </div>
        )}
      </div>

      {/* ADDITIONAL SEGMENT: EXCESSIVE Review / Confidence Debt Exercises */}
      <div className="pt-6 border-t border-zinc-850">
        <h3 className="text-base font-bold text-zinc-150 font-display flex items-center gap-2 mb-1">
          <BadgeAlert className="w-5 h-5 text-amber-500" />
          Bài Tập Đang Hổng Kiến Thức Hoặc Chưa Ôn Kĩ ({weakExercises.length})
        </h3>
        <p className="text-xs text-zinc-400 mb-4">Các bài tập trong kho Week 1-15 có độ tự tin (Confidence score) dưới 60%, đang cần rà soát lại gấp.</p>

        {weakExercises.length === 0 ? (
          <div className="p-8 text-center bg-zinc-900/20 border border-zinc-800 rounded-2xl text-xs text-zinc-500 leading-relaxed font-medium">
            🥇 Tuyệt đối hoàn hảo! Hệ thống ghi nhận tất cả bài tập chuẩn Week 1-15 đều có chỉ số tự tin cao &gt;= 60%.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {weakExercises.slice(0, 6).map((ex) => (
              <div key={ex.id} className="bg-zinc-900 border border-zinc-805 rounded-xl p-4.5 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase font-semibold">Week {ex.weekId?.replace('week_', '')}</span>
                    <span className="text-[10px] bg-rose-500/10 text-rose-455 p-0.5 px-2 rounded-full font-bold">Chỉ số: {ex.confidenceScore || 0}%</span>
                  </div>
                  <h4 className="font-bold text-xs text-zinc-200 mt-1">{ex.title}</h4>
                  <p className="text-[10.5px] text-zinc-500 line-clamp-2 mt-1.5 leading-relaxed">{ex.statement}</p>
                </div>

                <div className="flex gap-2 pt-3 border-t border-zinc-909 mt-3 text-xs">
                  <button
                    onClick={() => {
                      updateExercise(ex.id, { needReview: false, confidenceScore: 80, status: 'mastered' });
                      showToast(`Đã gỡ cờ bài tập "${ex.title}". Độ tự tin nâng lên 80%.`, 'success');
                    }}
                    className="flex-1 py-1.5 bg-zinc-950 hover:bg-zinc-800 text-zinc-400 border border-zinc-800 rounded font-semibold text-[10px] transition"
                  >
                    Gỡ cờ (Fixed)
                  </button>
                  <button
                    onClick={() => onNavigate('code_trainer', ex.id)}
                    className="flex-1 py-1.5 bg-indigo-600 text-zinc-100 rounded font-bold text-[10px] transition text-center"
                  >
                    Mở Lab Ôn
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
