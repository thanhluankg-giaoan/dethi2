export interface GeneralInfo {
  managingUnit: string;
  schoolName: string;
  semester: string;
  subject: string;
  grade: string;
  schoolYear: string;
  textbook: string;
}

export interface LevelDetail {
  mcCount: number;
  mcPoints: number;
  essayCount: number;
  essayPoints: number;
}

export interface KnowledgeArea {
  id: string;
  name: string;
  level1: LevelDetail;
  level2: LevelDetail;
  level3: LevelDetail;
}

export interface MatrixRow {
  knowledgeArea: string;
  level1_mc_count: number;
  level1_mc_points: number;
  level1_essay_count: number;
  level1_essay_points: number;
  level2_mc_count: number;
  level2_mc_points: number;
  level2_essay_count: number;
  level2_essay_points: number;
  level3_mc_count: number;
  level3_mc_points: number;
  level3_essay_count: number;
  level3_essay_points: number;
  total_questions: number;
  total_points: number;
}

export interface MatrixTotals {
  total_mc_count: number;
  total_essay_count: number;
  total_level1_mc_count: number;
  total_level1_essay_count: number;
  total_level2_mc_count: number;
  total_level2_essay_count: number;
  total_level3_mc_count: number;
  total_level3_essay_count: number;
  total_level1_points: number;
  total_level2_points: number;
  total_level3_points: number;
  total_questions: number;
  total_points: number;
}

export interface ExamMatrix {
  rows: MatrixRow[];
  totals: MatrixTotals;
}

export interface ExamQuestion {
  type: 'multiple_choice' | 'essay';
  level: 1 | 2 | 3;
  question: string;
  options?: string[];
  answer?: string;
}

export interface ExamSection {
  knowledgeArea: string;
  readingPassage?: string;
  readingPassageTitle?: string;
  readingPassageAuthor?: string;
  questions: ExamQuestion[];
}

export interface GeneratedData {
  matrix: ExamMatrix;
  exam: ExamSection[];
}