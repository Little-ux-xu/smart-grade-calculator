export interface Course {
  id: string;
  name: string;
  grade: number;
  credit: number;
  weighted: number;
}

export interface Student {
  id: string; // Unique UUID
  studentId: string; // School ID
  name: string;
  courses: Course[];
}

export interface CreditMap {
  [courseName: string]: number;
}

export interface CalculationResult {
  totalCredits: number;
  weightedAverage: number;
  courseCount: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}