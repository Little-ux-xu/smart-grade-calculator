import React, { useState, useMemo } from 'react';
import { Student, Course } from '../types';
import { calculateWeightedAverage } from '../utils/calculations';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, Trash2, GraduationCap, BookOpen, AlertCircle, Save, Eraser } from 'lucide-react';

interface DashboardProps {
  student: Student;
  onUpdateStudent: (updatedStudent: Student) => void;
  openCreditSettings: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
    student, 
    onUpdateStudent, 
    openCreditSettings,
}) => {
  // New Course State
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseGrade, setNewCourseGrade] = useState('');
  const [newCourseCredit, setNewCourseCredit] = useState('1');

  // Computed Stats
  const weightedAvg = useMemo(() => calculateWeightedAverage(student.courses), [student.courses]);
  const totalCredits = useMemo(() => student.courses.reduce((sum, c) => sum + c.credit, 0), [student.courses]);
  
  // Chart Data
  const gradeDistribution = useMemo(() => {
    const dist = [
      { name: '优秀 (90-100)', value: 0, color: '#22c55e' }, // Green
      { name: '良好 (80-89)', value: 0, color: '#3b82f6' },      // Blue
      { name: '中等 (70-79)', value: 0, color: '#f59e0b' },    // Amber
      { name: '及格 (60-69)', value: 0, color: '#f97316' },      // Orange
      { name: '不及格 (<60)', value: 0, color: '#ef4444' }         // Red
    ];
    
    student.courses.forEach(c => {
      if (c.grade >= 90) dist[0].value++;
      else if (c.grade >= 80) dist[1].value++;
      else if (c.grade >= 70) dist[2].value++;
      else if (c.grade >= 60) dist[3].value++;
      else dist[4].value++;
    });

    return dist.filter(d => d.value > 0);
  }, [student.courses]);

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName || !newCourseGrade) {
        alert("请填写完整的课程信息");
        return;
    }

    const gradeNum = parseFloat(newCourseGrade);
    const creditNum = parseFloat(newCourseCredit);

    if (isNaN(gradeNum) || isNaN(creditNum)) {
        alert("成绩和学分必须是有效的数字");
        return;
    }

    if (gradeNum < 0 || gradeNum > 100) {
        alert("成绩必须在 0 到 100 之间");
        return;
    }

    const newCourse: Course = {
      id: crypto.randomUUID(),
      name: newCourseName,
      grade: gradeNum,
      credit: creditNum,
      weighted: gradeNum * creditNum
    };

    onUpdateStudent({
      ...student,
      courses: [...student.courses, newCourse]
    });

    setNewCourseName('');
    setNewCourseGrade('');
    setNewCourseCredit('1');
  };

  const handleDeleteCourse = (courseId: string, courseName: string) => {
    if (window.confirm(`确定要删除 "${courseName}" 吗？`)) {
        onUpdateStudent({
            ...student,
            courses: student.courses.filter(c => c.id !== courseId)
        });
    }
  };

  const handleClearCourses = () => {
      if(student.courses.length === 0) return;
      if (window.confirm(`确定要清空 ${student.name || '该学生'} 的所有课程吗？`)) {
          onUpdateStudent({
              ...student,
              courses: []
          });
      }
  }

  const handleInfoUpdate = (field: 'name' | 'studentId', value: string) => {
    onUpdateStudent({ ...student, [field]: value });
  };

  return (
    <div className="flex flex-col gap-6 h-full animate-in fade-in duration-500">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">加权平均分</p>
            <p className="text-3xl font-bold text-slate-800 tracking-tight">{weightedAvg.toFixed(2)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">总学分</p>
            <p className="text-3xl font-bold text-slate-800 tracking-tight">{totalCredits.toFixed(1)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4 relative overflow-hidden group hover:shadow-md transition-shadow cursor-pointer" onClick={openCreditSettings}>
            <div className="p-3 bg-amber-100 text-amber-600 rounded-lg">
                <AlertCircle className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">全局设置</p>
                <p className="text-sm font-semibold text-blue-600">点击管理学分</p>
            </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Content: Course List */}
        <div className="flex-1 flex flex-col gap-4">
          
          {/* Student Info & Add Course Form */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
                <div className="h-5 w-1 bg-blue-600 rounded-full"></div>
                <h3 className="font-bold text-slate-800">学生信息 & 添加课程</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="relative">
                <label className="absolute -top-2 left-2 px-1 bg-white text-xs font-semibold text-slate-500">姓名</label>
                <input 
                  type="text" 
                  value={student.name}
                  onChange={(e) => handleInfoUpdate('name', e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="输入姓名"
                />
              </div>
              <div className="relative">
                <label className="absolute -top-2 left-2 px-1 bg-white text-xs font-semibold text-slate-500">学号</label>
                <input 
                  type="text" 
                  value={student.studentId}
                  onChange={(e) => handleInfoUpdate('studentId', e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="输入学号"
                />
              </div>
            </div>

            <form onSubmit={handleAddCourse} className="flex flex-col md:flex-row gap-3 items-end bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div className="flex-1 w-full">
                <label className="block text-xs font-medium text-slate-500 mb-1">课程名称</label>
                <input 
                  type="text" 
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="例如：高等数学"
                />
              </div>
              <div className="w-full md:w-28">
                <label className="block text-xs font-medium text-slate-500 mb-1">成绩 (0-100)</label>
                <input 
                  type="number" 
                  value={newCourseGrade}
                  onChange={(e) => setNewCourseGrade(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="95"
                  min="0"
                  max="100"
                  step="any"
                />
              </div>
              <div className="w-full md:w-28">
                <label className="block text-xs font-medium text-slate-500 mb-1">学分</label>
                <input 
                  type="number" 
                  value={newCourseCredit}
                  onChange={(e) => setNewCourseCredit(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="1.0"
                  min="0"
                  step="any"
                />
              </div>
              <button 
                type="submit"
                className="w-full md:w-auto px-6 py-2 bg-slate-800 text-white font-medium rounded-md hover:bg-slate-900 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> 添加
              </button>
            </form>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">成绩单</h3>
                {student.courses.length > 0 && (
                    <button 
                        onClick={handleClearCourses}
                        className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 hover:bg-red-50 px-2 py-1 rounded transition-colors"
                    >
                        <Eraser className="w-3 h-3" /> 清空列表
                    </button>
                )}
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">课程名称</th>
                    <th className="px-6 py-3">成绩</th>
                    <th className="px-6 py-3">学分</th>
                    <th className="px-6 py-3">加权分</th>
                    <th className="px-6 py-3 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {student.courses.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400 bg-slate-50/50">
                        <div className="flex flex-col items-center gap-2">
                            <BookOpen className="w-8 h-8 text-slate-300" />
                            <p>暂未添加课程，请在上方添加或导入数据。</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    student.courses.map(course => (
                      <tr key={course.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-3 font-medium text-slate-800">{course.name}</td>
                        <td className="px-6 py-3">
                            <span className={`inline-block w-12 text-center py-0.5 rounded text-xs font-semibold ${
                                course.grade >= 90 ? 'bg-green-100 text-green-700' :
                                course.grade >= 60 ? 'bg-blue-100 text-blue-700' :
                                'bg-red-100 text-red-700'
                            }`}>
                                {course.grade}
                            </span>
                        </td>
                        <td className="px-6 py-3 text-slate-600">{Number(course.credit).toString()}</td>
                        <td className="px-6 py-3 text-slate-600 font-mono">{(course.grade * course.credit).toFixed(2)}</td>
                        <td className="px-6 py-3 text-right">
                          <button 
                            onClick={() => handleDeleteCourse(course.id, course.name)}
                            className="text-slate-300 hover:text-red-500 transition-colors p-1 opacity-0 group-hover:opacity-100"
                            title="删除课程"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Analytics Sidebar */}
        <div className="w-full lg:w-80 flex flex-col gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-800 mb-4">成绩分布</h3>
            <div className="h-64">
              {gradeDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={gradeDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {gradeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 text-sm gap-2">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-100"></div>
                  数据不足
                </div>
              )}
            </div>
            <div className="space-y-2 mt-2">
                {gradeDistribution.map(d => (
                    <div key={d.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{backgroundColor: d.color}}></div>
                            <span className="text-slate-600">{d.name}</span>
                        </div>
                        <span className="font-semibold bg-slate-100 px-2 rounded">{d.value}</span>
                    </div>
                ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl shadow-lg p-6 text-white">
            <h3 className="font-semibold text-lg mb-1 flex items-center gap-2">
                <Save className="w-4 h-4 text-blue-200" />
                自动保存
            </h3>
            <p className="text-blue-100 text-sm mb-4">
              当前数据存储在浏览器内存中，刷新页面会丢失。请及时导出 Excel 保存。
            </p>
            <div className="space-y-3 text-sm bg-white/10 p-3 rounded-lg backdrop-blur-sm">
              <div className="flex justify-between border-b border-white/20 pb-2">
                <span className="text-blue-100">及格率</span>
                <span className="font-bold">
                    {student.courses.length > 0 
                        ? `${Math.round((student.courses.filter(c => c.grade >= 60).length / student.courses.length) * 100)}%`
                        : '-'
                    }
                </span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-blue-100">预估 GPA (4.0)</span>
                <span className="font-bold text-lg text-yellow-300">
                    {student.courses.length > 0 
                        ? (weightedAvg >= 90 ? '4.0' : weightedAvg >= 80 ? '3.0' : weightedAvg >= 70 ? '2.0' : weightedAvg >= 60 ? '1.0' : '0.0')
                        : '-'
                    }
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
