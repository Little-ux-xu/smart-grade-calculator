import React, { useRef } from 'react';
import { Student } from '../types';
import { Users, Upload, Trash2, Download, Plus, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { convertGradeToNumber, calculateWeightedAverage } from '../utils/calculations';

interface StudentManagerProps {
  students: Student[];
  currentStudentId: string | null;
  onSelectStudent: (id: string) => void;
  onImportStudents: (students: Student[]) => void;
  onClearAll: () => void;
  onAddStudent: () => void;
}

export const StudentManager: React.FC<StudentManagerProps> = ({
  students,
  currentStudentId,
  onSelectStudent,
  onImportStudents,
  onClearAll,
  onAddStudent,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];
          processMatrixData(data);
      } catch (error) {
          alert("文件解析失败，请确保Excel文件格式正确");
      }
    };
    reader.readAsBinaryString(file);
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const processMatrixData = (rows: any[][]) => {
    // 1. Find header row
    let headerRowIdx = -1;
    let headers: string[] = [];

    for (let i = 0; i < Math.min(rows.length, 20); i++) {
      const rowStr = rows[i].map(c => String(c).toLowerCase()).join(' ');
      if ((rowStr.includes('学号') || rowStr.includes('id')) && (rowStr.includes('姓名') || rowStr.includes('name'))) {
        headerRowIdx = i;
        headers = rows[i].map(h => String(h || '').trim());
        break;
      }
    }

    if (headerRowIdx === -1) {
      alert("格式错误：未在Excel前20行中找到包含'姓名'和'学号'的表头。");
      return;
    }

    // 2. Identify columns
    let nameIdx = -1;
    let idIdx = -1;
    const courseIndices: { idx: number; name: string }[] = [];

    headers.forEach((header, idx) => {
      const h = header.toLowerCase();
      if (h.includes('姓名') || h === 'name' || h === 'student name') nameIdx = idx;
      else if (h.includes('学号') || h.includes('id') || h === 'student_id') idIdx = idx;
      else if (header && !h.includes('序号') && !h.includes('平均') && !h.includes('gpa') && !h.includes('排名')) {
        courseIndices.push({ idx, name: header });
      }
    });

    if (nameIdx === -1 || idIdx === -1) {
      alert("数据缺失：无法识别姓名或学号列");
      return;
    }

    // 3. Parse rows
    const newStudents: Student[] = [];
    
    for (let i = headerRowIdx + 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row[nameIdx] && !row[idIdx]) continue;

      const studentName = String(row[nameIdx] || '').trim();
      const studentId = String(row[idIdx] || '').trim();
      const courses = [];

      for (const courseCol of courseIndices) {
        const rawGrade = row[courseCol.idx];
        if (rawGrade !== undefined && rawGrade !== null && rawGrade !== '') {
          const grade = convertGradeToNumber(rawGrade);
          if (grade !== null) {
            courses.push({
              id: crypto.randomUUID(),
              name: courseCol.name,
              grade,
              credit: 1, 
              weighted: grade * 1 
            });
          }
        }
      }

      if (studentName || studentId) {
        newStudents.push({
          id: crypto.randomUUID(),
          name: studentName,
          studentId: studentId,
          courses
        });
      }
    }

    onImportStudents(newStudents);
  };

  const handleExport = () => {
    if (students.length === 0) {
        alert("没有数据可供导出");
        return;
    }

    const courseNames = new Set<string>();
    students.forEach(s => s.courses.forEach(c => courseNames.add(c.name)));
    const sortedCourses = Array.from(courseNames).sort();

    const rankedStudents = students.map(s => ({
      ...s,
      calculatedAvg: calculateWeightedAverage(s.courses)
    })).sort((a, b) => b.calculatedAvg - a.calculatedAvg);

    const data = rankedStudents.map((s, index) => {
      const row: any = {
        '排名': index + 1,
        '学号': s.studentId,
        '姓名': s.name,
        '加权平均分': Number(s.calculatedAvg.toFixed(2))
      };
      
      sortedCourses.forEach(cName => {
        const course = s.courses.find(c => c.name === cName);
        row[cName] = course ? course.grade : '';
      });
      return row;
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "成绩排名");
    XLSX.writeFile(wb, "学生成绩加权排名.xlsx");
    alert("导出成功");
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
        <h2 className="font-semibold text-slate-800 flex items-center gap-2">
          <Users className="w-4 h-4" /> 学生管理
        </h2>
        <button 
            onClick={onClearAll}
            className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors"
            title="清空所有数据"
        >
            重置系统
        </button>
      </div>
      
      <div className="p-4 space-y-4 flex-1 overflow-y-auto flex flex-col">
        {/* Actions Area */}
        <div className="grid grid-cols-1 gap-3">
          <button 
            onClick={onAddStudent}
            className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" /> 手动添加学生
          </button>

          <div className="grid grid-cols-2 gap-2">
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept=".xlsx,.xls" 
                className="hidden" 
            />
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors"
            >
                <FileSpreadsheet className="w-4 h-4 text-green-600" /> 导入Excel
            </button>
            <button 
                onClick={handleExport}
                className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors"
            >
                <Download className="w-4 h-4 text-slate-500" /> 导出排名
            </button>
          </div>
        </div>

        <div className="border-t border-slate-100 my-2"></div>

        {/* List Area */}
        <div className="space-y-1 flex-1">
          {students.length === 0 && (
            <div className="text-center py-8">
                <div className="bg-slate-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 text-slate-400">
                    <Users className="w-6 h-6" />
                </div>
                <p className="text-slate-500 text-sm">暂无学生数据</p>
                <p className="text-xs text-slate-400 mt-1">请添加或导入</p>
            </div>
          )}
          {students.map(student => (
            <button
              key={student.id}
              onClick={() => onSelectStudent(student.id)}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm transition-all border ${
                currentStudentId === student.id 
                  ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm' 
                  : 'bg-white border-transparent hover:bg-slate-50 text-slate-700 hover:border-slate-200'
              }`}
            >
              <div className="flex justify-between items-center">
                  <span className="font-semibold truncate">{student.name || '未命名'}</span>
                  {student.courses.length > 0 && (
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full">
                          {student.courses.length} 门课
                      </span>
                  )}
              </div>
              <div className="text-xs opacity-70 mt-0.5 truncate">{student.studentId || '暂无学号'}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
