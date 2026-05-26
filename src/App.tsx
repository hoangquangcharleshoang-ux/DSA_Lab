import React, { useState, useEffect } from 'react';
import { useStore } from './store/useStore';
import { motion, AnimatePresence } from 'motion/react';

// Page imports
import Dashboard from './pages/Dashboard';
import StudyPlan from './pages/StudyPlan';
import WeekDetail from './pages/WeekDetail';
import Topics from './pages/Topics';
import Exercises from './pages/Exercises';
import CodeTrainer from './pages/CodeTrainer';
import AlgorithmSimulator from './pages/AlgorithmSimulator';
import ExamMode from './pages/ExamMode';
import AICoach from './pages/AICoach';
import Settings from './pages/Settings';
import MockExam from './pages/MockExam';
import MistakeReview from './pages/MistakeReview';
import StudyReport from './pages/StudyReport';

// Icon imports
import { 
  LayoutDashboard, 
  BookOpen, 
  Award, 
  Terminal, 
  Activity, 
  GraduationCap, 
  Bot, 
  Settings as SettingsIcon, 
  Menu, 
  X, 
  Code,
  Calendar,
  ShieldAlert,
  ClipboardCheck,
  FileText,
  CheckCircle
} from 'lucide-react';

export default function App() {
  const { settings, exercises, resetData, toast, hideToast } = useStore();
  
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [activeParamId, setActiveParamId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auto-dismiss Toast Timer
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        hideToast();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast, hideToast]);

  // Auto-upgrade stale/old local storage data to the updated 51 seed exercises
  useEffect(() => {
    if (exercises && (exercises.length < 10 || !exercises.some(e => e.weekId))) {
      console.log('Detected stale localStorage exercises. Upgrading and seeding complete A+ DSA database...');
      resetData();
    }
  }, [exercises, resetData]);

  // Sync theme
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'light') {
      root.classList.add('light');
      root.style.backgroundColor = '#f4f4f5';
      root.style.color = '#09090b';
    } else {
      root.classList.remove('light');
      root.style.backgroundColor = '#09090b';
      root.style.color = '#fafafa';
    }
  }, [settings.theme]);

  // Unified dynamic router navigation
  const navigateTo = (pageName: string, paramId?: string) => {
    setCurrentPage(pageName);
    setActiveParamId(paramId || null);
    setMobileMenuOpen(false);
  };

  // Nav items configurations grouped beautifully under headings for pristine desktop UX/UI
  const navGroups = [
    {
      groupLabel: 'Chỉ số & Tổng quan',
      items: [
        { id: 'dashboard', label: 'Bảng điều khiển', icon: LayoutDashboard },
        { id: 'study_report', label: 'Báo cáo năng lực', icon: ClipboardCheck },
      ]
    },
    {
      groupLabel: 'Lý thuyết & Lộ trình',
      items: [
        { id: 'study_plan', label: 'Lộ trình phát triển', icon: Calendar },
        { id: 'topics', label: 'Cây chuyên đề mẫu', icon: BookOpen },
      ]
    },
    {
      groupLabel: 'Thực hành nâng cao',
      items: [
        { id: 'exercises', label: 'Kho bài tập A+', icon: Award },
        { id: 'code_trainer', label: 'Sân luyện Code C++', icon: Terminal },
        { id: 'simulator', label: 'Mô phỏng giải thuật', icon: Activity },
      ]
    },
    {
      groupLabel: 'Kiểm tra & Sửa lỗi',
      items: [
        { id: 'exam', label: 'Sát hạch lý thuyết', icon: GraduationCap },
        { id: 'mock_exam', label: 'Phòng luyện thi thử', icon: GraduationCap },
        { id: 'mistakes_review', label: 'Bộ bẫy lỗi sai của tôi', icon: ShieldAlert },
      ]
    },
    {
      groupLabel: 'Trí tuệ nhân tạo',
      items: [
        { id: 'ai_coach', label: 'AI Coach (Gemini)', icon: Bot },
        { id: 'settings', label: 'Cài đặt hệ thống', icon: SettingsIcon },
      ]
    }
  ];

  const navItems = navGroups.flatMap(group => group.items);

  return (
    <div className={`min-h-screen flex flex-col md:flex-row font-sans ${settings.theme === 'light' ? 'bg-zinc-100 text-zinc-900' : 'bg-zinc-950 text-zinc-100'}`} id="app-workspace-container">
      
      {/* MOBILE HEADER TOP NAV */}
      <header className={`md:hidden flex items-center justify-between px-5 py-3 border-b z-40 sticky top-0 ${settings.theme === 'light' ? 'bg-zinc-50 border-zinc-200' : 'bg-zinc-900 border-zinc-800'}`}>
        <div className="flex items-center gap-2">
          <div className="p-1 px-2.5 bg-indigo-650 text-zinc-100 text-xs font-bold rounded-lg font-display uppercase tracking-widest">DSA</div>
          <span className="text-xs font-extrabold font-display uppercase tracking-wide">DSA Personal Lab</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`p-1.5 rounded-lg border ${settings.theme === 'light' ? 'border-zinc-300 hover:bg-zinc-100' : 'border-zinc-700 hover:bg-zinc-800'} transition`}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* MOBILE DROPDOWN SCREEN WRAPPER */}
      {mobileMenuOpen && (
        <div className={`md:hidden fixed inset-x-0 top-[51px] z-30 border-b flex flex-col p-4 space-y-1.5 shadow-xl transition-all ${settings.theme === 'light' ? 'bg-zinc-50 border-zinc-200' : 'bg-zinc-900 border-zinc-800'}`} id="mobile-nav-panel">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-400 border-l-4 border-indigo-500 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* DESKTOP PERISTENT SIDEBAR */}
      <aside className={`hidden md:flex flex-col w-64 border-r shrink-0 min-h-screen ${settings.theme === 'light' ? 'bg-zinc-100 border-zinc-200' : 'bg-zinc-900 border-zinc-850'} p-5 py-6 space-y-7`} id="desktop-sidebar-pane">
        {/* Brand header branding */}
        <div className="flex items-center gap-2 px-2">
          <div className="p-1.5 px-3 bg-indigo-650 text-zinc-100 text-xs font-extrabold rounded-xl font-display tracking-widest">DSA</div>
          <div className="text-left">
            <h1 className="text-xs font-bold tracking-wider font-display uppercase text-zinc-100">DSALab</h1>
            <p className="text-[9px] uppercase tracking-widest text-zinc-500 font-bold">Personal WorkSpace</p>
          </div>
        </div>

        {/* Sidebar Nav buttons */}
        <nav className="flex-1 flex flex-col gap-5 text-left overflow-y-auto pr-1" id="desktop-nav-bar">
          {navGroups.map((group, groupIdx) => (
            <div key={groupIdx} className="space-y-1.5">
              <span className="px-3 text-[9px] uppercase tracking-wider font-extrabold text-zinc-500 font-mono block">
                {group.groupLabel}
              </span>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateTo(item.id)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold tracking-wide transition cursor-pointer select-none border-b border-transparent ${
                        isActive
                          ? 'bg-indigo-650 text-zinc-100 font-extrabold shadow-md'
                          : settings.theme === 'light'
                          ? 'text-zinc-500 hover:text-zinc-800 hover:bg-zinc-200/50'
                          : 'text-zinc-450 hover:text-zinc-200 hover:bg-zinc-950/60'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar credit banner footer */}
        <div className={`p-3 rounded-xl border border-dashed text-left ${settings.theme === 'light' ? 'border-zinc-300 bg-zinc-200/30' : 'border-zinc-800 bg-zinc-950/20'}`}>
          <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1">
            <Code className="w-3.5 h-3.5 text-indigo-400" />
            <span>Sinh viên DSA</span>
          </div>
          <p className="text-[10px] text-zinc-500 font-medium">Bản phát hành đặc biệt nâng cao dành riêng cho học sinh tự học giải thuật.</p>
        </div>
      </aside>

      {/* PRIMARY MASTER ROUTER CONTENT CLIENT */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full overflow-x-hidden" id="primary-app-workspace">
        {currentPage === 'dashboard' && (
          <Dashboard onNavigate={navigateTo} />
        )}
        {currentPage === 'study_plan' && (
          <StudyPlan onNavigate={navigateTo} />
        )}
        {currentPage === 'week_detail' && (
          <WeekDetail initialWeekId={activeParamId} onNavigate={navigateTo} />
        )}
        {currentPage === 'topics' && (
          <Topics initialTopicId={activeParamId} />
        )}
        {currentPage === 'exercises' && (
          <Exercises onNavigate={navigateTo} initialExerciseId={activeParamId} />
        )}
        {currentPage === 'code_trainer' && (
          <CodeTrainer initialExerciseId={activeParamId} onNavigate={navigateTo} />
        )}
        {currentPage === 'simulator' && (
          <AlgorithmSimulator />
        )}
        {currentPage === 'exam' && (
          <ExamMode onNavigate={navigateTo} />
        )}
        {currentPage === 'mock_exam' && (
          <MockExam />
        )}
        {currentPage === 'mistakes_review' && (
          <MistakeReview onNavigate={navigateTo} />
        )}
        {currentPage === 'study_report' && (
          <StudyReport onNavigate={navigateTo} />
        )}
        {currentPage === 'ai_coach' && (
          <AICoach />
        )}
        {currentPage === 'settings' && (
          <Settings />
        )}
      </main>

      {/* GLOBAL TOAST SYSTEM */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 p-4 rounded-xl shadow-2xl border backdrop-blur-md max-w-sm ${
              toast.type === 'success'
                ? 'bg-zinc-900/95 border-emerald-500/30 text-emerald-400'
                : toast.type === 'error'
                ? 'bg-zinc-900/95 border-rose-500/30 text-rose-400'
                : 'bg-zinc-900/95 border-indigo-500/30 text-indigo-400'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : toast.type === 'error' ? (
              <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0" />
            ) : (
              <Bot className="w-5 h-5 text-indigo-400 shrink-0" />
            )}
            <div className="text-xs font-bold leading-snug text-zinc-200">{toast.message}</div>
            <button
              onClick={hideToast}
              className="ml-auto hover:bg-white/5 active:bg-white/10 p-1 rounded-lg transition"
            >
              <X className="w-3.5 h-3.5 text-zinc-400 hover:text-zinc-200" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
