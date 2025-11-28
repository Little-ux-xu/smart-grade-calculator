import { Course, CreditMap } from '../types';

export const calculateWeightedAverage = (courses: Course[]): number => {
  if (courses.length === 0) return 0;

  const totalWeighted = courses.reduce((sum, course) => sum + (course.grade * course.credit), 0);
  const totalCredits = courses.reduce((sum, course) => sum + course.credit, 0);

  return totalCredits === 0 ? 0 : totalWeighted / totalCredits;
};

export const convertGradeToNumber = (gradeStr: string | number): number | null => {
  if (typeof gradeStr === 'number') return gradeStr;
  
  const str = gradeStr.trim();
  
  // Numeric check
  if (!isNaN(parseFloat(str))) {
    return parseFloat(str);
  }

  // Chinese Grade Mapping
  if (str.includes('优秀')) return 95;
  if (str.includes('良好')) return 85;
  if (str.includes('中等')) return 75;
  if (str.includes('及格') || str.includes('合格')) return 70; // '合格' usually mapped to passing
  if (str.includes('不及格') || str.includes('不合格')) return 50;
  
  return null;
};

export const applyCreditsToCourses = (courses: Course[], creditMap: CreditMap, defaultCredit: number = 1): Course[] => {
  return courses.map(course => {
    const credit = creditMap[course.name] || course.credit || defaultCredit;
    return {
      ...course,
      credit: credit,
      weighted: course.grade * credit
    };
  });
};