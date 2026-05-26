import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Topic, Exercise, StudySession, AppSettings, WeekPlan, StudyDay, PreExamChecklistItem, DailyStudyReport, HistoricalMockExam, MockExam, MockExamQuestion, MockExamMode, MistakeItem } from '../types';
import { initialTopics, initialExercises } from '../data/seedData';
import { initialWeeks, initialStudyDays } from '../data/weeksSeedData';

export const theoryQuestions = [
  { id: 'theory_1', title: 'Đánh giá Big-O vòng lặp', topic: 'Complexity Analysis', statement: 'Nêu sự khác nhau giữa O(log N) và O(sqrt(N)) về tốc độ tăng trưởng. Viết đoạn mã mẫu minh họa cho hai độ phức tạp này.', difficulty: 'easy' as const, weekId: 'week_1' },
  { id: 'theory_2', title: 'LIFO vs FIFO cài đặt nâng cao', topic: 'Basic Data Structures', statement: 'Trình bày cách cài đặt Cấu trúc dữ liệu Hàng đợi (Queue) bằng 2 Ngăn xếp (Stack) sao cho các thao tác nạp/xuất đạt độ phức tạp khấu hao (amortized) O(1).', difficulty: 'medium' as const, weekId: 'week_2' },
  { id: 'theory_3', title: 'Cơ chế giải quyết đụng độ Hash', topic: 'Hash Table', statement: 'Giải thích hiện tượng Clustering (tụ họp khối) trong Hash Table sử dụng Linear Probing và cách giải quyết bằng Double Hashing.', difficulty: 'medium' as const, weekId: 'week_5' },
  { id: 'theory_4', title: 'Cân bằng Cây BST và xoay cây', topic: 'Tree / Heap / BST', statement: 'Tại sao việc cân bằng cây nhị phân tìm kiếm lại cực kỳ quan trọng đối với các thao tác Tra cứu/Chèn/Xoá? Mô tả tóm tắt thao tác xoay đơn trong cây AVL.', difficulty: 'hard' as const, weekId: 'week_7' },
  { id: 'theory_5', title: 'Trọng số cạnh âm trong Đồ thị', topic: 'Graph / Shortest Path', statement: 'Tại sao thuật toán Dijkstra thất bại khi đồ thị có cạnh trọng số âm? Trình bày nguyên lý thuật toán Bellman-Ford để phát hiện chu trình âm.', difficulty: 'hard' as const, weekId: 'week_12' }
];

