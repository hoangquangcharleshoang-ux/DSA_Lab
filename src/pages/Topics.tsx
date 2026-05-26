import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Topic, Complexity } from '../types';
import { Plus, Search, Layers, Brain, CheckSquare, Edit3, Trash2, X, Star, AlertCircle, Sparkles, BookOpen } from 'lucide-react';
import ConfirmationModal from '../components/ConfirmationModal';

interface TopicsProps {
  initialTopicId?: string | null;
}

export default function Topics({ initialTopicId = null }: TopicsProps) {
  const { topics, addTopic, updateTopic, deleteTopic, addStudySession, showToast } = useStore();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [reviewFilter, setReviewFilter] = useState('All'); // All, NeedReview, ConfidenceLow
  const [activeTopicId, setActiveTopicId] = useState<string | null>(initialTopicId || topics[0]?.id || null);
  const [activeTab, setActiveTab] = useState<'theory' | 'code' | 'complexity' | 'mistakes'>('theory');

  // Form State for CRUD Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTopicId, setEditTopicId] = useState<string | null>(null);
  
  // Custom delete states
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [topicToDelete, setTopicToDelete] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Cấu trúc dữ liệu');
  const [formTheory, setFormTheory] = useState('');
  const [formPseudocode, setFormPseudocode] = useState('');
  const [formCppCode, setFormCppCode] = useState('');
  const [formTimeComplex, setFormTimeComplex] = useState('');
  const [formSpaceComplex, setFormSpaceComplex] = useState('');
  const [formMistakes, setFormMistakes] = useState('');

  // Active Session Timing
  const [studyStartTime, setStudyStartTime] = useState<number | null>(null);
  const [sessionActive, setSessionActive] = useState(false);

  // Categories list
  const categories = ['All', ...Array.from(new Set(topics.map((t) => t.category)))];

  // Filtering topics
  const filteredTopics = topics.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) || 
                          t.theory.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
    const matchesReview = 
      reviewFilter === 'All' ? true :
      reviewFilter === 'NeedReview' ? t.needReview :
      reviewFilter === 'ConfidenceLow' ? t.confidence < 3 : true;

    return matchesSearch && matchesCategory && matchesReview;
  });

  const activeTopic = topics.find((t) => t.id === activeTopicId) || filteredTopics[0] || null;

  // Open Add Form
  const openAddModal = () => {
    setIsEditing(false);
    setEditTopicId(null);
    setFormName('');
    setFormCategory('Cấu trúc dữ liệu');
    setFormTheory('');
    setFormPseudocode('');
    setFormCppCode('');
    setFormTimeComplex('O(1)');
    setFormSpaceComplex('O(1)');
    setFormMistakes('');
    setIsModalOpen(true);
  };

  // Open Edit Form
  const openEditModal = (t: Topic) => {
    setIsEditing(true);
    setEditTopicId(t.id);
    setFormName(t.name);
    setFormCategory(t.category);
    setFormTheory(t.theory);
    setFormPseudocode(t.pseudocode);
    setFormCppCode(t.cppCode);
    setFormTimeComplex(t.complexity.time);
    setFormSpaceComplex(t.complexity.space);
    setFormMistakes(t.commonMistakes.join(', '));
    setIsModalOpen(true);
  };

  // Save Modal Form
  const handleSaveTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formTheory.trim()) return;

    const mistakesArray = formMistakes
      ? formMistakes.split(',').map((item) => item.trim()).filter(Boolean)
      : [];

    const complexityObj: Complexity = {
      time: formTimeComplex || 'N/A',
      space: formSpaceComplex || 'N/A',
    };

    if (isEditing && editTopicId) {
      updateTopic(editTopicId, {
        name: formName,
        category: formCategory,
        theory: formTheory,
        pseudocode: formPseudocode,
        cppCode: formCppCode,
        complexity: complexityObj,
        commonMistakes: mistakesArray,
      });
    } else {
      addTopic({
        name: formName,
        category: formCategory,
        theory: formTheory,
        pseudocode: formPseudocode,
        cppCode: formCppCode,
        complexity: complexityObj,
        commonMistakes: mistakesArray,
        confidence: 3,
        needReview: false,
      });
    }

    setIsModalOpen(false);
  };

  // Delete Confirm
  const handleDelete = (id: string) => {
    setTopicToDelete(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (topicToDelete) {
      deleteTopic(topicToDelete);
      if (activeTopicId === topicToDelete) {
        setActiveTopicId(topics.find((t) => t.id !== topicToDelete)?.id || null);
      }
      setTopicToDelete(null);
      showToast('Đã xóa bỏ chủ đề thành công!', 'success');
    }
    setIsConfirmOpen(false);
  };

  // Session Logging
  const toggleStudySession = () => {
    if (!sessionActive) {
      setStudyStartTime(Date.now());
      setSessionActive(true);
    } else {
      if (studyStartTime) {
        const elapsedMinutes = Math.max(1, Math.round((Date.now() - studyStartTime) / 60000));
        addStudySession(elapsedMinutes, 'theory', activeTopic ? [activeTopic.id] : []);
        showToast(`Đã ghi nhận học lý thuyết trong ${elapsedMinutes} phút!`, 'success');
      }
      setSessionActive(false);
      setStudyStartTime(null);
    }
  };

  return (
    <div className="space-y-6" id="topics-page-root">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-display font-bold text-zinc-100">Chủ đề học tập</h1>
          <p className="text-xs text-zinc-400 mt-1">Nơi lưu giữ, chỉnh sửa kho tàng lý thuyết, mã nguồn chuẩn và ghi chú sai sót môn DSA.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-505 text-zinc-100 font-medium text-xs rounded-lg transition self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Thêm chủ đề mới
        </button>
      </div>

      {/* Grid Filter Bar and Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Directory of Topics (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Search and category filters */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Tìm chủ đề học..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 rounded-lg pl-9 pr-3 py-2 outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">Phân loại danh mục</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-lg p-2 outline-none focus:border-indigo-500"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'Tất cả danh mục' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">Lọc trạng thái ôn tập</label>
              <div className="grid grid-cols-3 gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
                <button
                  onClick={() => setReviewFilter('All')}
                  className={`text-[10px] py-1 rounded transition text-center ${reviewFilter === 'All' ? 'bg-zinc-800 text-zinc-100 font-medium' : 'text-zinc-400'}`}
                >
                  Tất cả
                </button>
                <button
                  onClick={() => setReviewFilter('NeedReview')}
                  className={`text-[10px] py-1 rounded transition text-center ${reviewFilter === 'NeedReview' ? 'bg-zinc-800 text-zinc-100 font-medium' : 'text-zinc-400'}`}
                >
                  Cần ôn
                </button>
                <button
                  onClick={() => setReviewFilter('ConfidenceLow')}
                  className={`text-[10px] py-1 rounded transition text-center ${reviewFilter === 'ConfidenceLow' ? 'bg-zinc-800 text-zinc-100 font-medium' : 'text-zinc-400'}`}
                >
                  Tự tin yếu
                </button>
              </div>
            </div>
          </div>

          {/* Topics List container */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 space-y-1.5 max-h-[500px] overflow-y-auto" id="topics-list-container">
            <h3 className="text-xs font-semibold text-zinc-400 px-2 pb-1 bg-zinc-900 sticky top-0 uppercase tracking-widest">
              Danh sách: {filteredTopics.length} chủ đề
            </h3>
            {filteredTopics.length === 0 ? (
              <p className="text-xs text-zinc-500 italic text-center py-8">Không tìm thấy chủ đề phù hợp.</p>
            ) : (
              filteredTopics.map((topic) => {
                const isActive = activeTopic && activeTopic.id === topic.id;
                return (
                  <div
                    key={topic.id}
                    onClick={() => {
                      setActiveTopicId(topic.id);
                      // Clear timing if switching
                      if (sessionActive && studyStartTime) {
                        const elapsed = Math.max(1, Math.round((Date.now() - studyStartTime) / 60000));
                        addStudySession(elapsed, 'theory', [activeTopic?.id || '']);
                      }
                      setSessionActive(false);
                      setStudyStartTime(null);
                    }}
                    className={`p-3 rounded-lg border transition cursor-pointer text-left flex items-start justify-between gap-2 group ${
                      isActive
                        ? 'bg-indigo-650/15 border-indigo-500 text-zinc-100'
                        : 'bg-zinc-950 border-zinc-800/60 hover:border-zinc-700 text-zinc-300'
                    }`}
                  >
                    <div className="space-y-1 overflow-hidden">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs truncate max-w-[150px]">{topic.name}</span>
                        {topic.needReview && (
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" title="Cần ôn tập" />
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-500 truncate">{topic.category}</span>
                        <div className="flex items-center text-amber-500 text-[9px] gap-0.5" title={`Tự tin: ${topic.confidence}/5`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-2.5 h-2.5 ${i < topic.confidence ? 'fill-current' : 'text-zinc-700'}`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    {/* Actions bar on Hover */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(topic);
                        }}
                        className="p-1 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded transition"
                        title="Sửa chủ đề"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(topic.id);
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

        {/* Right Side: Detailed View (8 cols) */}
        <div className="lg:col-span-8">
          {activeTopic ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 md:p-6 space-y-6" id="topic-detail-card">
              {/* Header inside details */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-400 rounded-md font-medium">
                      {activeTopic.category}
                    </span>
                    <span className="text-[10px] text-zinc-500">Mã: #{activeTopic.id}</span>
                  </div>
                  <h2 className="text-xl font-display font-bold text-zinc-100">{activeTopic.name}</h2>
                </div>

                {/* Header Actions: Confidence, NeedReview, Session Study */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Timing button */}
                  <button
                    onClick={toggleStudySession}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition cursor-pointer ${
                      sessionActive 
                        ? 'bg-rose-600 hover:bg-rose-500 text-zinc-100 animate-pulse' 
                        : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {sessionActive ? 'Dừng & Lưu giờ học' : 'Học lý thuyết này'}
                  </button>

                  <button
                    onClick={() => {
                      updateTopic(activeTopic.id, { needReview: !activeTopic.needReview });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                      activeTopic.needReview
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    {activeTopic.needReview ? 'Cần ôn thi 📌' : 'Dấu hiệu ôn thi'}
                  </button>
                </div>
              </div>

              {/* Confidence Stars Adjuster */}
              <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-400">
                <div className="flex items-center gap-1">
                  <Brain className="w-4 h-4 text-amber-500" />
                  <span>Xác nhận mức độ hiểu bài của chính bạn:</span>
                </div>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        updateTopic(activeTopic.id, { confidence: i + 1 });
                      }}
                      className="p-1 hover:scale-125 transition text-amber-500 shrink-0"
                    >
                      <Star
                        className={`w-5 h-5 ${i < activeTopic.confidence ? 'fill-current' : 'text-zinc-800'}`}
                      />
                    </button>
                  ))}
                  <span className="ml-1 text-[11px] text-zinc-400 font-semibold uppercase">({activeTopic.confidence}/5)</span>
                </div>
              </div>

              {/* Tabs list inside detailed view */}
              <div className="flex border-b border-zinc-800">
                <button
                  onClick={() => setActiveTab('theory')}
                  className={`px-4 py-2 border-b-2 text-xs font-medium transition cursor-pointer ${
                    activeTab === 'theory'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Lý Thuyết & Tổng Quan
                </button>
                <button
                  onClick={() => setActiveTab('code')}
                  className={`px-4 py-2 border-b-2 text-xs font-medium transition cursor-pointer ${
                    activeTab === 'code'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Mã Chuẩn (Pseudocode / C++)
                </button>
                <button
                  onClick={() => setActiveTab('complexity')}
                  className={`px-4 py-2 border-b-2 text-xs font-medium transition cursor-pointer ${
                    activeTab === 'complexity'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Độ phức tạp và Hiệu suất
                </button>
                <button
                  onClick={() => setActiveTab('mistakes')}
                  className={`px-4 py-2 border-b-2 text-xs font-medium transition cursor-pointer ${
                    activeTab === 'mistakes'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Sai sót dễ mắc ({activeTopic.commonMistakes.length})
                </button>
              </div>

              {/* Tab Contents */}
              <div className="min-h-[250px] text-sm text-zinc-300 leading-relaxed text-left" id="topic-tab-content-box">
                {activeTab === 'theory' && (
                  <div className="space-y-4">
                    <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-5">
                      <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-2">Thuyết lý cơ bản</h3>
                      <p className="whitespace-pre-wrap">{activeTopic.theory}</p>
                    </div>

                    <div className="border border-zinc-800 rounded-lg p-4 flex gap-3 text-xs bg-zinc-950/30">
                      <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg shrink-0 self-start">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-semibold text-zinc-200">Tips lưu ý thi cử:</h4>
                        <p className="text-zinc-400">Các câu hỏi trắc nghiệm hoặc vấn đáp thường khai thác sâu các tính chất đặc trưng chèn ép phần tử của cấu trúc này so với các cấu trúc lân cận.</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'code' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-2">Mã giả thuật toán (Pseudocode)</h3>
                      <pre className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 text-xs text-indigo-300 font-mono overflow-x-auto whitespace-pre-wrap">
                        {activeTopic.pseudocode || '// Chưa thiết lập mã giả cho chủ đề này'}
                      </pre>
                    </div>

                    <div>
                      <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-2">Mã nguồn C++ chuẩn mực</h3>
                      <pre className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 text-xs text-zinc-300 font-mono overflow-x-auto whitespace-pre-wrap">
                        {activeTopic.cppCode || '// Chưa thiết lập mã C++ cho chủ đề này'}
                      </pre>
                    </div>
                  </div>
                )}

                {activeTab === 'complexity' && (
                  <div className="space-y-4">
                    <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-5 divide-y divide-zinc-800">
                      <div className="pb-4">
                        <span className="text-xs text-zinc-500 block uppercase font-semibold">Độ phức tạp thời gian (Time Complexity)</span>
                        <span className="text-sm font-semibold text-zinc-200 mt-1 block font-mono bg-zinc-900/40 p-2 rounded border border-zinc-800/60 inline-block">{activeTopic.complexity.time}</span>
                      </div>
                      <div className="pt-4">
                        <span className="text-xs text-zinc-500 block uppercase font-semibold">Độ phức tạp không gian (Space Complexity)</span>
                        <span className="text-sm font-semibold text-zinc-200 mt-1 block font-mono bg-zinc-900/40 p-2 rounded border border-zinc-800/60 inline-block">{activeTopic.complexity.space}</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'mistakes' && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1">Các lỗi của sinh viên khi đi thi và code đồ án</h3>
                    {activeTopic.commonMistakes.length === 0 ? (
                      <p className="text-xs text-zinc-500 italic">Chưa lưu nhận định lỗi sai nào. Click "Sửa" ở thanh trái để bổ sung ghi chú phòng hộ.</p>
                    ) : (
                      <ul className="space-y-2">
                        {activeTopic.commonMistakes.map((mistake, index) => (
                          <li key={index} className="flex items-start gap-2 bg-rose-500/5 border border-rose-500/10 p-3 rounded-lg text-xs">
                            <span className="text-rose-400 font-semibold shrink-0">Lỗi #{index + 1}:</span>
                            <span className="text-zinc-350">{mistake}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-zinc-500">
              <Layers className="w-12 h-12 mx-auto mb-3" />
              <p className="text-sm italic">Hãy chọn hoặc thêm một chủ đề ở cột bên trái để học tập thông tin.</p>
            </div>
          )}
        </div>
      </div>

      {/* CRUD Overlay Modal Form (Single custom portal fallback) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm" id="crud-topic-modal">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-2xl w-full p-6 text-left space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-md font-bold text-zinc-100">
                {isEditing ? 'Sửa thông tin chủ đề' : 'Thêm chủ đề DSA mới'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTopic} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Tên chủ đề *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Graph DFS, Dijkstra..."
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 p-2.5 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Danh mục phân loại *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Cấu trúc dữ liệu, Đồ thị..."
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 p-2.5 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-medium">Lý thuyết thuyết trình tóm lược *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Ghi nhận lý khoa học cơ bản hoạt động thế nào..."
                  value={formTheory}
                  onChange={(e) => setFormTheory(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 p-2.5 outline-none focus:border-indigo-500 font-sans"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Mã giả (Pseudocode)</label>
                  <textarea
                    rows={4}
                    placeholder="Dòng 1: ... dòng 2: ..."
                    value={formPseudocode}
                    onChange={(e) => setFormPseudocode(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-indigo-300 p-2.5 outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Mã chuẩn C++</label>
                  <textarea
                    rows={4}
                    placeholder="void function() { ... }"
                    value={formCppCode}
                    onChange={(e) => setFormCppCode(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-200 p-2.5 outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Độ phức tạp thời gian</label>
                  <input
                    type="text"
                    placeholder="O(N log N)"
                    value={formTimeComplex}
                    onChange={(e) => setFormTimeComplex(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 p-2.5 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Độ phức tạp không gian</label>
                  <input
                    type="text"
                    placeholder="O(1) / O(N)"
                    value={formSpaceComplex}
                    onChange={(e) => setFormSpaceComplex(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 p-2.5 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-medium">Các sai lầm hay mắc (Ngăn cách bằng dấu phẩy)</label>
                <input
                  type="text"
                  placeholder="Quên chỉ số, Tràn mảng, Lỗi con trỏ null..."
                  value={formMistakes}
                  onChange={(e) => setFormMistakes(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 p-2.5 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-705 text-zinc-300 text-xs font-semibold rounded-lg transition"
                >
                  Huỷ bỏ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-600 text-zinc-100 text-xs font-semibold rounded-lg transition"
                >
                  {isEditing ? 'Lưu cập nhật' : 'Tạo chủ đề'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reusable confirmation modal for deletion */}
      <ConfirmationModal
        isOpen={isConfirmOpen}
        title="Xóa chủ đề học này?"
        message="Bạn có chắc chắn muốn xoá chủ đề học này? Tất cả dữ liệu bài tập liên quan cũng sẽ bị gỡ bỏ vĩnh viễn khỏi phòng thí nghiệm học thuật của bạn."
        confirmLabel="Xác nhận xóa"
        cancelLabel="Hủy bỏ"
        type="danger"
        onConfirm={confirmDelete}
        onCancel={() => {
          setIsConfirmOpen(false);
          setTopicToDelete(null);
        }}
      />
    </div>
  );
}
