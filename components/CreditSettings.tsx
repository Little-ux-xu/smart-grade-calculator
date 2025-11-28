import React, { useState } from 'react';
import { CreditMap } from '../types';
import { X, Save, AlertCircle } from 'lucide-react';

interface CreditSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  creditMap: CreditMap;
  onUpdateCredits: (newMap: CreditMap, defaultCredit: number) => void;
  allCourseNames: string[];
}

export const CreditSettings: React.FC<CreditSettingsProps> = ({
  isOpen,
  onClose,
  creditMap,
  onUpdateCredits,
  allCourseNames
}) => {
  const [localMap, setLocalMap] = useState<CreditMap>({ ...creditMap });
  const [defaultCredit, setDefaultCredit] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdateCredits(localMap, defaultCredit);
    onClose();
  };

  const handleCreditChange = (courseName: string, val: string) => {
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      setLocalMap(prev => ({ ...prev, [courseName]: num }));
    }
  };

  const applyDefaultToUnset = () => {
    const newMap = { ...localMap };
    allCourseNames.forEach(name => {
      if (!newMap[name]) {
        newMap[name] = defaultCredit;
      }
    });
    setLocalMap(newMap);
  };

  const filteredCourses = allCourseNames.filter(c => 
    c.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">全局课程学分设置</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Default Credit Section */}
          <div className="bg-blue-50 p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-blue-900 mb-1">默认学分值</label>
              <div className="text-xs text-blue-700">当没有为特定课程设置学分时，将使用此默认值进行加权计算。</div>
            </div>
            <div className="flex items-center gap-2">
              <input 
                type="number" 
                value={defaultCredit}
                onChange={(e) => setDefaultCredit(parseFloat(e.target.value))}
                className="w-20 px-3 py-2 border border-blue-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                step="any"
                min="0"
              />
              <button 
                onClick={applyDefaultToUnset}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
              >
                应用到所有未设置项
              </button>
            </div>
          </div>

          {/* Search */}
          <div>
            <input 
              type="text"
              placeholder="搜索课程..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Course List */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-medium">
                <tr>
                  <th className="px-4 py-3">课程名称</th>
                  <th className="px-4 py-3 w-32">学分</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCourses.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="px-4 py-8 text-center text-slate-500">
                      未找到课程。请先导入学生或手动添加课程。
                    </td>
                  </tr>
                ) : (
                  filteredCourses.map(course => (
                    <tr key={course} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-700">{course}</td>
                      <td className="px-4 py-3">
                        <input 
                          type="number"
                          value={localMap[course] || ''}
                          placeholder={defaultCredit.toString()}
                          onChange={(e) => handleCreditChange(course, e.target.value)}
                          className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 outline-none"
                          step="any"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 rounded-b-xl">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-slate-700 font-medium hover:bg-white border border-transparent hover:border-slate-300 rounded-lg transition-all"
          >
            取消
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-sm flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> 保存设置
          </button>
        </div>
      </div>
    </div>
  );
};