export function calculateAPlusReadiness(weeks: WeekPlan[], exercises: Exercise[], mockExams: MockExam[], mistakes: MistakeItem[]) {
  // 1. Week mastery: 30%
  const masteredWeeks = weeks.filter(w => w.status === 'mastered').length;
  const weekMasteryPct = weeks.length > 0 ? (masteredWeeks / weeks.length) : 0;
  const weekMasteryScore = weekMasteryPct * 100 * 0.30;

  // 2. Exercise mastery: 25%
  const masteredExercises = exercises.filter(e => e.status === 'mastered' || e.status === 'done' || e.status === 'Đã xong').length;
  const exerciseMasteryPct = exercises.length > 0 ? (masteredExercises / exercises.length) : 0;
  const exerciseMasteryScore = exerciseMasteryPct * 100 * 0.25;

  // 3. Confidence: 20%
  const validExercises = exercises.filter(e => e.confidenceScore !== undefined);
  const avgConfidence = validExercises.length > 0
    ? (validExercises.reduce((sum, e) => sum + (e.confidenceScore || 0), 0) / validExercises.length)
    : 50;
  const confidenceScoreVal = avgConfidence * 0.20;

  // 4. Review debt: 15%
  const debtExercisesCount = exercises.filter(e => e.needReview || e.status === 'review').length;
  const debtRatio = exercises.length > 0 ? (debtExercisesCount / exercises.length) : 0;
  const reviewDebtScore = Math.max(0, 100 - debtRatio * 200) * 0.15;

  // 5. Mock exam performance: 10%
  const submittedExams = mockExams.filter(e => e.status === 'submitted' || e.status === 'reviewed');
  const avgMockScore = submittedExams.length > 0
    ? (submittedExams.reduce((sum, e) => sum + (e.totalScore || 0), 0) / submittedExams.length)
    : 75;
  const mockExamScoreVal = avgMockScore * 0.10;

  const totalScoreVal = Math.round(weekMasteryScore + exerciseMasteryScore + confidenceScoreVal + reviewDebtScore + mockExamScoreVal);
  const finalScore = Math.min(100, Math.max(0, totalScoreVal));

  let label: "A+ Ready" | "Almost Ready" | "Need More Review" | "High Risk" = "High Risk";
  if (finalScore >= 90) label = "A+ Ready";
  else if (finalScore >= 75) label = "Almost Ready";
  else if (finalScore >= 60) label = "Need More Review";

  const topicStats: Record<string, { totalMistakes: number; lowConfCount: number }> = {};
  exercises.forEach(e => {
    const topic = e.topic || 'General';
    if (!topicStats[topic]) topicStats[topic] = { totalMistakes: 0, lowConfCount: 0 };
    if (e.confidenceScore !== undefined && e.confidenceScore < 60) topicStats[topic].lowConfCount += 1;
    if (e.needReview || e.status === 'review') topicStats[topic].totalMistakes += 1;
  });

  const highRiskTopicsList = Object.entries(topicStats)
    .map(([topic, stats]) => {
      let riskScore = stats.totalMistakes * 12 + stats.lowConfCount * 15;
      return { topic, riskScore };
    })
    .filter(item => item.riskScore > 0)
    .sort((a, b) => b.riskScore - a.riskScore)
    .map(item => item.topic);

  const top5HighRisk = highRiskTopicsList.slice(0, 5);

  const suggestions: string[] = [];
  if (debtExercisesCount > 0) {
    suggestions.push(`Rà soát và làm lại ${debtExercisesCount} bài toán bị gắn cờ "Cần ôn tập" trong mục Lỗi sai.`);
  }
  if (submittedExams.length === 0) {
    suggestions.push("Làm thử ít nhất một Đề ôn A+ 30 phút hoặc 60 để kiểm tra phản xạ phòng thi.");
  } else if (avgMockScore < 85) {
    suggestions.push("Điểm số thi thử phòng ôn luyện chưa đạt A+. Xem lại lịch sử các câu bị điểm kém.");
  }
  
  const lowConfEx = exercises.find(e => e.confidenceScore !== undefined && e.confidenceScore < 60);
  if (lowConfEx) {
    suggestions.push(`Thực hành lại thuật toán bài "${lowConfEx.title}" để nâng mức tự tin.`);
  }

  if (suggestions.length < 3) {
    suggestions.push("Luyện lại 13 mục Checklist trước thi để vá lỗ hổng lý thuyết nền tảng.");
  }

  return {
    score: finalScore,
    label,
    highRiskTopics: top5HighRisk,
    suggestions: suggestions.slice(0, 3)
  };
}

export const initialPreExamChecklist: PreExamChecklistItem[] = [
  {
    id: 'chk_1',
    task: 'Viết được mã giả stack/queue/linked list',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_2'
  },
  {
    id: 'chk_2',
    task: 'Phân tích được Big-O vòng lặp lồng nhau',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_1'
  },
  {
    id: 'chk_3',
    task: 'Vẽ được hash table chaining/linear probing',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_5'
  },
  {
    id: 'chk_4',
    task: 'Duyệt cây preorder/postorder/inorder',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_6'
  },
  {
    id: 'chk_5',
    task: 'Thao tác BST insert/delete',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_7'
  },
  {
    id: 'chk_6',
    task: 'Thao tác heap insert/remove max',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_8'
  },
  {
    id: 'chk_7',
    task: 'Viết được sort: insertion, selection, bubble, merge, quick',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_3'
  },
  {
    id: 'chk_8',
    task: 'Viết được BFS/DFS connected components',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_10'
  },
  {
    id: 'chk_9',
    task: 'Viết được BFS shortest path số cạnh',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_11'
  },
  {
    id: 'chk_10',
    task: 'Phân biệt Dijkstra, Bellman-Ford, Floyd',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_12'
  },
  {
    id: 'chk_11',
    task: 'Viết được topo sort Kahn/DFS',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_13'
  },
  {
    id: 'chk_12',
    task: 'Viết được Kruskal/Prim',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_14'
  },
  {
    id: 'chk_13',
    task: 'Viết được regex phone/string separator',
    done: false,
    confidenceScore: 0,
    note: '',
    linkedWeekId: 'week_4'
  }
];

