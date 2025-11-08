
import React from 'react';
import type { GeneratedData, GeneralInfo, ExamQuestion } from '../types';
import DownloadIcon from './icons/DownloadIcon';

interface OutputPanelProps {
  isLoading: boolean;
  error: string | null;
  data: GeneratedData | null;
  onDownloadMatrix: () => void;
  onDownloadExam: () => void;
  onDownloadAnswerKey: () => void;
  generalInfo: GeneralInfo;
}

const formatPoints = (points: number): string => {
  const roundedValue = Number(points.toFixed(2));
  if (roundedValue <= 0) {
    return '';
  }
  return String(roundedValue);
};


const OutputPanel: React.FC<OutputPanelProps> = ({
  isLoading,
  error,
  data,
  onDownloadMatrix,
  onDownloadExam,
  onDownloadAnswerKey,
  generalInfo,
}) => {
  const numberToRoman = (num: number): string => {
    const roman: { [key: number]: string } = {
        1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V',
    };
    return roman[num] || String(num);
  }

  const renderGeneratedContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-center text-gray-500">
          <svg className="animate-spin h-12 w-12 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="mt-4 text-lg font-medium">AI đang làm việc...</p>
          <p className="mt-1 text-sm">Vui lòng đợi trong giây lát.</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-red-600 bg-red-50 p-4 rounded-md">
          <h3 className="font-bold">Lỗi!</h3>
          <p>{error}</p>
        </div>
      );
    }

    if (!data) {
      return (
        <div className="text-center text-gray-500">
          <p className="text-lg">Kết quả sẽ được hiển thị ở đây sau khi khởi tạo</p>
        </div>
      );
    }
    
    const { matrix, exam } = data;
    const { rows, totals } = matrix;

    let globalQuestionCounter = 1;
    const allQuestions = exam.flatMap(section =>
      section.questions.map(q => ({
        ...q,
        knowledgeArea: section.knowledgeArea,
        globalIndex: globalQuestionCounter++,
      }))
    );

    const getQuestionNumbers = (knowledgeArea: string, level: 1 | 2 | 3, type: 'multiple_choice' | 'essay'): string => {
      const numbers = allQuestions
        .filter(q => q.knowledgeArea === knowledgeArea && q.level === level && q.type === type)
        .map(q => q.globalIndex);
      return numbers.length > 0 ? numbers.join(', ') : '';
    };

    let questionCounter = 1;
    let previewPartCounter = 1;
    const readingPassageSection = generalInfo.subject === 'Tiếng Việt' && exam.length > 0 && exam[0].readingPassage ? exam[0] : null;

    const mcQuestions = exam.flatMap(section => section.questions.filter(q => q.type === 'multiple_choice'));
    const essayQuestions = exam.flatMap(section => section.questions.filter(q => q.type === 'essay'));

    const total_level1_mc_points = rows.reduce((acc, row) => acc + row.level1_mc_points, 0);
    const total_level1_essay_points = rows.reduce((acc, row) => acc + row.level1_essay_points, 0);
    const total_level2_mc_points = rows.reduce((acc, row) => acc + row.level2_mc_points, 0);
    const total_level2_essay_points = rows.reduce((acc, row) => acc + row.level2_essay_points, 0);
    const total_level3_mc_points = rows.reduce((acc, row) => acc + row.level3_mc_points, 0);
    const total_level3_essay_points = rows.reduce((acc, row) => acc + row.level3_essay_points, 0);
    const total_mc_points = total_level1_mc_points + total_level2_mc_points + total_level3_mc_points;
    const total_essay_points = total_level1_essay_points + total_level2_essay_points + total_level3_essay_points;


    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-end gap-3">
          <button
            onClick={onDownloadMatrix}
            className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <DownloadIcon />
            <span className="ml-2">Tải ma trận đề (.doc)</span>
          </button>
          <button
            onClick={onDownloadExam}
            className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            <DownloadIcon />
            <span className="ml-2">Tải đề thi (.doc)</span>
          </button>
          <button
            onClick={onDownloadAnswerKey}
            className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <DownloadIcon />
            <span className="ml-2">Tải đáp án (.doc)</span>
          </button>
        </div>

        {/* Matrix Preview */}
        <div className="bg-white p-6 rounded-lg shadow-inner font-serif text-sm leading-relaxed overflow-x-auto">
          <div className="flex justify-between mb-2">
            <div>
              <div className="text-center uppercase font-semibold">{generalInfo.managingUnit}</div>
              <div className="text-center uppercase font-semibold">{generalInfo.schoolName}</div>
            </div>
            <div className="text-center font-bold">
              <div>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
              <div>Độc lập - Tự do - Hạnh phúc</div>
            </div>
          </div>
          <hr className="border-b-2 border-gray-600 mb-4"/>

          <div className="text-center font-bold text-base space-y-1 mb-4">
            <p>MA TRẬN CÂU HỎI ĐỀ KIỂM TRA {generalInfo.semester.toUpperCase()}</p>
            <p>MÔN: {generalInfo.subject.toUpperCase()} - {generalInfo.grade.toUpperCase()}</p>
            <p>NĂM HỌC: {generalInfo.schoolYear}</p>
          </div>
          
          <div className="w-full text-sm">
            <table className="w-full border-collapse border border-black">
              <thead>
                <tr className="font-bold text-center">
                  <td rowSpan={2} className="border border-black p-1 align-middle">Mạch kiến thức, kĩ năng</td>
                  <td rowSpan={2} className="border border-black p-1 align-middle"></td>
                  <td colSpan={2} className="border border-black p-1">Mức 1</td>
                  <td colSpan={2} className="border border-black p-1">Mức 2</td>
                  <td colSpan={2} className="border border-black p-1">Mức 3</td>
                  <td colSpan={2} className="border border-black p-1">Tổng cộng</td>
                </tr>
                <tr className="font-bold text-center">
                  <td className="border border-black p-1">TN</td>
                  <td className="border border-black p-1">TL</td>
                  <td className="border border-black p-1">TN</td>
                  <td className="border border-black p-1">TL</td>
                  <td className="border border-black p-1">TN</td>
                  <td className="border border-black p-1">TL</td>
                  <td className="border border-black p-1">TN</td>
                  <td className="border border-black p-1">TL</td>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const total_mc_count_row = row.level1_mc_count + row.level2_mc_count + row.level3_mc_count;
                  const total_essay_count_row = row.level1_essay_count + row.level2_essay_count + row.level3_essay_count;
                  const total_mc_points_row = row.level1_mc_points + row.level2_mc_points + row.level3_mc_points;
                  const total_essay_points_row = row.level1_essay_points + row.level2_essay_points + row.level3_essay_points;
                  return (
                    <React.Fragment key={index}>
                      <tr>
                        <td rowSpan={3} className="border border-black p-1 font-bold">{row.knowledgeArea}</td>
                        <td className="border border-black p-1 font-bold">Số câu</td>
                        <td className="border border-black p-1 text-center">{row.level1_mc_count || ''}</td>
                        <td className="border border-black p-1 text-center">{row.level1_essay_count || ''}</td>
                        <td className="border border-black p-1 text-center">{row.level2_mc_count || ''}</td>
                        <td className="border border-black p-1 text-center">{row.level2_essay_count || ''}</td>
                        <td className="border border-black p-1 text-center">{row.level3_mc_count || ''}</td>
                        <td className="border border-black p-1 text-center">{row.level3_essay_count || ''}</td>
                        <td className="border border-black p-1 text-center">{total_mc_count_row || ''}</td>
                        <td className="border border-black p-1 text-center">{total_essay_count_row || ''}</td>
                      </tr>
                      <tr className="italic">
                        <td className="border border-black p-1">Câu số</td>
                         <td className="border border-black p-1 text-center">{getQuestionNumbers(row.knowledgeArea, 1, 'multiple_choice')}</td>
                         <td className="border border-black p-1 text-center">{getQuestionNumbers(row.knowledgeArea, 1, 'essay')}</td>
                         <td className="border border-black p-1 text-center">{getQuestionNumbers(row.knowledgeArea, 2, 'multiple_choice')}</td>
                         <td className="border border-black p-1 text-center">{getQuestionNumbers(row.knowledgeArea, 2, 'essay')}</td>
                         <td className="border border-black p-1 text-center">{getQuestionNumbers(row.knowledgeArea, 3, 'multiple_choice')}</td>
                         <td className="border border-black p-1 text-center">{getQuestionNumbers(row.knowledgeArea, 3, 'essay')}</td>
                         <td className="border border-black p-1 text-center"></td>
                         <td className="border border-black p-1 text-center"></td>
                      </tr>
                      <tr>
                        <td className="border border-black p-1 font-bold">Số điểm</td>
                        <td className="border border-black p-1 text-center">{formatPoints(row.level1_mc_points)}</td>
                        <td className="border border-black p-1 text-center">{formatPoints(row.level1_essay_points)}</td>
                        <td className="border border-black p-1 text-center">{formatPoints(row.level2_mc_points)}</td>
                        <td className="border border-black p-1 text-center">{formatPoints(row.level2_essay_points)}</td>
                        <td className="border border-black p-1 text-center">{formatPoints(row.level3_mc_points)}</td>
                        <td className="border border-black p-1 text-center">{formatPoints(row.level3_essay_points)}</td>
                        <td className="border border-black p-1 text-center">{formatPoints(total_mc_points_row)}</td>
                        <td className="border border-black p-1 text-center">{formatPoints(total_essay_points_row)}</td>
                      </tr>
                    </React.Fragment>
                  )
                })}
                <tr className="font-bold">
                  <td rowSpan={3} className="border border-black p-1 text-center">Tổng</td>
                  <td className="border border-black p-1">Số câu</td>
                  <td className="border border-black p-1 text-center">{totals.total_level1_mc_count || ''}</td>
                  <td className="border border-black p-1 text-center">{totals.total_level1_essay_count || ''}</td>
                  <td className="border border-black p-1 text-center">{totals.total_level2_mc_count || ''}</td>
                  <td className="border border-black p-1 text-center">{totals.total_level2_essay_count || ''}</td>
                  <td className="border border-black p-1 text-center">{totals.total_level3_mc_count || ''}</td>
                  <td className="border border-black p-1 text-center">{totals.total_level3_essay_count || ''}</td>
                  <td className="border border-black p-1 text-center">{totals.total_mc_count || ''}</td>
                  <td className="border border-black p-1 text-center">{totals.total_essay_count || ''}</td>
                </tr>
                <tr className="font-bold">
                  <td className="border border-black p-1">Số điểm</td>
                  <td className="border border-black p-1 text-center">{formatPoints(total_level1_mc_points)}</td>
                  <td className="border border-black p-1 text-center">{formatPoints(total_level1_essay_points)}</td>
                  <td className="border border-black p-1 text-center">{formatPoints(total_level2_mc_points)}</td>
                  <td className="border border-black p-1 text-center">{formatPoints(total_level2_essay_points)}</td>
                  <td className="border border-black p-1 text-center">{formatPoints(total_level3_mc_points)}</td>
                  <td className="border border-black p-1 text-center">{formatPoints(total_level3_essay_points)}</td>
                  <td className="border border-black p-1 text-center">{formatPoints(total_mc_points)}</td>
                  <td className="border border-black p-1 text-center">{formatPoints(total_essay_points)}</td>
                </tr>
                 <tr className="font-bold">
                  <td className="border border-black p-1">Tỷ lệ %</td>
                  <td colSpan={2} className="border border-black p-1 text-center">{totals.total_level1_points > 0 ? `${((totals.total_level1_points / totals.total_points) * 100).toFixed(0)}%` : ''}</td>
                  <td colSpan={2} className="border border-black p-1 text-center">{totals.total_level2_points > 0 ? `${((totals.total_level2_points / totals.total_points) * 100).toFixed(0)}%` : ''}</td>
                  <td colSpan={2} className="border border-black p-1 text-center">{totals.total_level3_points > 0 ? `${((totals.total_level3_points / totals.total_points) * 100).toFixed(0)}%` : ''}</td>
                  <td colSpan={2} className="border border-black p-1 text-center">100%</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex justify-between mt-8">
            <div></div>
            <div className="text-center italic">
              Thạnh Yên, ngày .... tháng .... năm ....
            </div>
          </div>
          <div className="flex justify-around mt-4 font-bold">
            <div className="text-center">
              <p>DUYỆT CỦA HIỆU TRƯỞỞNG</p>
            </div>
            <div className="text-center">
              <p>NGƯỜI LẬP MA TRẬN</p>
            </div>
          </div>
        </div>

        {/* Exam Preview */}
        <div className="bg-white p-6 rounded-lg shadow-inner font-serif text-lg leading-relaxed mt-6">
            <h3 className="text-center font-bold text-lg mb-4">XEM TRƯỚC ĐỀ THI</h3>
            <hr className="mb-6"/>

            {readingPassageSection && (
              <div className="mb-6">
                <h4 className="font-bold text-base">PHẦN {numberToRoman(previewPartCounter++)}. ĐỌC THẦM</h4>
                <p className="italic text-sm mb-4">Đọc thầm bài văn sau và trả lời các câu hỏi bên dưới:</p>
                
                {readingPassageSection.readingPassageTitle && (
                    <p className="text-center font-bold mb-2">{readingPassageSection.readingPassageTitle.toUpperCase()}</p>
                )}
                
                <div className="border p-3 my-2 text-justify bg-gray-50 rounded-md">
                    {readingPassageSection.readingPassage?.split('\n').filter(line => line.trim() !== '').map((line, i) => (
                        <p key={i} className="mb-2 last:mb-0 indent-4">{line}</p>
                    ))}
                </div>

                {readingPassageSection.readingPassageAuthor && (
                    <p className="text-right font-bold mb-4">{readingPassageSection.readingPassageAuthor}</p>
                )}
              </div>
            )}

            {mcQuestions.length > 0 && (
                <div>
                    <h4 className="font-bold text-base">PHẦN {numberToRoman(previewPartCounter++)}. TRẮC NGHIỆM</h4>
                    <p className="italic text-sm mb-4">(Em hãy khoanh tròn vào câu trả lời đúng)</p>
                    {mcQuestions.map((q: ExamQuestion, index: number) => (
                        <div key={`mc-preview-${index}`} className="mb-4">
                            <p className="mb-1">
                                <span className="font-bold">Câu {questionCounter++}: </span>
                                {q.question}
                            </p>
                            {q.options && (
                                <ul className="list-none pl-6 space-y-1">
                                    {q.options.map((opt, optIndex) => {
                                        const cleanOpt = opt.replace(/^[A-D]\.\s*/, '');
                                        return (
                                            <li key={optIndex}>
                                                <span>{String.fromCharCode(65 + optIndex)}. </span>
                                                {cleanOpt}
                                            </li>
                                        )
                                    })}
                                </ul>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {essayQuestions.length > 0 && (
                <div className="mt-6">
                    <h4 className="font-bold text-base">PHẦN {numberToRoman(previewPartCounter++)}. {readingPassageSection ? 'TỰ LUẬN' : 'THỰC HÀNH'}</h4>
                    {essayQuestions.map((q: ExamQuestion, index: number) => (
                        <div key={`essay-preview-${index}`} className="mb-4 mt-2">
                             <p className="mb-1">
                                <span className="font-bold">Câu {questionCounter++}: </span>
                                {q.question}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    );
  };

  return (
      <div className="bg-white p-6 rounded-lg shadow min-h-[500px] flex items-center justify-center">
        {renderGeneratedContent()}
      </div>
  );
};

export default OutputPanel;