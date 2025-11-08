
import { GeneralInfo, KnowledgeArea, LevelDetail } from './types';

export const SEMESTERS = ['Học kì I', 'Học kì II', 'Cuối năm'];
export const SUBJECTS = ['Toán', 'Tiếng Việt', 'Khoa học', 'Lịch sử và Địa lí', 'Tin học', 'Tiếng Anh', 'Công nghệ'];
export const GRADES = ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'];
export const SCHOOL_YEARS = ['2023-2024', '2024-2025', '2025-2026', '2026-2027'];
export const TEXTBOOKS = ['Kết nối tri thức với cuộc sống', 'Chân trời sáng tạo', 'Cánh diều'];

export const initialGeneralInfo: GeneralInfo = {
  managingUnit: 'PHÒNG GD&ĐT HUYỆN AN BIÊN',
  schoolName: 'Tiểu học Thạnh Yên',
  semester: SEMESTERS[0],
  subject: SUBJECTS[0],
  grade: GRADES[4],
  schoolYear: SCHOOL_YEARS[2],
  textbook: TEXTBOOKS[0],
};

const emptyLevel: LevelDetail = {
  mcCount: 0,
  mcPoints: 0,
  essayCount: 0,
  essayPoints: 0,
};

export const initialKnowledgeArea: KnowledgeArea = {
  id: `ka_${Date.now()}`,
  name: 'Số học',
  level1: { mcCount: 0, mcPoints: 0, essayCount: 0, essayPoints: 0 },
  level2: { mcCount: 0, mcPoints: 0, essayCount: 0, essayPoints: 0 },
  level3: { mcCount: 0, mcPoints: 0, essayCount: 0, essayPoints: 0 },
};

export const newKnowledgeArea: Omit<KnowledgeArea, 'id' | 'name'> & { name: string } = {
    name: '',
    level1: { ...emptyLevel },
    level2: { ...emptyLevel },
    level3: { ...emptyLevel },
};