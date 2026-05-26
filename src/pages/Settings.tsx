import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Settings as SettingsIcon, Sliders, ShieldX, Download, Upload, ClipboardCheck, Moon, Sun, Clock } from 'lucide-react';
import ConfirmationModal from '../components/ConfirmationModal';

export default function Settings() {
  const { topics, exercises, studySessions, settings, updateSettings, resetData, weeks, studyDays, importJSON, preExamChecklist, dailyStudyReports, mockExams, showToast } = useStore();

  const [formMinutes, setFormMinutes] = useState(settings.dailyGoalMinutes);
  const [pasteJsonText, setPasteJsonText] = useState('');
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(settings.theme || 'dark');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      dailyGoalMinutes: Number(formMinutes),
      theme: themeMode,
    });
    showToast('Đã cập nhật cấu hình hệ thống cài đặt thành công!', 'success');
  };

  const handleExport = () => {
    const backupObj = {
      topics,
      exercises,
      studySessions,
      weeks,
      studyDays,
      preExamChecklist,
      dailyStudyReports,
      mockExams,
      settings: { ...settings, theme: themeMode, dailyGoalMinutes: Number(formMinutes) },
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupObj, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', 'dsa_personal_lab_backup.json');
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
  };

  const handleImport = () => {
    if (!pasteJsonText.trim()) {
      showToast('Vui lòng dán chuỗi JSON sao lưu hợp lệ vào ô văn bản!', 'error');
      return;
    }

    const success = importJSON(pasteJsonText);
    if (success) {
      showToast('Đã khôi phục dữ liệu sao lưu thành công!', 'success');
      setPasteJsonText('');
    } else {
      showToast('Khôi phục thất bại! Chuỗi JSON không đúng định dạng hoặc bị lỗi phân tích cú pháp.', 'error');
    }
  };

  const handleResetToFactory = () => {
    setIsConfirmOpen(true);
  };

  const confirmReset = () => {
    resetData();
    setFormMinutes(30);
    setThemeMode('dark');
    setIsConfirmOpen(false);
    showToast('Đã thiết lập lại trạng thái Lab tinh khiết mặc định thành công!', 'success');
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto text-left" id="settings-view-root">
      {/* Header */}
      <div className="border-b border-zinc-800 pb-5 space-y-1">
        <h1 className="text-2xl font-display font-bold text-zinc-100 flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-indigo-400" />
          Cài đặt & Cơ sở dữ liệu
        </h1>
        <p className="text-xs text-zinc-400">Tùy biến mục tiêu thời lượng học, thực hiện sao lưu/khôi phục toàn bồ tiến trình học DSA cá nhân.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        
        {/* Core preferences form */}
        <form onSubmit={handleSaveSettings} className="bg-zinc-900 border border-zinc-805 rounded-xl p-5 space-y-5">
          <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-widest flex items-center gap-1.5 border-b border-zinc-800 pb-2">
            <Sliders className="w-4 h-4 text-indigo-400" />
            Cấu hình lộ trình học tập
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {/* Daily Minutes */}
            <div className="space-y-1.5">
              <label className="text-zinc-400 font-semibold uppercase tracking-wider block flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                Mục tiêu học mỗi ngày (phút)
              </label>
              <input
                type="number"
                min={5}
                max={300}
                value={formMinutes}
                onChange={(e) => setFormMinutes(Number(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-150 p-2.5 outline-none focus:border-indigo-500 font-mono"
              />
              <span className="text-[10px] text-zinc-500 block">Chọn từ 5 đến 300 phút. Mức trung bình là 30 phút.</span>
            </div>

            {/* Light/Dark theme mock selector */}
            <div className="space-y-1.5">
              <label className="text-zinc-400 font-semibold uppercase tracking-wider block">Giao diện màu sắc</label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-950 rounded-lg border border-zinc-800">
                <button
                  type="button"
                  onClick={() => setThemeMode('dark')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 text-xs rounded transition outline-none cursor-pointer ${
                    themeMode === 'dark' ? 'bg-zinc-800 text-zinc-100 font-bold' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-indigo-400" />
                  Dark Mode
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setThemeMode('light');
                    showToast('Khuyến học khuyên dùng Dark Mode để bảo vệ thị lực thâu đêm. Chế độ Light Mode hiển thị tương thích.', 'info');
                  }}
                  className={`flex items-center justify-center gap-1.5 py-1.5 text-xs rounded transition outline-none cursor-pointer ${
                    themeMode === 'light' ? 'bg-zinc-800 text-zinc-100 font-bold' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  Light Mode (Beta)
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-zinc-800 pt-3">
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-505 text-zinc-100 font-bold text-xs rounded-lg transition"
            >
              Lưu thay đổi cấu hình
            </button>
          </div>
        </form>

        {/* Database backup container */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-5">
          <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-widest flex items-center gap-2 border-b border-zinc-800 pb-2">
            <ClipboardCheck className="w-4 h-4 text-emerald-400" />
            Sao lưu và Khôi phục (JSON Database)
          </h2>

          <p className="text-xs text-zinc-400 leading-relaxed font-sans">
            Mọi dữ liệu (chủ đề thêm mới, bài giải của bạn, thời lượng và ghi chú lỗi sai) được lưu trong bộ nhớ trình duyệt của bạn (localStorage). Để tránh thất lạc khi xóa cache, hãy sử dụng cơ chế sao lưu dán JSON dưới đây.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Export block */}
            <div className="space-y-3 bg-zinc-950 p-4 rounded-lg border border-zinc-850 flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Trích xuất (Export)</span>
                <p className="text-[11px] text-zinc-500 leading-relaxed">Xuất toàn bộ cơ sở dữ liệu hiện hữu bao gồm danh sách sửa đổi và ghi chú lỗi sai thành tệp tin JSON tải về máy.</p>
              </div>

              <button
                type="button"
                onClick={handleExport}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-800 text-xs font-semibold rounded-lg transition"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                Tải tệp tin Sao Lưu (.json)
              </button>
            </div>

            {/* Import block */}
            <div className="space-y-2 text-xs">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block text-left">Nhập khẩu (Import JSON)</span>
              <textarea
                value={pasteJsonText}
                onChange={(e) => setPasteJsonText(e.target.value)}
                placeholder="Dán chuỗi dữ liệu JSON sao lưu của bạn vào đây..."
                className="w-full bg-zinc-950 border border-zinc-855 text-[10px] text-zinc-300 rounded-lg p-3 outline-none focus:border-indigo-505 font-mono min-h-[90px]"
              />
              <button
                type="button"
                onClick={handleImport}
                className="w-full flex items-center justify-center gap-1.5 py-2 bg-indigo-650 hover:bg-indigo-600 text-zinc-100 text-xs font-semibold rounded-lg transition"
              >
                <Upload className="w-3.5 h-3.5" />
                Nhập khôi phục dữ liệu
              </button>
            </div>
          </div>
        </div>

        {/* Danger zone panel */}
        <div className="bg-zinc-900/50 border border-rose-950/40 rounded-xl p-5 space-y-4">
          <h2 className="text-xs font-bold text-rose-455 uppercase tracking-widest flex items-center gap-1.5 border-b border-rose-950/20 pb-2">
            <ShieldX className="w-4 h-4 text-rose-500" />
            Khu vực nguy hiểm (Danger Zone)
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-0.5">
              <span className="font-semibold text-zinc-200 block">Khôi phục mặc định nhà sản xuất</span>
              <p className="text-zinc-500">Xóa trọn vẹn lịch sử học tập và khôi phục mảng seed danh mục chủ đề gốc ban đầu.</p>
            </div>

            <button
              onClick={handleResetToFactory}
              className="px-4 py-2 bg-rose-900/10 hover:bg-rose-900/20 text-rose-500 border border-rose-500/20 font-bold text-xs rounded-lg transition cursor-pointer"
            >
              Thiết lập lại toàn bộ dữ liệu (Reset)
            </button>
          </div>
        </div>

      </div>

      {/* Confirmation Modal for factory reset warning */}
      <ConfirmationModal
        isOpen={isConfirmOpen}
        title="⚠️ CHÚ Ý: Đặt lại toàn bộ hệ thống?"
        message="Hành động này sẽ xoá sạch mọi thời gian ôn tập, nhật ký dũng cảm, ghi chú lý thuyết cá nhân và các bài tập bạn tự bổ sung để phục hồi mảng dữ liệu hạt giống gốc ban đầu. Bạn có chắc chắn muốn tiếp tục?"
        confirmLabel="Khôi phục gốc"
        cancelLabel="Huỷ thao tác"
        type="danger"
        onConfirm={confirmReset}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  );
}
