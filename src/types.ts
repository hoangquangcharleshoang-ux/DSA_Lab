export interface Complexity {
  time: string;
  space: string;
}

export interface Topic {
  id: string;
  name: string;
  category: string; // e.g. 'Cấu trúc dữ liệu', 'Đồ thị', 'Sắp xếp', 'Quy hoạch động', 'Tìm kiếm', 'Cơ bản'
  theory: string;
  pseudocode: string;
  cppCode: string;
  complexity: Complexity;
  commonMistakes: string[];
  confidence: number; // 1 to 5
  needReview: boolean;
}

export type Difficulty = 'Dễ' | 'Trung bình' | 'Khó' | 'easy' | 'medium' | 'hard' | 'a-plus';
export type ExerciseStatus = 'Chưa làm' | 'Đang làm' | 'Đã xong' | 'todo' | 'doing' | 'done' | 'review' | 'mastered';

export interface Exercise {
  id: string;
  weekId?: string; // e.g. "week_2", "week_3", ..., "week_15"
  title: string;
  topic?: string; // e.g. "Array", "Linked List", etc.
  source?: string; // e.g. "Sách bài tập", "LeetCode", etc.
  difficulty: Difficulty;
  status: ExerciseStatus;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  sampleInput: string;
  sampleOutput: string;
  constraints?: string;
  idea: string;
  pseudocode: string;
  cppCode: string;
  testCases?: { input: string; expectedOutput: string; note: string }[];
  complexity: Complexity;
  commonMistakes: string[];
  personalMistakes?: string[];
  attemptCount?: number;
  lastAttemptAt?: string;
  confidenceScore?: number; // 0 to 100
  tags?: string[];
  checklist?: {
    understand: boolean;
    knowIo: boolean;
    writeIdea: boolean;
    writePseudocode: boolean;
    writeCpp: boolean;
    analyzeComplexity: boolean;
    knowCommonMistakes: boolean;
  };
  // Supporting previous types for backwards compatibility
  topicId?: string;
  needReview?: boolean;
  userNotes?: string;
}

export interface AlgorithmStep {
  id: string;
  description: string;
  pseudocodeLine: number; // 0-indexed line pointer in pseudocode
  variables: Record<string, string | number | boolean | any>;
  dataState: any; // array, graph representation, etc.
  highlights: number[]; // indices to highlight
  explanation: string;
  complexityNote?: string;
}

export interface StudySession {
  id: string;
  date: string;
  duration: number; // minutes
  type: 'theory' | 'exercise' | 'simulator' | 'exam';
  topicsReviewed?: string[];
  exercisesCompleted?: string[];
}

export interface AppSettings {
  theme: 'dark' | 'light';
  dailyGoalMinutes: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface WeekPlan {
  id: string;
  title: string;
  topics: string[];
  theorySummary: string;
  pseudocodeList: { title: string; code: string }[];
  exerciseList: {
    id: string;
    title: string;
    difficulty: 'Dễ' | 'Trung bình' | 'Khó';
    statement: string;
    sampleInput?: string;
    sampleOutput?: string;
    idea?: string;
    code?: string;
  }[];
  mustKnowChecklist: { id: string; task: string; done: boolean }[];
  aPlusChecklist: { id: string; task: string; done: boolean }[];
  status: 'not-started' | 'learning' | 'review' | 'mastered';
  confidenceScore: number; // 0 to 100
  estimatedMinutes: number;
  lastReviewedAt?: string;
  needReview: boolean;
  notes?: string;
  mistakes?: string;
}

export interface StudyTask {
  id: string;
  taskText: string;
  type: 'theory' | 'pseudocode' | 'practice' | 'review' | 'exam';
  done: boolean;
  weekId?: string;
}

export interface StudyDay {
  id: string;
  dayNumber: number;
  title: string;
  focusWeeks: string[];
  tasks: StudyTask[];
}

export interface PreExamChecklistItem {
  id: string;
  task: string;
  done: boolean;
  confidenceScore: number; // 0 to 100
  note: string;
  linkedWeekId?: string;
  linkedExercises?: string[];
}

export type MockExamMode = "30m" | "60m" | "full-review";

export type MockExamQuestion = {
  id: string;
  exerciseId: string;
  weekId: string;
  title: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard" | "a-plus";
  section:
    | "complexity"
    | "basic-ds"
    | "tree"
    | "sorting-recursion-dp"
    | "graph"
    | "regex-string"
    | "theory";
  userAnswer?: string;
  selfScore?: number;
  isCorrect?: boolean;
  note?: string;
};

export type MockExam = {
  id: string;
  title: string;
  mode: MockExamMode;
  durationMinutes: number;
  questions: MockExamQuestion[];
  startedAt?: string;
  submittedAt?: string;
  status: "draft" | "doing" | "submitted" | "reviewed";
  totalScore?: number;
  weakTopics: string[];
  createdAt: string;
};

export type MistakeItem = {
  id: string;
  exerciseId?: string;
  weekId?: string;
  topic: string;
  title: string;
  mistakeText: string;
  source: "common" | "personal" | "mock-exam" | "system";
  severity: "low" | "medium" | "high";
  fixed: boolean;
  note?: string;
  createdAt: string;
  fixedAt?: string;
};

export type DailyStudyReport = {
  id: string;
  date: string;
  totalMinutes: number;
  exercisesAttempted: number;
  exercisesMastered: number;
  mistakesAdded: number;
  mistakesFixed: number;
  mockExamsCompleted: number;
  weeksReviewed: string[];
  weakestTopics: string[];
  tomorrowSuggestions: string[];
  note?: string;
  createdAt: string;
};

// For backward compatibility alias
export type HistoricalMockExam = MockExam;