interface DSALabStore {
  // Data States
  topics: Topic[];
  exercises: Exercise[];
  studySessions: StudySession[];
  settings: AppSettings;
  weeks: WeekPlan[];
  studyDays: StudyDay[];
  preExamChecklist: PreExamChecklistItem[];
  dailyStudyReports: DailyStudyReport[];
  mockExams: MockExam[];
  mistakes: MistakeItem[];

  // Topic CRUD Actions
  addTopic: (topic: Omit<Topic, 'id'>) => void;
  updateTopic: (id: string, updated: Partial<Topic>) => void;
  deleteTopic: (id: string) => void;

  // Exercise CRUD Actions
  addExercise: (exercise: Omit<Exercise, 'id'>) => void;
  updateExercise: (id: string, updated: Partial<Exercise>) => void;
  deleteExercise: (id: string) => void;

  // Settings Actions
  updateSettings: (settings: Partial<AppSettings>) => void;

  // Session Actions
  addStudySession: (duration: number, type: 'theory' | 'exercise' | 'simulator' | 'exam', topicsReviewed?: string[], exercisesCompleted?: string[]) => void;

  // Week Actions
  updateWeek: (id: string, updated: Partial<WeekPlan>) => void;

  // Study Day Actions
  toggleStudyTask: (dayId: string, taskId: string) => void;

  // Pre-Exam Checklist Actions
  updateChecklistItem: (id: string, updated: Partial<PreExamChecklistItem>) => void;

  // Daily Study Report Actions
  addDailyStudyReport: (report: Omit<DailyStudyReport, 'id'>) => void;
  deleteDailyStudyReport: (id: string) => void;

  // Mock Exam Actions
  addMockExam: (exam: MockExam) => void;
  updateMockExam: (id: string, updated: Partial<MockExam>) => void;
  deleteMockExam: (id: string) => void;
  createMockExam: (mode: MockExamMode) => string;
  startMockExam: (examId: string) => void;
  submitMockExam: (examId: string) => void;
  updateMockExamAnswer: (examId: string, questionId: string, answer: string) => void;
  updateMockExamScore: (examId: string, questionId: string, score: number) => void;

  // Mistake Actions
  addMistake: (mistake: Omit<MistakeItem, 'id' | 'createdAt'>) => void;
  markMistakeFixed: (mistakeId: string) => void;
  updateMistakeNote: (mistakeId: string, note: string) => void;

  // Report & Score Actions
  generateDailyReport: () => DailyStudyReport;
  updateDailyReportNote: (reportId: string, note: string) => void;
  calculateReadinessScore: () => any;

  // Toast Notifications
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;

  // Global Actions
  resetData: () => void;
  importJSON: (jsonStr: string) => boolean;
}

