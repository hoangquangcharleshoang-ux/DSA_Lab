import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { DailyStudyReport, PreExamChecklistItem } from '../types';
import { 
  ClipboardCheck, 
  Calendar, 
  Plus, 
  Trash2, 
  ThumbsUp, 
  BookOpen, 
  TrendingUp, 
  Clock, 
  Sparkles,
  HelpCircle,
  FileText,
  Save,
  CheckCircle2,
  CalendarCheck2,
  Trash,
  ChevronRight,
  AlertTriangle,
  UserCheck
} from 'lucide-react';
import ConfirmationModal from '../components/ConfirmationModal';

interface StudyReportProps {
  onNavigate: (page: string, targetId?: string) => void;
}

export default function StudyReport({ onNavigate }: StudyReportProps) {
  const { 
    exercises, 
    weeks, 
    studySessions, 
    preExamChecklist = [], 
    updateChecklistItem, 
    dailyStudyReports = [], 
    generateDailyReport, 
    updateDailyReportNote,
    deleteDailyStudyReport,
    showToast 
  } = useStore();

  const [activeSubTab, setActiveSubTab] = useState<'checklist' | 'reports'>('checklist');

  // Custom confirmation states
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<string | null>(null);

  // Checklist Editing States
  const [editingChecklistId, setEditingChecklistId] = useState<string | null>(null);
  const [tempChecklistNote, setTempChecklistNote] = useState('');

  // Report Editing Notes State
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [tempReportNote, setTempReportNote] = useState('');

  const handleAggregateTodayReport = () => {
    try {
      const report = generateDailyReport();
      showToast(`🎉 Đã biên soạn báo cáo ngày hôm nay thành công!\n⌛ Tổng thời gian: ${report.totalMinutes} phút\n💻 Bài tập làm thử: ${report.exercisesAttempted}\n🏆 Bài đạt Mastered: ${report.exercisesMastered}\n❌ Lỗi sai lưu trữ: ${report.mistakesAdded}\nHãy thêm ghi chú cá nhân bên dưới để lưu trữ phản tư.`, 'success');
      setActiveSubTab('reports');
    } catch (err) {
      console.error(err);
      showToast('Đã có lỗi xảy ra khi tổng hợp báo cáo. Hãy đảm bảo dữ liệu ổn định.', 'error');
    }
  };

  const handleSaveReportNote = (reportId: string) => {
    updateDailyReportNote(reportId, tempReportNote);
    setEditingReportId(null);
    showToast('Đã lưu thành công ghi chú kiểm thảo phản tư cá nhân!', 'success');
  };

  const confirmDeleteReport = () => {
    if (reportToDelete) {
      deleteDailyStudyReport(reportToDelete);
      setReportToDelete(null);
      showToast('Đã xóa bỏ bản báo cáo học tập thành công và làm mới chỉ số.', 'success');
    }
    setIsConfirmOpen(false);
  };

  const handleSaveChecklistNote = (itemId: string) => {
    updateChecklistItem(itemId, { note: tempChecklistNote });
    setEditingChecklistId(null);
    showToast('Đã ghi nhận chú ý logic bài toán!', 'success');
  };

  // Progression of pre-exam checklist
  const totalChecklistItems = preExamChecklist.length;
  const completedChecklistItems = preExamChecklist.filter(item => item.done).length;
  const checklistProgressPercent = totalChecklistItems > 0 
    ? Math.round((completedChecklistItems / totalChecklistItems) * 100) 
    : 0;

  return (
    <div className="space-y-6 text-left" id="study-report-checklist-master-view">
      
      {/* Upper header block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-zinc-850 pb-5 gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-zinc-100 flex items-center gap-2">
            <ClipboardCheck className="w-7 h-7 text-indigo-500" />
            Checklist & Báo Cáo Học Tập (A+ Tracker)
          </h1>
          <p className="text-xs text-zinc-400">
            Giám sát 13 kỹ năng tối quan trọng trước thi, tổng hợp báo cáo hiệu suất cá nhân và vạch lối đi ngày kế tiếp.
          </p>
        </div>

        {/* Tab switcher buttons */}
        <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800 text-xs font-bold leading-none select-none">
          <button
            onClick={() => setActiveSubTab('checklist')}
            className={`px-4 py-2.5 rounded-lg cursor-pointer transition-all ${
              activeSubTab === 'checklist' 
                ? 'bg-indigo-600 text-zinc-100 shadow-md' 
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            📋 13 Mục tiêu trước thi
          </button>
          <button
            onClick={() => setActiveSubTab('reports')}
            className={`px-4 py-2.5 rounded-lg cursor-pointer transition-all ${
              activeSubTab === 'reports' 
                ? 'bg-indigo-600 text-zinc-100 shadow-md' 
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            📊 Nhật ký báo cáo ({dailyStudyReports.length})
          </button>
        </div>
      </div>

      {/* RENDER TAB 1: PRE-EXAM CHECKLIST */}
      {activeSubTab === 'checklist' && (
        <div className="space-y-6 font-sans" id="exam-checklist-content">
          {/* Progress bar and intro */}
          <div className="bg-gradient-to-r from-zinc-900 to-[#121215] border border-zinc-800 rounded-2xl p-5 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-8 space-y-1">
              <span className="text-[10px] font-bold text-[#7c3aed] uppercase tracking-wider block flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Đồng hồ đo mức độ hoàn thành lý thuyết & thực hành thi
              </span>
              <h3 className="text-sm font-extrabold text-zinc-200 uppercase tracking-widest font-display">13 Vũ Khí Đạt Điểm A+ Môn DSA</h3>
              <p className="text-xs text-zinc-400 leading-relaxed font-sans max-w-xl">
                Đây là các kỹ thuật nền tảng tối trọng, bám sát Week 1-15 bắt buộc phải nắm lòng. Hãy tự dán nhãn tích chọn khi đã tự tin viết trơn tru trong phòng thi.
              </p>
            </div>

            <div className="md:col-span-4 bg-zinc-950/60 border border-zinc-850 p-4 rounded-xl text-center space-y-2">
              <div className="flex justify-between items-center text-xs text-zinc-400">
                <span className="font-semibold">Độ phủ mục tiêu</span>
                <span className="font-mono font-bold text-indigo-400">{completedChecklistItems}/{totalChecklistItems}</span>
              </div>
              
              <div className="w-full bg-zinc-850 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full transition-all duration-500"
                  style={{ width: `${checklistProgressPercent}%` }}
                ></div>
              </div>

              <div className="text-[10px] text-zinc-550 font-bold font-mono">
                TIẾN ĐỘ MASTERY: {checklistProgressPercent}% TRỰC QUAN
              </div>
            </div>
          </div>

          {/* Checklist grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {preExamChecklist.map((item, index) => {
              const linkedWk = weeks.find(w => w.id === item.linkedWeekId);
              const isEditing = editingChecklistId === item.id;

              return (
                <div 
                  key={item.id} 
                  className={`border rounded-2xl p-5 flex flex-col justify-between gap-4 transition text-left ${
                    item.done 
                      ? 'bg-emerald-950/5 border-emerald-500/20' 
                      : 'bg-zinc-900 border-zinc-800/80 hover:border-zinc-800'
                  }`}
                >
                  <div className="space-y-3.5">
                    {/* Upper checkbox row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={(e) => updateChecklistItem(item.id, { done: e.target.checked })}
                          className="w-5 h-5 rounded text-indigo-600 bg-zinc-950 border-zinc-800 transition focus:ring-offset-0 cursor-pointer text-indigo-650 shrink-0 mt-0.5"
                        />
                        <div className="space-y-0.5">
                          <span className="text-[9.5px] font-mono font-bold text-zinc-500 uppercase tracking-widest block">Mục tiêu trước thi #{index + 1}</span>
                          <h4 className={`text-xs font-bold leading-relaxed ${item.done ? 'text-zinc-450 line-through' : 'text-zinc-200'}`}>
                            {item.task}
                          </h4>
                        </div>
                      </div>

                      {item.confidenceScore !== undefined && (
                        <span className={`px-2 py-0.5 font-mono text-[9px] font-extrabold rounded-md ${
                          item.confidenceScore >= 80 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-550/15' 
                            : item.confidenceScore >= 50 
                            ? 'bg-amber-500/10 text-amber-500 border border-amber-500/10' 
                            : 'bg-rose-500/10 text-rose-450 border border-rose-500/10'
                        }`}>
                          {item.confidenceScore}% tự tin
                        </span>
                      )}
                    </div>

                    {/* Interactive confidence adjustment bar */}
                    <div className="space-y-1 bg-zinc-950/40 p-2 border border-zinc-850/60 rounded-xl">
                      <div className="flex justify-between items-center text-[9.5px] font-bold text-zinc-500 uppercase">
                        <span>Độ thuần thục kỹ năng:</span>
                        <span className="font-mono text-indigo-400 font-bold">{item.confidenceScore || 0}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={item.confidenceScore || 0}
                        onChange={(e) => updateChecklistItem(item.id, { confidenceScore: Number(e.target.value) })}
                        className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 outline-none"
                      />
                    </div>

                    {/* Connected Week link */}
                    {linkedWk && (
                      <div className="flex items-center gap-1.5 text-[10.5px]">
                        <span className="text-zinc-500">Giáo trình liên quan:</span>
                        <button
                          onClick={() => onNavigate('week_detail', linkedWk.id)}
                          className="text-indigo-400 hover:text-indigo-305 font-bold hover:underline cursor-pointer block text-left"
                        >
                          Week {linkedWk.id.replace('week_', '')} - {linkedWk.title.split(': ')[1] || linkedWk.title}
                        </button>
                      </div>
                    )}

                    {/* Checklist Specific Notes and Hints Area */}
                    <div className="bg-zinc-950 p-3.5 border border-zinc-850 rounded-xl text-xs relative leading-relaxed">
                      <div className="flex justify-between items-center text-[10px] font-bold text-zinc-450 uppercase mb-1.5 border-b border-zinc-900 pb-1">
                        <span>Kế hoạch phản xạ phòng thi:</span>
                        {!isEditing && (
                          <button
                            onClick={() => {
                              setEditingChecklistId(item.id);
                              setTempChecklistNote(item.note || '');
                            }}
                            className="text-indigo-450 hover:text-indigo-300 transition text-[10px] font-bold uppercase block cursor-pointer"
                          >
                            Hiệu chỉnh
                          </button>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-2 mt-1">
                          <textarea
                            value={tempChecklistNote}
                            onChange={(e) => setTempChecklistNote(e.target.value)}
                            placeholder="Ghi nhận mẹo giải, các điểm nhầm lẫn hay gặp..."
                            className="w-full bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-200 p-2 rounded outline-none min-h-[60px]"
                          />
                          <div className="flex gap-1.5 justify-end">
                            <button
                              onClick={() => handleSaveChecklistNote(item.id)}
                              className="px-2.5 py-1 bg-indigo-650 text-zinc-100 font-bold text-[10px] rounded hover:bg-indigo-600 transition"
                            >
                              Ghi lại
                            </button>
                            <button
                              onClick={() => setEditingChecklistId(null)}
                              className="px-2 py-1 bg-zinc-950 border border-zinc-800 text-zinc-400 text-[10px] rounded"
                            >
                              Hủy
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-zinc-400 italic">
                          {item.note || "Chưa lưu trữ ghi chú. Nhấn 'Hiệu chỉnh' để điền ghi chép phòng ngừa sai lỗi."}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* RENDER TAB 2: DAILY STUDY REPORTS SYSTEM */}
      {activeSubTab === 'reports' && (
        <div className="space-y-6 font-sans" id="study-reports-content">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Automatic compiler box */}
            <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-widest flex items-center gap-1.5 border-b border-zinc-800 pb-2">
                <CalendarCheck2 className="w-4 h-4 text-indigo-400" />
                Khóa Sổ Ngày Hôm Nay
              </h3>

              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                Không cần nhập liệu thủ công rườm rà. Chạm nút bên dưới để hệ thống quét dữ liệu thực tế tại phòng Lab, tổng hợp thời gian luyện, số lỗi sai, và bài tập đạt Mastered hôm nay để kết toán báo cáo phản tư.
              </p>

              <button
                type="button"
                onClick={handleAggregateTodayReport}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-505 text-zinc-100 font-extrabold text-xs rounded-xl shadow-lg hover:shadow-xl transition tracking-wide flex items-center justify-center gap-2 cursor-pointer select-none"
              >
                <Plus className="w-4 h-4" />
                KÝ BÁO CÁO NGÀY HÔM NAY
              </button>

              <div className="p-4 bg-zinc-950 border border-zinc-855 rounded-xl text-xs space-y-2 text-zinc-500 font-medium">
                <strong className="text-indigo-400 block tracking-wide uppercase text-[10px]">💡 Chỉ số quét gồm:</strong>
                <ul className="list-disc pl-4 space-y-1 text-[11px]">
                  <li>Thời gian các buổi tự học sinh ra qua Code Trainer/Simulator.</li>
                  <li>Bài tập tăng mốc đạt chuẩn Mastered hôm nay.</li>
                  <li>Mục lỗi sai tích lũy từ phòng thi thử.</li>
                </ul>
              </div>
            </div>

            {/* List historic logs reports */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6.5 text-left">
                <h2 className="text-xs font-bold text-zinc-450 uppercase tracking-widest border-b border-zinc-800 pb-2 mb-4 font-display">
                  Nhật Ký Học Tập Của Tôi ({dailyStudyReports.length})
                </h2>

                {dailyStudyReports.length === 0 ? (
                  <div className="py-16 text-center text-xs space-y-3">
                    <FileText className="w-10 h-10 text-zinc-700 mx-auto" />
                    <p className="italic font-medium text-zinc-500 leading-relaxed max-w-sm mx-auto">
                      Chưa chốt thông báo báo cáo nào ứng với lịch trình tự học hiện kỳ. Nhấp nút Chốt báo cáo bên trái để trải nghiệm ngay.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 font-sans text-xs">
                    {[...dailyStudyReports].reverse().map((rep) => (
                      <div 
                        key={rep.id} 
                        className="p-5 border border-zinc-805 rounded-2xl bg-zinc-955/40 hover:bg-zinc-950/40 transition-all space-y-4"
                      >
                        {/* Upper row */}
                        <div className="flex justify-between items-start border-b border-zinc-900 pb-3">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-indigo-400" />
                            <span className="font-bold text-sm text-zinc-200">Báo cáo ngày {new Date(rep.date).toLocaleDateString('vi-VN')}</span>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-mono text-zinc-400 font-bold px-2 py-0.5 bg-zinc-900 border border-zinc-800 rounded">
                              ⌛ {rep.totalMinutes} phút học tập thực tế
                            </span>
                            <button
                              onClick={() => {
                                setReportToDelete(rep.id);
                                setIsConfirmOpen(true);
                              }}
                              className="text-zinc-650 hover:text-rose-500 transition cursor-pointer p-1"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Middle stats */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-zinc-950/80 p-3 rounded-xl border border-zinc-855 text-center font-mono">
                          <div>
                            <span className="text-[8.5px] text-zinc-500 block">Số bài làm</span>
                            <span className="text-xs font-bold text-zinc-205">{rep.exercisesAttempted}</span>
                          </div>
                          <div>
                            <span className="text-[8.5px] text-zinc-500 block">Bài Mastered</span>
                            <span className="text-xs font-bold text-emerald-450">{rep.exercisesMastered}</span>
                          </div>
                          <div>
                            <span className="text-[8.5px] text-zinc-550 block text-rose-500">Lỗi mới</span>
                            <span className="text-xs font-bold text-rose-450">{rep.mistakesAdded}</span>
                          </div>
                          <div>
                            <span className="text-[8.5px] text-zinc-550 block text-emerald-450">Lỗi đã gỡ</span>
                            <span className="text-xs font-bold text-emerald-400">{rep.mistakesFixed}</span>
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <span className="text-[8.5px] text-zinc-500 block">Thi thử nộp</span>
                            <span className="text-xs font-bold text-indigo-400">{rep.mockExamsCompleted}</span>
                          </div>
                        </div>

                        {/* Weak topics of this day */}
                        {rep.weakestTopics && rep.weakestTopics.length > 0 && (
                          <div className="space-y-1">
                            <strong className="text-zinc-500 text-[10px] font-bold block uppercase">Chủ đề ghi nhận còn yếu:</strong>
                            <div className="flex flex-wrap gap-1.5">
                              {rep.weakestTopics.map((tp, i) => (
                                <span key={i} className="px-2 py-0.5 bg-rose-500/5 text-rose-455 border border-rose-500/10 text-[10px] rounded font-medium">
                                  {tp}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Tomorrow Suggestions recommendations calculated by engine */}
                        {rep.tomorrowSuggestions && rep.tomorrowSuggestions.length > 0 && (
                          <div className="p-3.5 bg-indigo-505/5 border border-indigo-500/10 rounded-xl space-y-1.5 leading-relaxed text-left">
                            <strong className="text-indigo-400 font-bold block flex items-center gap-1.5 text-[11px] uppercase tracking-wide">
                              <TrendingUp className="w-4 h-4 text-indigo-400" />
                              Lộ trình học ngày mai gợi ý tự động:
                            </strong>
                            <ul className="list-disc pl-4 space-y-1 text-zinc-300 font-medium">
                              {rep.tomorrowSuggestions.map((sug, i) => (
                                <li key={i}>{sug}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Personal reflection manual comments */}
                        <div className="bg-zinc-950 p-3.5 border border-zinc-850 rounded-xl space-y-1.5 text-left text-xs leading-relaxed">
                          <div className="flex justify-between items-center text-[10px] font-bold text-zinc-450 uppercase border-b border-zinc-900 pb-1.5 mb-1.5">
                            <span className="flex items-center gap-1">
                              <UserCheck className="w-3.5 h-3.5 text-amber-500" />
                              Phản tư & Ghi chép tự sự:
                            </span>
                            {editingReportId !== rep.id && (
                              <button
                                onClick={() => {
                                  setEditingReportId(rep.id);
                                  setTempReportNote(rep.note || '');
                                }}
                                className="text-indigo-455 hover:text-indigo-300 transition uppercase font-bold text-[10px] cursor-pointer"
                              >
                                Thêm phản tư
                              </button>
                            )}
                          </div>

                          {editingReportId === rep.id ? (
                            <div className="space-y-2 pt-1 font-sans">
                              <textarea
                                value={tempReportNote}
                                onChange={(e) => setTempReportNote(e.target.value)}
                                placeholder="Viết phản tư hôm nay học được gì, vướng bài nào, quyết tâm ôn bài nào ngày mai..."
                                className="w-full bg-zinc-900 border border-zinc-805 text-xs text-zinc-200 rounded-lg p-2.5 min-h-[75px]"
                              />
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => handleSaveReportNote(rep.id)}
                                  className="px-3 py-1 bg-indigo-600 font-bold text-zinc-100 text-[10px] rounded hover:bg-indigo-550 transition cursor-pointer"
                                >
                                  Lưu phản tư
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingReportId(null)}
                                  className="px-2.5 py-1 bg-zinc-950 border border-zinc-800 text-zinc-400 text-[10px] rounded"
                                >
                                  Hủy
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-zinc-400 italic">
                              {rep.note || "Chưa có phản tư ghi chép ngày hôm nay. Nhấn 'Thêm phản tư' để bổ sung cảm nhận."}
                            </p>
                          )}
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Confirmation Modal for study history deletion */}
      <ConfirmationModal
        isOpen={isConfirmOpen}
        title="Xóa báo cáo học tập?"
        message="Hành động này sẽ gỡ bỏ vĩnh viễn tệp báo cáo phản tư ngày học thuật này khỏi lịch sử cá nhân. Bạn có chắc chắn muốn xóa?"
        confirmLabel="Xóa vĩnh viễn"
        cancelLabel="Hủy bỏ"
        type="danger"
        onConfirm={confirmDeleteReport}
        onCancel={() => {
          setIsConfirmOpen(false);
          setReportToDelete(null);
        }}
      />
    </div>
  );
}
