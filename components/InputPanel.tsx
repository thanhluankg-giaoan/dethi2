import React from 'react';
import type { GeneralInfo, KnowledgeArea, LevelDetail } from '../types';
import { SEMESTERS, SUBJECTS, GRADES, SCHOOL_YEARS, TEXTBOOKS, newKnowledgeArea } from '../constants';
import BrainIcon from './icons/BrainIcon';
import PlusIcon from './icons/PlusIcon';
import TrashIcon from './icons/TrashIcon';

interface InputPanelProps {
  generalInfo: GeneralInfo;
  setGeneralInfo: React.Dispatch<React.SetStateAction<GeneralInfo>>;
  knowledgeAreas: KnowledgeArea[];
  setKnowledgeAreas: React.Dispatch<React.SetStateAction<KnowledgeArea[]>>;
  onGenerate: () => void;
  isLoading: boolean;
}

const InputPanel: React.FC<InputPanelProps> = ({
  generalInfo,
  setGeneralInfo,
  knowledgeAreas,
  setKnowledgeAreas,
  onGenerate,
  isLoading,
}) => {
  const handleGeneralInfoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setGeneralInfo({ ...generalInfo, [e.target.name]: e.target.value });
  };

  const handleKnowledgeAreaChange = (
    id: string,
    field: 'name' | `level${1|2|3}.${keyof LevelDetail}`,
    value: string | number
  ) => {
    setKnowledgeAreas(
      knowledgeAreas.map((area) => {
        if (area.id !== id) return area;
        if (field === 'name') {
          return { ...area, name: String(value) };
        }
        const [levelKey, propKey] = field.split('.') as [`level${1|2|3}`, keyof LevelDetail];
        return {
          ...area,
          [levelKey]: {
            ...area[levelKey],
            [propKey]: Number(value),
          },
        };
      })
    );
  };
  
  const addKnowledgeArea = () => {
    setKnowledgeAreas([
      ...knowledgeAreas,
      { ...newKnowledgeArea, id: `ka_${Date.now()}` },
    ]);
  };

  const removeKnowledgeArea = (id: string) => {
    setKnowledgeAreas(knowledgeAreas.filter((area) => area.id !== id));
  };
  
  const calculateAreaTotals = (area: KnowledgeArea) => {
    const totalMC = area.level1.mcCount + area.level2.mcCount + area.level3.mcCount;
    const totalEssay = area.level1.essayCount + area.level2.essayCount + area.level3.essayCount;
    const totalPoints = 
      (area.level1.mcCount * area.level1.mcPoints) +
      (area.level1.essayCount * area.level1.essayPoints) +
      (area.level2.mcCount * area.level2.mcPoints) +
      (area.level2.essayCount * area.level2.essayPoints) +
      (area.level3.mcCount * area.level3.mcPoints) +
      (area.level3.essayCount * area.level3.essayPoints);
      
    return { totalQuestions: totalMC + totalEssay, totalPoints };
  }

  const renderLevelInputs = (area: KnowledgeArea, level: 1 | 2 | 3, label: string) => {
    const levelKey = `level${level}` as const;
    const levelData = area[levelKey];
    return (
        <div className="space-y-4 p-4 bg-sky-100 rounded-lg border border-sky-300 shadow-sm">
            <h4 className="text-lg font-semibold text-center text-sky-800 tracking-wide">{label}</h4>
            <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 items-center">
                    <label htmlFor={`ka-l${level}-mc-count-${area.id}`} className="text-base font-medium text-sky-700">Số câu TN</label>
                    <input type="number" min="0" id={`ka-l${level}-mc-count-${area.id}`} value={levelData.mcCount} onChange={(e) => handleKnowledgeAreaChange(area.id, `${levelKey}.mcCount`, e.target.value)} className="w-full text-base shadow-sm border-sky-300 rounded-md p-2 text-center bg-white text-gray-900 focus:ring-sky-500 focus:border-sky-500"/>
                </div>
                <div className="grid grid-cols-2 gap-3 items-center">
                    <label htmlFor={`ka-l${level}-mc-points-${area.id}`} className="text-base font-medium text-sky-700">Điểm/câu</label>
                    <input type="number" step="0.25" min="0" id={`ka-l${level}-mc-points-${area.id}`} value={levelData.mcPoints} onChange={(e) => handleKnowledgeAreaChange(area.id, `${levelKey}.mcPoints`, e.target.value)} className="w-full text-base shadow-sm border-sky-300 rounded-md p-2 text-center bg-white text-gray-900 focus:ring-sky-500 focus:border-sky-500"/>
                </div>
                <hr className="border-sky-300"/>
                <div className="grid grid-cols-2 gap-3 items-center">
                    <label htmlFor={`ka-l${level}-essay-count-${area.id}`} className="text-base font-medium text-sky-700">Số câu TL</label>
                    <input type="number" min="0" id={`ka-l${level}-essay-count-${area.id}`} value={levelData.essayCount} onChange={(e) => handleKnowledgeAreaChange(area.id, `${levelKey}.essayCount`, e.target.value)} className="w-full text-base shadow-sm border-sky-300 rounded-md p-2 text-center bg-white text-gray-900 focus:ring-sky-500 focus:border-sky-500"/>
                </div>
                 <div className="grid grid-cols-2 gap-3 items-center">
                    <label htmlFor={`ka-l${level}-essay-points-${area.id}`} className="text-base font-medium text-sky-700">Điểm/câu</label>
                    <input type="number" step="0.25" min="0" id={`ka-l${level}-essay-points-${area.id}`} value={levelData.essayPoints} onChange={(e) => handleKnowledgeAreaChange(area.id, `${levelKey}.essayPoints`, e.target.value)} className="w-full text-base shadow-sm border-sky-300 rounded-md p-2 text-center bg-white text-gray-900 focus:ring-sky-500 focus:border-sky-500"/>
                </div>
            </div>
        </div>
    );
  };

  const renderSelect = (label: string, name: keyof GeneralInfo, value: string, options: string[]) => (
    <div>
      <label htmlFor={name} className="block text-lg font-medium text-sky-800 mb-2">{label}</label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={handleGeneralInfoChange}
        className="mt-1 block w-full pl-3 pr-10 py-3 text-lg bg-white border-sky-300 focus:outline-none focus:ring-sky-500 focus:border-sky-500 rounded-md shadow-sm text-sky-900"
      >
        {options.map((option) => <option key={option} className="bg-white">{option}</option>)}
      </select>
    </div>
  );

  return (
    <div className="bg-sky-100 p-8 rounded-2xl shadow-lg text-sky-900">
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-8">
        {/* SECTION 1: GENERAL INFO */}
        <div className="lg:col-span-1">
          <h2 className="text-4xl font-bold tracking-tight">THÔNG TIN CHUNG</h2>
          <div className="mt-6 grid grid-cols-1 gap-y-8 gap-x-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="managingUnit" className="block text-lg font-medium text-sky-800 mb-2">Đơn vị</label>
              <input
                type="text"
                name="managingUnit"
                id="managingUnit"
                value={generalInfo.managingUnit}
                onChange={handleGeneralInfoChange}
                className="mt-1 p-3 block w-full shadow-sm text-lg bg-white border-sky-300 rounded-md focus:ring-sky-500 focus:border-sky-500 text-sky-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="schoolName" className="block text-lg font-medium text-sky-800 mb-2">Tên trường</label>
              <input
                type="text"
                name="schoolName"
                id="schoolName"
                value={generalInfo.schoolName}
                onChange={handleGeneralInfoChange}
                className="mt-1 p-3 block w-full shadow-sm text-lg bg-white border-sky-300 rounded-md focus:ring-sky-500 focus:border-sky-500 text-sky-900"
              />
            </div>
            {renderSelect('Học kì', 'semester', generalInfo.semester, SEMESTERS)}
            {renderSelect('Môn học', 'subject', generalInfo.subject, SUBJECTS)}
            {renderSelect('Lớp', 'grade', generalInfo.grade, GRADES)}
            {renderSelect('Năm học', 'schoolYear', generalInfo.schoolYear, SCHOOL_YEARS)}
            <div className="sm:col-span-2">
              {renderSelect('Bộ sách', 'textbook', generalInfo.textbook, TEXTBOOKS)}
            </div>
          </div>
        </div>
        
        {/* SECTION 2: KNOWLEDGE AREAS */}
        <div className="mt-8 lg:mt-0 lg:col-span-1">
          <h2 className="text-4xl font-bold tracking-tight text-sky-900">MẠCH KIẾN THỨC</h2>
          <div className="mt-6 space-y-6">
              {knowledgeAreas.map((area, index) => {
                  const totals = calculateAreaTotals(area);
                  return (
                    <div key={area.id} className="bg-sky-200 text-sky-900 p-5 rounded-xl border border-sky-400 space-y-6 relative">
                      {knowledgeAreas.length > 1 && (
                        <button
                          onClick={() => removeKnowledgeArea(area.id)}
                          className="absolute top-3 right-3 p-1.5 text-sky-600 hover:text-red-500 rounded-full hover:bg-sky-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-sky-200 focus:ring-red-500 transition-colors duration-200"
                          aria-label="Xóa mạch kiến thức"
                        >
                          <TrashIcon />
                        </button>
                      )}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <h3 className="font-bold text-xl text-sky-900">Mạch kiến thức {index + 1}</h3>
                        <input
                          type="text"
                          id={`ka-name-${area.id}`}
                          placeholder="VD: Số học, Hình học,..."
                          value={area.name}
                          onChange={(e) => handleKnowledgeAreaChange(area.id, 'name', e.target.value)}
                          className="block w-full sm:w-72 shadow-sm text-lg p-3 bg-white border-sky-300 rounded-md focus:ring-sky-500 focus:border-sky-500 placeholder-sky-500 text-gray-900"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {renderLevelInputs(area, 1, 'Mức 1 (Nhận biết)')}
                          {renderLevelInputs(area, 2, 'Thông hiểu)')}
                          {renderLevelInputs(area, 3, 'Vận dụng)')}
                      </div>
                      <div className="mt-4 p-3 bg-sky-300 rounded-lg text-lg text-sky-900 font-semibold text-right">
                          Tổng cộng: <span className="font-bold">{totals.totalQuestions} câu</span>, <span className="font-bold">{String(Number(totals.totalPoints.toFixed(2)))} điểm</span>
                      </div>
                    </div>
                  )
              })}
          </div>
          <button
              onClick={addKnowledgeArea}
              className="mt-6 flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-sky-400 text-base font-medium rounded-lg text-sky-700 bg-transparent hover:bg-sky-200 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500"
          >
              <PlusIcon />
              <span className="ml-3">Thêm mạch kiến thức</span>
          </button>
        </div>
      </div>
      
      {/* SECTION 3: GENERATE BUTTON */}
      <div className="pt-8 mt-8 border-t border-sky-300">
        <div className="flex justify-end">
          <button
            onClick={onGenerate}
            disabled={isLoading}
            className="w-full flex justify-center items-center py-4 px-6 border border-transparent rounded-lg shadow-sm text-xl font-medium text-white bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:from-green-400 disabled:to-teal-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Đang khởi tạo bằng AI...
              </>
            ) : (
              <>
                <BrainIcon />
                <span className="ml-3">Khởi tạo</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputPanel;