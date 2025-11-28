import React, { useState, useEffect, useMemo } from 'react';
import { Student, CreditMap } from './types';
import { StudentManager } from './components/StudentManager';
import { Dashboard } from './components/Dashboard';
import { CreditSettings } from './components/CreditSettings';
import { applyCreditsToCourses } from './utils/calculations';
import { Calculator } from 'lucide-react';

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [currentStudentId, setCurrentStudentId] = useState<string | null>(null);
  const [creditMap, setCreditMap] = useState<CreditMap>({});
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [defaultCredit, setDefaultCredit] = useState(1);

  // Calculate unique course names for settings
  const allCourseNames = useMemo(() => {
    const names = new Set<string>();
    students.forEach(s => s.courses.forEach(c => names.add(c.name)));
    return Array.from(names).sort();
  }, [students]);

  // Initialize
  useEffect(() => {
    if (students.length === 0) {
      const newStudent: Student = {
        id: crypto.randomUUID(),
        name: '',
        studentId: '',
        courses: []
      };
      setStudents([newStudent]);
      setCurrentStudentId(newStudent.id);
    }
  }, [students.length]);

  const currentStudent = students.find(s => s.id === currentStudentId) || students[0];

  const handleImportStudents = (newStudents: Student[]) => {
    const processedStudents = newStudents.map(s => ({
      ...s,
      courses: applyCreditsToCourses(s.courses, creditMap, defaultCredit)
    }));

    setStudents(prev => [...prev, ...processedStudents]);
    if (processedStudents.length > 0) {
      setCurrentStudentId(processedStudents[0].id);
      alert(`成功导入 ${processedStudents.length} 名学生数据`);
    } else {
      alert('未检测到有效的学生数据');
    }
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    const processed = {
        ...updatedStudent,
        courses: applyCreditsToCourses(updatedStudent.courses, creditMap, defaultCredit)
    };

    setStudents(prev => prev.map(s => s.id === processed.id ? processed : s));
  };

  const handleUpdateCredits = (newMap: CreditMap, newDefault: number) => {
    setCreditMap(newMap);
    setDefaultCredit(newDefault);
    setStudents(prev => prev.map(s => ({
      ...s,
      courses: applyCreditsToCourses(s.courses, newMap, newDefault)
    })));
    alert('全局学分设置已保存');
  };

  const handleAddStudent = () => {
    const newStudent: Student = {
        id: crypto.randomUUID(),
        name: `学生 ${students.length + 1}`,
        studentId: '',
        courses: []
      };
      setStudents(prev => [...prev, newStudent]);
      setCurrentStudentId(newStudent.id);
  };

  const handleResetSystem = () => {
      if (window.confirm("确定要重置系统吗？这将永久清除所有学生数据、课程信息和学分设置，操作无法撤销。")) {
        setStudents([]);
        setCreditMap({});
        // The useEffect will handle re-initializing one empty student
        alert('系统已重置');
      }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Calculator className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
            智能加权平均分计算器
          </h1>
        </div>
        <div className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
           当前学生总数: <span className="font-semibold text-slate-800">{students.length}</span>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 p-4 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 max-w-[1600px] mx-auto w-full">
        
        {/* Left Sidebar: Student List */}
        <aside className="md:col-span-3 lg:col-span-2 min-h-[400px]">
          <StudentManager 
            students={students}
            currentStudentId={currentStudentId}
            onSelectStudent={setCurrentStudentId}
            onImportStudents={handleImportStudents}
            onClearAll={handleResetSystem}
            onAddStudent={handleAddStudent}
          />
        </aside>

        {/* Center: Calculator Dashboard */}
        <section className="md:col-span-9 lg:col-span-10">
          {currentStudent && (
            <Dashboard 
              student={currentStudent}
              onUpdateStudent={handleUpdateStudent}
              openCreditSettings={() => setIsCreditModalOpen(true)}
            />
          )}
        </section>
      </main>

      <CreditSettings 
        isOpen={isCreditModalOpen}
        onClose={() => setIsCreditModalOpen(false)}
        creditMap={creditMap}
        onUpdateCredits={handleUpdateCredits}
        allCourseNames={allCourseNames}
      />
    </div>
  );
}