export const useStore = create<DSALabStore>()(
  persist(
    (set, get) => ({
      // State defaults
      topics: initialTopics,
      exercises: initialExercises,
      studySessions: [],
      settings: {
        theme: 'dark',
        dailyGoalMinutes: 30,
      },
      weeks: initialWeeks,
      studyDays: initialStudyDays,
      preExamChecklist: initialPreExamChecklist,
      dailyStudyReports: [],
      mockExams: [],
      mistakes: [],
      toast: null,
      showToast: (message, type = 'success') => {
        set({ toast: { message, type } });
      },
      hideToast: () => {
        set({ toast: null });
      },

      // Topic operations
      addTopic: (topic) => {
        const id = 'topic_' + Date.now();
        set((state) => ({
          topics: [...state.topics, { ...topic, id }],
        }));
      },
      updateTopic: (id, updated) => {
        set((state) => ({
          topics: state.topics.map((t) => (t.id === id ? { ...t, ...updated } : t)),
        }));
      },
      deleteTopic: (id) => {
        set((state) => ({
          topics: state.topics.filter((t) => t.id !== id),
          exercises: state.exercises.filter((ex) => ex.topicId !== id),
        }));
      },

      // Exercise operations
      addExercise: (exercise) => {
        const id = 'exercise_' + Date.now();
        set((state) => ({
          exercises: [...state.exercises, { ...exercise, id }],
        }));
      },
      updateExercise: (id, updated) => {
        set((state) => ({
          exercises: state.exercises.map((e) => (e.id === id ? { ...e, ...updated } : e)),
        }));
      },
      deleteExercise: (id) => {
        set((state) => ({
          exercises: state.exercises.filter((e) => e.id !== id),
        }));
      },

      // Settings
      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },

      // Study Session logging
      addStudySession: (duration, type, topicsReviewed = [], exercisesCompleted = []) => {
        const newSession: StudySession = {
          id: 'session_' + Date.now(),
          date: new Date().toISOString(),
          duration,
          type,
          topicsReviewed,
          exercisesCompleted,
        };
        set((state) => ({
          studySessions: [...state.studySessions, newSession],
        }));
      },

      // Week Actions
      updateWeek: (id, updated) => {
        set((state) => ({
          weeks: state.weeks.map((w) => (w.id === id ? { ...w, ...updated } : w)),
        }));
      },

      // Study Day Task completeness toggle
      toggleStudyTask: (dayId, taskId) => {
        set((state) => ({
          studyDays: state.studyDays.map((d) => {
            if (d.id !== dayId) return d;
            return {
              ...d,
              tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            };
          }),
        }));
      },

      // Pre-Exam Checklist Actions
      updateChecklistItem: (id, updated) => {
        set((state) => ({
          preExamChecklist: (state.preExamChecklist || initialPreExamChecklist).map((item) =>
            item.id === id ? { ...item, ...updated } : item
          ),
        }));
      },

      // Daily Study Report Actions
      addDailyStudyReport: (report) => {
        const id = 'report_' + Date.now();
        set((state) => ({
          dailyStudyReports: [...(state.dailyStudyReports || []), { ...report, id }],
        }));
      },
      deleteDailyStudyReport: (id) => {
        set((state) => ({
          dailyStudyReports: (state.dailyStudyReports || []).filter((r) => r.id !== id),
        }));
      },

      // Mock Exam Actions
      addMockExam: (exam) => {
        set((state) => ({
          mockExams: [...(state.mockExams || []), exam],
        }));
      },
      updateMockExam: (id, updated) => {
        set((state) => ({
          mockExams: (state.mockExams || []).map((exam) =>
            exam.id === id ? { ...exam, ...updated } : exam
          ),
        }));
      },
      deleteMockExam: (id) => {
        set((state) => ({
          mockExams: (state.mockExams || []).filter((exam) => exam.id !== id),
        }));
      },
      createMockExam: (mode) => {
        const id = 'exam_' + Date.now();
        const createdDate = new Date().toISOString();
        
        let exercisesCount = 3;
        let theoryCount = 1;
        let durationMinutes = 30;
        let titleMode = "30 Phút Sàng Lọc";
        if (mode === "60m") {
          exercisesCount = 5;
          theoryCount = 1;
          durationMinutes = 60;
          titleMode = "60 Phút Thực Chiến";
        } else if (mode === "full-review") {
          exercisesCount = 10;
          theoryCount = 2;
          durationMinutes = 120;
          titleMode = "Full Review Toàn Bản";
        }

        const exercises = get().exercises;
        const weeks = get().weeks;

        const sectionCategories = {
          "complexity": (e: Exercise) => e.weekId === 'week_1' || e.topic?.toLowerCase().includes('big-o') || e.tags?.includes('complexity') || e.topic?.toLowerCase().includes('độ phức tạp'),
          "basic-ds": (e: Exercise) => ['week_2', 'week_5'].includes(e.weekId || '') || e.topic?.toLowerCase().includes('list') || e.topic?.toLowerCase().includes('stack') || e.topic?.toLowerCase().includes('queue') || e.topic?.toLowerCase().includes('hàng đợi') || e.topic?.toLowerCase().includes('băm'),
          "tree": (e: Exercise) => ['week_6', 'week_7', 'week_8'].includes(e.weekId || '') || e.topic?.toLowerCase().includes('tree') || e.topic?.toLowerCase().includes('heap') || e.topic?.toLowerCase().includes('bst') || e.topic?.toLowerCase().includes('cây'),
          "sorting-recursion-dp": (e: Exercise) => ['week_3', 'week_9'].includes(e.weekId || '') || e.topic?.toLowerCase().includes('sort') || e.topic?.toLowerCase().includes('recursive') || e.topic?.toLowerCase().includes('dynamic') || e.topic?.toLowerCase().includes('dp') || e.topic?.toLowerCase().includes('quy hoạch') || e.topic?.toLowerCase().includes('sắp xếp'),
          "graph": (e: Exercise) => ['week_10', 'week_11', 'week_12', 'week_13', 'week_14'].includes(e.weekId || '') || e.topic?.toLowerCase().includes('graph') || e.topic?.toLowerCase().includes('đồ thị') || e.topic?.toLowerCase().includes('shortest') || e.topic?.toLowerCase().includes('mst') || e.topic?.toLowerCase().includes('topo') || e.topic?.toLowerCase().includes('kruskal') || e.topic?.toLowerCase().includes('dijkstra'),
          "regex-string": (e: Exercise) => e.weekId === 'week_4' || e.topic?.toLowerCase().includes('regex') || e.topic?.toLowerCase().includes('string') || e.topic?.toLowerCase().includes('chuỗi')
        };

        const scoreExerciseForExamSelection = (exercise: Exercise, ws: WeekPlan[]) => {
          let score = 0;
          if (exercise.needReview) score += 1000;
          if (exercise.confidenceScore !== undefined && exercise.confidenceScore < 60) score += 500;
          if (exercise.status === 'review') score += 200;
          const attempts = exercise.attemptCount || 0;
          score += Math.max(0, 100 - attempts * 10);
          const week = ws.find(w => w.id === exercise.weekId);
          if (week && week.status !== 'mastered') score += 50;
          return score;
        };

        const allSectionsKeys: Array<keyof typeof sectionCategories> = ["complexity", "basic-ds", "tree", "sorting-recursion-dp", "graph", "regex-string"];
        
        let selectedSections: Array<keyof typeof sectionCategories> = [];
        if (mode === "30m") {
          selectedSections = ["complexity", "basic-ds", "sorting-recursion-dp"];
        } else if (mode === "60m") {
          selectedSections = ["complexity", "basic-ds", "tree", "sorting-recursion-dp", "graph"];
        } else {
          selectedSections = [...allSectionsKeys, "basic-ds", "tree", "sorting-recursion-dp", "graph"];
        }

        const questionsList: MockExamQuestion[] = [];
        let quesIdx = 1;

        selectedSections.forEach((sec) => {
          const filterFn = sectionCategories[sec];
          const candidates = exercises.filter(filterFn);
          
          if (candidates.length > 0) {
            const scored = candidates.map(c => ({
              exercise: c,
              score: scoreExerciseForExamSelection(c, weeks)
            })).sort((a, b) => b.score - a.score);
            
            const picked = scored.find(item => !questionsList.some(q => q.exerciseId === item.exercise.id)) || scored[0];
            const ex = picked.exercise;
            
            questionsList.push({
              id: `q_${Date.now()}_${quesIdx++}`,
              exerciseId: ex.id,
              weekId: ex.weekId || 'week_1',
              title: ex.title,
              topic: ex.topic || 'Tổng hợp',
              difficulty: ex.difficulty === 'Khó' || ex.difficulty === 'hard' ? 'hard' : ex.difficulty === 'Trung bình' || ex.difficulty === 'medium' ? 'medium' : ex.difficulty === 'a-plus' ? 'a-plus' : 'easy',
              section: sec,
              userAnswer: '',
              selfScore: undefined,
              isCorrect: undefined,
              note: ''
            });
          } else {
            const fallbackEx = exercises.find(e => !questionsList.some(q => q.exerciseId === e.id)) || exercises[0];
            if (fallbackEx) {
              questionsList.push({
                id: `q_${Date.now()}_${quesIdx++}`,
                exerciseId: fallbackEx.id,
                weekId: fallbackEx.weekId || 'week_1',
                title: fallbackEx.title,
                topic: fallbackEx.topic || 'Tổng hợp',
                difficulty: fallbackEx.difficulty === 'Khó' || fallbackEx.difficulty === 'hard' ? 'hard' : 'medium',
                section: sec,
                userAnswer: '',
                selfScore: undefined,
                isCorrect: undefined,
                note: ''
              });
            }
          }
        });

        const shuffledTheory = [...theoryQuestions].sort(() => 0.5 - Math.random());
        for (let i = 0; i < Math.min(theoryCount, shuffledTheory.length); i++) {
          const th = shuffledTheory[i];
          questionsList.push({
            id: `q_${Date.now()}_${quesIdx++}`,
            exerciseId: th.id,
            weekId: th.weekId,
            title: th.title,
            topic: th.topic,
            difficulty: th.difficulty,
            section: "theory",
            userAnswer: '',
            selfScore: undefined,
            isCorrect: undefined,
            note: th.statement
          });
        }

        const newExam: MockExam = {
          id,
          title: `Đề Thi Thử A+ - ${titleMode} #${get().mockExams.length + 1}`,
          mode,
          durationMinutes,
          questions: questionsList,
          status: "draft",
          weakTopics: [],
          createdAt: createdDate
        };

        set((state) => ({
          mockExams: [...state.mockExams, newExam]
        }));

        return id;
      },
      startMockExam: (examId) => {
        set((state) => ({
          mockExams: state.mockExams.map((exam) =>
            exam.id === examId ? { ...exam, status: "doing", startedAt: new Date().toISOString() } : exam
          )
        }));
      },
      submitMockExam: (examId) => {
        set((state) => ({
          mockExams: state.mockExams.map((exam) =>
            exam.id === examId ? { ...exam, status: "submitted", submittedAt: new Date().toISOString() } : exam
          )
        }));
      },
      updateMockExamAnswer: (examId, questionId, answer) => {
        set((state) => ({
          mockExams: state.mockExams.map((exam) => {
            if (exam.id !== examId) return exam;
            return {
              ...exam,
              questions: exam.questions.map((q) => q.id === questionId ? { ...q, userAnswer: answer } : q)
            };
          })
        }));
      },
      updateMockExamScore: (examId, questionId, score) => {
        set((state) => {
          const updatedExams = state.mockExams.map((exam) => {
            if (exam.id !== examId) return exam;
            
            const updatedQuestions = exam.questions.map((q) => {
              if (q.id !== questionId) return q;
              
              const isTheory = q.section === "theory";
              setTimeout(() => {
                if (!isTheory) {
                  const currentEx = get().exercises.find(e => e.id === q.exerciseId);
                  if (score < 7) {
                    get().updateExercise(q.exerciseId, { needReview: true });
                    get().addMistake({
                      exerciseId: q.exerciseId,
                      weekId: q.weekId,
                      topic: q.topic,
                      title: q.title,
                      mistakeText: `Làm sai trong kì thi thử ${exam.title} (Chấm điểm: ${score}/10). Lời giải: ${q.userAnswer}. Cần rà soát gấp!`,
                      source: "mock-exam",
                      severity: score < 5 ? "high" : "medium",
                      fixed: false,
                      note: ""
                    });
                  } else if (score >= 8 && currentEx) {
                    const nextConf = Math.min(100, (currentEx.confidenceScore || 50) + 15);
                    get().updateExercise(q.exerciseId, {
                      confidenceScore: nextConf,
                      status: nextConf >= 80 ? 'mastered' : currentEx.status
                    });
                  }
                }
              }, 10);

              return { ...q, selfScore: score, isCorrect: score >= 7 };
            });

            const targetQuestion = exam.questions.find(q => q.id === questionId);
            const weakTopics = Array.from(new Set([
              ...exam.weakTopics,
              ...(score < 6 && targetQuestion ? [targetQuestion.topic] : [])
            ])).filter(Boolean);

            const gradedQuestions = updatedQuestions.filter(q => q.selfScore !== undefined);
            const totalScore = gradedQuestions.length > 0
              ? Math.round((gradedQuestions.reduce((sum, q) => sum + (q.selfScore || 0), 0) / gradedQuestions.length) * 10)
              : 0;

            const isFullyGraded = gradedQuestions.length === exam.questions.length;

            return {
              ...exam,
              questions: updatedQuestions,
              weakTopics,
              totalScore,
              status: isFullyGraded ? "reviewed" : exam.status
            };
          });

          return { mockExams: updatedExams };
        });
      },

      // Mistake Actions
      addMistake: (mistake) => {
        const id = 'mistake_' + Date.now();
        const createdAt = new Date().toISOString();
        set((state) => ({
          mistakes: [...(state.mistakes || []), { ...mistake, id, createdAt }]
        }));
      },
      markMistakeFixed: (mistakeId) => {
        set((state) => {
          const updatedMistakes = (state.mistakes || []).map((m) => {
            if (m.id === mistakeId) {
              if (m.exerciseId) {
                setTimeout(() => {
                  const currentEx = get().exercises.find(e => e.id === m.exerciseId);
                  if (currentEx) {
                    const nextConf = Math.max(70, currentEx.confidenceScore || 50);
                    get().updateExercise(m.exerciseId, {
                      needReview: false,
                      confidenceScore: nextConf,
                      status: nextConf >= 80 ? 'mastered' : currentEx.status
                    });
                  }
                }, 10);
              }
              return { ...m, fixed: true, fixedAt: new Date().toISOString() };
            }
            return m;
          });
          return { mistakes: updatedMistakes };
        });
      },
      updateMistakeNote: (mistakeId, note) => {
        set((state) => ({
          mistakes: (state.mistakes || []).map((m) =>
            m.id === mistakeId ? { ...m, note } : m
          )
        }));
      },

      // Study Report integration
      generateDailyReport: () => {
        const todayStr = new Date().toISOString().split('T')[0];
        
        const todaySessions = get().studySessions.filter(s => s.date.startsWith(todayStr));
        const totalMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);

        const attemptedEx = get().exercises.filter(e => e.lastAttemptAt && e.lastAttemptAt.startsWith(todayStr));
        const exercisesAttempted = attemptedEx.length;

        const masteredEx = attemptedEx.filter(e => e.status === 'mastered');
        const exercisesMastered = masteredEx.length;

        const todayMistakes = (get().mistakes || []).filter(m => m.createdAt.startsWith(todayStr));
        const mistakesAdded = todayMistakes.length;
        const mistakesFixed = (get().mistakes || []).filter(m => m.fixed && m.fixedAt && m.fixedAt.startsWith(todayStr)).length;

        const completedExams = get().mockExams.filter(e => (e.status === 'submitted' || e.status === 'reviewed') && e.submittedAt && e.submittedAt.startsWith(todayStr));
        const mockExamsCompleted = completedExams.length;

        const weeksReviewed = get().weeks.filter(w => w.lastReviewedAt && w.lastReviewedAt.startsWith(todayStr)).map(w => w.id);

        const weakTopicsSet = new Set<string>();
        get().exercises.forEach(e => {
          if ((e.confidenceScore !== undefined && e.confidenceScore < 60) || e.needReview) {
            weakTopicsSet.add(e.topic || 'Chung');
          }
        });
        const weakestTopics = Array.from(weakTopicsSet).slice(0, 5);

        const suggestions: string[] = [];
        const readiness = calculateAPlusReadiness(get().weeks, get().exercises, get().mockExams, get().mistakes || []);
        if (readiness.highRiskTopics.length > 0) {
          suggestions.push(`Tập trung xử lý lỗ hổng các chủ đề: ${readiness.highRiskTopics.slice(0, 2).join(', ')}.`);
        }
        suggestions.push("Thử sức thêm 1 đề ôn tập A+ mới để gia tăng năng lực cọ sát áp lực thời gian.");
        suggestions.push("Checklist lại 13 mục nội dung thi rà cây nhị phân, Hash Table để làm chủ lý thuyết.");

        const reportId = 'report_' + Date.now();
        const newReport: DailyStudyReport = {
          id: reportId,
          date: new Date().toISOString(),
          totalMinutes,
          exercisesAttempted,
          exercisesMastered,
          mistakesAdded,
          mistakesFixed,
          mockExamsCompleted,
          weeksReviewed,
          weakestTopics,
          tomorrowSuggestions: suggestions,
          note: '',
          createdAt: new Date().toISOString()
        };

        set(state => ({
          dailyStudyReports: [...(state.dailyStudyReports || []), newReport]
        }));

        return newReport;
      },
      updateDailyReportNote: (reportId, note) => {
        set((state) => ({
          dailyStudyReports: (state.dailyStudyReports || []).map((r) =>
            r.id === reportId ? { ...r, note } : r
          )
        }));
      },
      calculateReadinessScore: () => {
        return calculateAPlusReadiness(get().weeks, get().exercises, get().mockExams, get().mistakes || []);
      },

      addQuestionToReview: (exerciseId) => {
        get().updateExercise(exerciseId, { needReview: true });
      },

      // Reset to seed defaults
      resetData: () => {
        set({
          topics: initialTopics,
          exercises: initialExercises,
          studySessions: [],
          settings: {
            theme: 'dark',
            dailyGoalMinutes: 30,
          },
          weeks: initialWeeks,
          studyDays: initialStudyDays,
          preExamChecklist: initialPreExamChecklist,
          dailyStudyReports: [],
          mockExams: [],
          mistakes: [],
        });
      },

      // Import database from JSON string
      importJSON: (jsonStr) => {
        try {
          const parsed = JSON.parse(jsonStr);
          const updatedState: any = {};
          if (Array.isArray(parsed.weeks)) updatedState.weeks = parsed.weeks;
          if (Array.isArray(parsed.studyDays)) updatedState.studyDays = parsed.studyDays;
          if (Array.isArray(parsed.topics)) updatedState.topics = parsed.topics;
          if (Array.isArray(parsed.exercises)) updatedState.exercises = parsed.exercises;
          if (Array.isArray(parsed.studySessions)) updatedState.studySessions = parsed.studySessions;
          if (Array.isArray(parsed.preExamChecklist)) updatedState.preExamChecklist = parsed.preExamChecklist;
          if (Array.isArray(parsed.dailyStudyReports)) updatedState.dailyStudyReports = parsed.dailyStudyReports;
          if (Array.isArray(parsed.mockExams)) updatedState.mockExams = parsed.mockExams;
          if (Array.isArray(parsed.mistakes)) updatedState.mistakes = parsed.mistakes;
          if (parsed.settings) updatedState.settings = { ...get().settings, ...parsed.settings };

          set(updatedState);
          return true;
        } catch (e) {
          console.error('Lỗi phân tích JSON khi import:', e);
          return false;
        }
      },
    }),
    {
      name: 'dsa-personal-lab-storage', // Key for localStorage
      partialize: (state) => {
        const { toast, ...rest } = state;
        return rest;
      }
    }
  )
);

