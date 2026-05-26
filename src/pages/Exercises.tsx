import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Exercise, Difficulty, ExerciseStatus, Complexity } from '../types';
import { Plus, Search, Layers, Play, CheckCircle, Award, AlertCircle, Edit3, Trash2, X, CheckSquare, Settings } from 'lucide-react';
import ConfirmationModal from '../components/ConfirmationModal';

interface ExercisesProps {
  onNavigate: (page: string, targetId?: string) => void;
  initialExerciseId?: string | null;
}

export default function Exercises({ onNavigate, initialExerciseId = null }: ExercisesProps) {
  const { topics, exercises, addExercise, updateExercise, deleteExercise, showToast } = useStore();

  const [search, setSearch] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedDiff, setSelectedDiff] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [reviewFilter, setReviewFilter] = useState(false);

  const [activeExId, setActiveExId] = useState<string | null>(initialExerciseId || exercises[0]?.id || null);
  const [activeTab, setActiveTab] = useState<'statement' | 'idea' | 'code' | 'complexity'>('statement');

  // Custom delete state
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [exerciseToDelete, setExerciseToDelete] = useState<string | null>(null);

  // Form states for Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editExId, setEditExId] = useState<string | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formTopicId, setFormTopicId] = useState(topics[0]?.id || '');
  const [formDiff, setFormDiff] = useState<Difficulty>('Dễ');
  const [formStatus, setFormStatus] = useState<ExerciseStatus>('Chưa làm');
  const [formStatement, setFormStatement] = useState('');
  const [formInputFormat, setFormInputFormat] = useState('');
  const [formOutputFormat, setFormOutputFormat] = useState('');
  const [formSampleInput, setFormSampleInput] = useState('');
  const [formSampleOutput, setFormSampleOutput] = useState('');
  const [formIdea, setFormIdea] = useState('');
  const [formPseudocode, setFormPseudocode] = useState('');
  const [formCppCode, setFormCppCode] = useState('');
  const [formTime, setFormTime] = useState('');
  const [formSpace, setFormSpace] = useState('');
  const [formMistakes, setFormMistakes] = useState('');

  // Filtering
  const filteredExercises = exercises.filter((ex) => {
    const matchesSearch = ex.title.toLowerCase().includes(search.toLowerCase()) || 
                          ex.statement.toLowerCase().includes(search.toLowerCase());
    const matchesTopic = selectedTopic === 'All' || ex.topicId === selectedTopic;
    const matchesDiff = selectedDiff === 'All' || ex.difficulty === selectedDiff;
    const matchesStatus = selectedStatus === 'All' || ex.status === selectedStatus;
    const matchesReview = !reviewFilter || ex.needReview;

    return matchesSearch && matchesTopic && matchesDiff && matchesStatus && matchesReview;
  });

  const activeEx = exercises.find((e) => e.id === activeExId) || filteredExercises[0] || null;

  // Open modal
  const openAddModal = () => {
    setIsEditing(false);
    setEditExId(null);
    setFormTitle('');
    setFormTopicId(topics[0]?.id || '');
    setFormDiff('Dễ');
    setFormStatus('Chưa làm');
    setFormStatement('');
    setFormInputFormat('');
    setFormOutputFormat('');
    setFormSampleInput('');
    setFormSampleOutput('');
    setFormIdea('');
    setFormPseudocode('');
    setFormCppCode('');
    setFormTime('O(N)');
    setFormSpace('O(1)');
    setFormMistakes('');
    setIsModalOpen(true);
  };

  const openEditModal = (ex: Exercise) => {
    setIsEditing(true);
    setEditExId(ex.id);
    setFormTitle(ex.title);
    setFormTopicId(ex.topicId);
    setFormDiff(ex.difficulty);
    setFormStatus(ex.status);
    setFormStatement(ex.statement);
    setFormInputFormat(ex.inputFormat);
    setFormOutputFormat(ex.outputFormat);
    setFormSampleInput(ex.sampleInput);
    setFormSampleOutput(ex.sampleOutput);
    setFormIdea(ex.idea);
    setFormPseudocode(ex.pseudocode);
    setFormCppCode(ex.cppCode);
    setFormTime(ex.complexity.time);
    setFormSpace(ex.complexity.space);
    setFormMistakes(ex.commonMistakes.join(', '));
    setIsModalOpen(true);
  };

  const handleSaveExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formStatement.trim()) return;

    const mistakesArray = formMistakes
      ? formMistakes.split(',').map((item) => item.trim()).filter(Boolean)
      : [];

    const complexityObj: Complexity = {
      time: formTime || 'N/A',
      space: formSpace || 'N/A',
    };

    if (isEditing && editExId) {
      updateExercise(editExId, {
        title: formTitle,
        topicId: formTopicId,
        difficulty: formDiff,
        status: formStatus,
        statement: formStatement,
        inputFormat: formInputFormat,
        outputFormat: formOutputFormat,
        sampleInput: formSampleInput,
        sampleOutput: formSampleOutput,
        idea: formIdea,
        pseudocode: formPseudocode,
        cppCode: formCppCode,
        complexity: complexityObj,
        commonMistakes: mistakesArray,
      });
    } else {
      addExercise({
        title: formTitle,
        topicId: formTopicId,
        difficulty: formDiff,
        status: formStatus,
        statement: formStatement,
        inputFormat: formInputFormat,
        outputFormat: formOutputFormat,
        sampleInput: formSampleInput,
        sampleOutput: formSampleOutput,
        idea: formIdea,
        pseudocode: formPseudocode,
        cppCode: formCppCode,
        complexity: complexityObj,
        commonMistakes: mistakesArray,
        needReview: false,
      });
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setExerciseToDelete(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (exerciseToDelete) {
      deleteExercise(exerciseToDelete);
      if (activeExId === exerciseToDelete) {
        setActiveExId(exercises.find((e) => e.id !== exerciseToDelete)?.id || null);
      }
      setExerciseToDelete(null);
      showToast('Đã xóa bỏ bài tập thành công!', 'success');
    }
    setIsConfirmOpen(false);
  };

  return (
    <div className="space-y-6" id="exercises-page-root">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-display font-bold text-zinc-100">Bài tập môn học</h1>
          <p className="text-xs text-zinc-400 mt-1">Quản lý câu hỏi thực hành giải mã code mẫu, phân tích các giải pháp tối ưu hóa.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-600 text-zinc-100 font-medium text-xs rounded-lg transition self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Thêm bài tập mới
        </button>
      </div>

      {/* Grid structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column Filters and list (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Tìm bài tập..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 rounded-lg pl-9 pr-3 py-2 outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">Chủ đề cha</label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-lg p-2 outline-none focus:border-indigo-500"
              >
                <option value="All">Tất cả chủ đề</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">Độ khó</label>
                <select
                  value={selectedDiff}
                  onChange={(e) => setSelectedDiff(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-lg p-2 outline-none focus:border-indigo-500"
                >
                  <option value="All">Tất cả</option>
                  <option value="Dễ">Dễ</option>
                  <option value="Trung bình">Trung bình</option>
                  <option value="Khó">Khó</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">Trạng thái</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-lg p-2 outline-none focus:border-indigo-500"
                >
                  <option value="All">Tất cả</option>
                  <option value="Chưa làm">Chưa làm</option>
                  <option value="Đang làm">Đang làm</option>
                  <option value="Đã xong">Đã xong</option>
                </select>
              </div>
            </div>

            {/* Review mode checkbox */}
            <label className="flex items-center gap-2 pt-1 text-xs text-zinc-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={reviewFilter}
                onChange={(e) => setReviewFilter(e.target.checked)}
                className="rounded text-indigo-650 focus:ring-indigo-650 bg-zinc-950 border-zinc-850"
              />
              <span>Chỉ hiển thị bài cần ôn thi 📌</span>
            </label>
          </div>

          {/* Exercises directory */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 space-y-1.5 max-h-[500px] overflow-y-auto" id="exercises-list-container">
            <h3 className="text-xs font-semibold text-zinc-400 px-2 pb-1 bg-zinc-900 sticky top-0 uppercase tracking-widest">
              Bài tập: {filteredExercises.length} câu hỏi
            </h3>
            {filteredExercises.length === 0 ? (
              <p className="text-xs text-zinc-500 italic text-center py-8">Không tìm thấy bài tập nào.</p>
            ) : (
              filteredExercises.map((ex) => {
                const isActive = activeEx && activeEx.id === ex.id;
                const parentTopic = topics.find((t) => t.id === ex.topicId);
                return (
                  <div
                    key={ex.id}
                    onClick={() => setActiveExId(ex.id)}
                    className={`p-3 rounded-lg border transition cursor-pointer text-left flex items-start justify-between gap-2 group ${
                      isActive
                        ? 'bg-indigo-650/15 border-indigo-500 text-zinc-100'
                        : 'bg-zinc-950 border-zinc-800/60 hover:border-zinc-700 text-zinc-300'
                    }`}
                  >
                    <div className="space-y-1 overflow-hidden">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs truncate max-w-[150px]">{ex.title}</span>
                        {ex.needReview && (
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" title="Cần ôn tập" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                          ex.difficulty === 'Dễ' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          ex.difficulty === 'Trung bình' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {ex.difficulty}
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded ${
                          ex.status === 'Chưa làm' ? 'bg-zinc-800 text-zinc-400' :
                          ex.status === 'Đang làm' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                          'bg-emerald-500/15 text-emerald-400 font-medium'
                        }`}>
                          {ex.status}
                        </span>
                        {parentTopic && (
                          <span className="text-[9px] text-zinc-500 truncate max-w-[100px]" title={parentTopic.name}>{parentTopic.name}</span>
                        )}
                      </div>
                    </div>

                    {/* Action controls */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(ex);
                        }}
                        className="p-1 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded transition"
                        title="Sửa bài tập"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(ex.id);
                        }}
                        className="p-1 text-zinc-400 hover:text-rose-400 hover:bg-rose-900/20 rounded transition"
                        title="Xoá"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right column view problem parameters */}
        <div className="lg:col-span-8">
          {activeEx ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 md:p-6 space-y-6" id="exercise-detail-card">
              {/* Top description */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      activeEx.difficulty === 'Dễ' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      activeEx.difficulty === 'Trung bình' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                      'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {activeEx.difficulty}
                    </span>
                    <span className="text-[10px] text-zinc-500">Mã: #{activeEx.id}</span>
                  </div>
                  <h2 className="text-xl font-display font-bold text-zinc-100">{activeEx.title}</h2>
                </div>

                {/* Right controls */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Status buttons dropdown or simple toggle */}
                  <select
                    value={activeEx.status}
                    onChange={(e) => {
                      updateExercise(activeEx.id, { status: e.target.value as ExerciseStatus });
                    }}
                    className="bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-lg p-1.5 outline-none focus:border-indigo-500 font-medium"
                  >
                    <option value="Chưa làm">⚪ Chưa làm</option>
                    <option value="Đang làm">🟡 Đang làm</option>
                    <option value="Đã xong">🟢 Đã xong</option>
                  </select>

                  <button
                    onClick={() => {
                      updateExercise(activeEx.id, { needReview: !activeEx.needReview });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                      activeEx.needReview
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    {activeEx.needReview ? 'Cần ôn thi 📌' : 'Dấu hiệu ôn thi'}
                  </button>

                  <button
                    onClick={() => onNavigate('code_trainer', activeEx.id)}
                    className="flex items-center gap-1.2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-505 text-zinc-100 font-semibold text-xs rounded-lg transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Code logic ngay
                  </button>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="flex border-b border-zinc-800">
                <button
                  onClick={() => setActiveTab('statement')}
                  className={`px-4 py-2 border-b-2 text-xs font-medium transition cursor-pointer ${
                    activeTab === 'statement'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Đề bài & Ví dụ
                </button>
                <button
                  onClick={() => setActiveTab('idea')}
                  className={`px-4 py-2 border-b-2 text-xs font-medium transition cursor-pointer ${
                    activeTab === 'idea'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Ý tưởng & Mã giả
                </button>
                <button
                  onClick={() => setActiveTab('code')}
                  className={`px-4 py-2 border-b-2 text-xs font-medium transition cursor-pointer ${
                    activeTab === 'code'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Mã nguồn C++ mẫu
                </button>
                <button
                  onClick={() => setActiveTab('complexity')}
                  className={`px-4 py-2 border-b-2 text-xs font-medium transition cursor-pointer ${
                    activeTab === 'complexity'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Hiệu năng & Sai sót
                </button>
              </div>

              {/* Tab Content Box */}
              <div className="min-h-[250px] text-sm text-zinc-300 leading-relaxed text-left" id="exercise-tab-content-box">
                {activeTab === 'statement' && (
                  <div className="space-y-4">
                    <div className="bg-zinc-950/60 border border-zinc-800 p-4 rounded-lg">
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wide mb-2">Đề bài</h4>
                      <p className="whitespace-pre-wrap leading-relaxed text-zinc-200">{activeEx.statement}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
                        <span className="text-xs text-zinc-500 block uppercase font-bold mb-1">Định dạng đầu vào (Input)</span>
                        <p className="text-xs text-zinc-350 whitespace-pre-wrap font-sans">{activeEx.inputFormat || 'N/A'}</p>
                      </div>
                      <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
                        <span className="text-xs text-zinc-500 block uppercase font-bold mb-1">Định dạng đầu ra (Output)</span>
                        <p className="text-xs text-zinc-350 whitespace-pre-wrap font-sans">{activeEx.outputFormat || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="bg-zinc-950/20 border border-zinc-850 p-4 rounded-lg space-y-3">
                      <span className="text-xs text-indigo-400 block uppercase font-bold">Bộ test mẫu</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className="text-[10px] text-zinc-500 block font-mono">Sample Input</span>
                          <pre className="p-3 bg-zinc-950 rounded border border-zinc-800/80 text-xs text-indigo-300 font-mono mt-1 overflow-x-auto whitespace-pre-wrap">{activeEx.sampleInput}</pre>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-500 block font-mono">Sample Output</span>
                          <pre className="p-3 bg-zinc-950 rounded border border-zinc-800/80 text-xs text-zinc-350 font-mono mt-1 overflow-x-auto whitespace-pre-wrap">{activeEx.sampleOutput}</pre>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'idea' && (
                  <div className="space-y-4">
                    <div className="bg-zinc-950/50 border border-zinc-850 p-4 rounded-lg">
                      <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1.5">Ý tưởng cốt lõi</h4>
                      <p className="text-xs text-zinc-200 leading-relaxed font-sans">{activeEx.idea || 'Chưa thiết lập ý tưởng'}</p>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Mã giả logic</h4>
                      <pre className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 text-xs text-indigo-300 font-mono overflow-x-auto whitespace-pre-wrap">
                        {activeEx.pseudocode || '// Chưa bổ sung mã giả cho bài tập'}
                      </pre>
                    </div>
                  </div>
                )}

                {activeTab === 'code' && (
                  <div>
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">C++ Solution Code (Mẫu chuẩn)</h4>
                    <pre className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 text-xs text-zinc-300 font-mono overflow-x-auto whitespace-pre-wrap">
                      {activeEx.cppCode || '// Chưa cập nhật lời giải'}
                    </pre>
                  </div>
                )}

                {activeTab === 'complexity' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-zinc-950/60 p-4 rounded-lg border border-zinc-800">
                      <div>
                        <span className="text-xs text-zinc-500 block uppercase font-semibold">Tường trình thời gian run</span>
                        <span className="text-xs font-mono text-zinc-100 font-semibold bg-zinc-900 border border-zinc-800 px-2 py-1 mt-1 inline-block rounded">{activeEx.complexity.time}</span>
                      </div>
                      <div>
                        <span className="text-xs text-zinc-500 block uppercase font-semibold">Không gian chiếm dụng</span>
                        <span className="text-xs font-mono text-zinc-100 font-semibold bg-zinc-900 border border-zinc-800 px-2 py-1 mt-1 inline-block rounded">{activeEx.complexity.space}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Ghi chú phòng ngừa lỗi sai</h4>
                      {activeEx.commonMistakes.length === 0 ? (
                        <p className="text-xs text-zinc-500 italic">Chưa lưu ghi chú phòng tránh lỗi sai nào cho bài tập này.</p>
                      ) : (
                        <div className="space-y-2">
                          {activeEx.commonMistakes.map((mis, i) => (
                            <div key={i} className="flex gap-2 bg-rose-500/5 border border-rose-500/10 p-3 rounded-md text-xs">
                              <span className="text-rose-400 shrink-0 select-none">⚠️ Lỗi {i + 1}:</span>
                              <span>{mis}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    {activeEx.userNotes && (
                      <div className="p-4 bg-indigo-500/5 border border-indigo-500/15 rounded-lg space-y-1">
                        <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider block">Ghi chú sai lầm cá nhân từ Code Logic Trainer:</span>
                        <p className="text-xs text-zinc-300">{activeEx.userNotes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-zinc-500">
              <Layers className="w-12 h-12 mx-auto mb-3" />
              <p className="text-sm italic">Hãy chọn hoặc thêm bài tập ở thanh trái để xem đề bài chi tiết.</p>
            </div>
          )}
        </div>
      </div>

      {/* CRUD Exercise Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm" id="crud-exercise-modal">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-2xl w-full p-6 text-left space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-md font-bold text-zinc-100">
                {isEditing ? 'Sửa thông tin bài tập' : 'Thêm bài tập tự luyện mới'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExercise} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium font-sans">Tiêu đề bài tập *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Đếm số vùng liên thông..."
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 p-2.5 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium font-sans">Chủ đề áp dụng *</label>
                  <select
                    value={formTopicId}
                    onChange={(e) => setFormTopicId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-300 p-2.5 outline-none focus:border-indigo-500"
                  >
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium text-sans">Độ khó *</label>
                  <select
                    value={formDiff}
                    onChange={(e) => setFormDiff(e.target.value as Difficulty)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-300 p-2.5 outline-none"
                  >
                    <option value="Dễ">Dễ</option>
                    <option value="Trung bình">Trung bình</option>
                    <option value="Khó">Khó</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium text-sans">Trạng thái tự học *</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as ExerciseStatus)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-300 p-2.5 outline-none animate"
                  >
                    <option value="Chưa làm">Chưa làm</option>
                    <option value="Đang làm">Đang làm</option>
                    <option value="Đã xong">Đã xong</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-medium">Đồ văn đề bài chi tiết (Statement) *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Ghi nhận đề bài, mô tả cách hoạt động logic cần xử lý..."
                  value={formStatement}
                  onChange={(e) => setFormStatement(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 p-2.5 outline-none focus:border-indigo-500 font-sans"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Định dạng input</label>
                  <input
                    type="text"
                    value={formInputFormat}
                    onChange={(e) => setFormInputFormat(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 p-2.5"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Định dạng output</label>
                  <input
                    type="text"
                    value={formOutputFormat}
                    onChange={(e) => setFormOutputFormat(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Sample Input</label>
                  <textarea
                    rows={2}
                    value={formSampleInput}
                    onChange={(e) => setFormSampleInput(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-xs font-mono p-2.5"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Sample Output</label>
                  <textarea
                    rows={2}
                    value={formSampleOutput}
                    onChange={(e) => setFormSampleOutput(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-xs font-mono p-2.5"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-medium">Phân tích ý tưởng giải</label>
                <textarea
                  rows={2}
                  value={formIdea}
                  onChange={(e) => setFormIdea(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm p-2.5"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Mã giả thuật toán</label>
                  <textarea
                    rows={3}
                    value={formPseudocode}
                    onChange={(e) => setFormPseudocode(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-xs font-mono p-2.5"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Mã C++ mẫu</label>
                  <textarea
                    rows={3}
                    value={formCppCode}
                    onChange={(e) => setFormCppCode(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-xs font-mono p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Độ phức tạp thời gian</label>
                  <input
                    type="text"
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Độ phức tạp không gian</label>
                  <input
                    type="text"
                    value={formSpace}
                    onChange={(e) => setFormSpace(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Lỗi thường gặp (cách nhau bằng phẩy)</label>
                  <input
                    type="text"
                    value={formMistakes}
                    onChange={(e) => setFormMistakes(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-zinc-800 text-zinc-300 text-xs font-semibold rounded-lg"
                >
                  Huỷ bỏ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-600 text-zinc-100 text-xs font-semibold rounded-lg"
                >
                  {isEditing ? 'Lưu cập nhật' : 'Tạo bài tập'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stateful confirmation modal for delete operation */}
      <ConfirmationModal
        isOpen={isConfirmOpen}
        title="Xóa bài thực hành?"
        message="Bạn có chắc chắn muốn xoá bài tập thực hành này không? Tất cả dữ liệu lưu trữ liên quan sẽ bị loại bỏ vĩnh viễn khỏi kho học thuật."
        confirmLabel="Xác nhận xóa"
        cancelLabel="Hủy bỏ"
        type="danger"
        onConfirm={confirmDelete}
        onCancel={() => {
          setIsConfirmOpen(false);
          setExerciseToDelete(null);
        }}
      />
    </div>
  );
}
