
import React, { useState, useEffect } from 'react';
import InputPanel from './components/InputPanel';
import OutputPanel from './components/OutputPanel';
import { GeneralInfo, KnowledgeArea, GeneratedData } from './types';
import { generateExamAndMatrix } from './services/geminiService';
import { generateMatrixDoc, generateExamDoc, generateAnswerKeyDoc } from './services/docGenerator';
import { initialGeneralInfo, initialKnowledgeArea } from './constants';
import AILogoIcon from './components/icons/AILogoIcon';

function App() {
  const [generalInfo, setGeneralInfo] = useState<GeneralInfo>(initialGeneralInfo);
  const [knowledgeAreas, setKnowledgeAreas] = useState<KnowledgeArea[]>([initialKnowledgeArea]);
  const [generatedData, setGeneratedData] = useState<GeneratedData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [keyInput, setKeyInput] = useState<string>('');

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, []);

  const handleSaveKey = () => {
    if (keyInput.trim()) {
      const key = keyInput.trim();
      setApiKey(key);
      localStorage.setItem('gemini_api_key', key);
      setError(null); // Xóa lỗi cũ khi lưu key mới
    } else {
      setError("Vui lòng nhập API Key của bạn.");
    }
  };

  const handleChangeKey = () => {
    setApiKey(null);
    setKeyInput('');
    localStorage.removeItem('gemini_api_key');
  };

  const handleGenerate = async () => {
    if (!apiKey) {
      setError("API Key không được cung cấp. Vui lòng nhập API Key của bạn.");
      handleChangeKey();
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setGeneratedData(null);
    try {
      const data = await generateExamAndMatrix(generalInfo, knowledgeAreas, apiKey);
      if (typeof data === 'string') {
        const parsedData = JSON.parse(data);
        setGeneratedData(parsedData);
      } else {
        setGeneratedData(data);
      }
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.';
      if (errorMessage.includes('API key not valid') || errorMessage.includes('API_KEY_INVALID') || errorMessage.includes('permission_denied') || errorMessage.includes('Requested entity was not found')) {
          setError('API Key không hợp lệ hoặc đã bị thu hồi. Vui lòng nhập một API Key khác.');
          handleChangeKey(); // Xóa key sai và yêu cầu nhập lại
      } else {
          setError(`Đã xảy ra lỗi: ${errorMessage}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadMatrix = () => {
    if (generatedData?.matrix && generatedData?.exam) {
      generateMatrixDoc(generalInfo, generatedData.matrix, generatedData.exam);
    }
  };

  const handleDownloadExam = () => {
     if (generatedData?.exam) {
      generateExamDoc(generalInfo, generatedData.exam);
    }
  };
  
  const handleDownloadAnswerKey = () => {
    if (generatedData?.exam) {
      generateAnswerKeyDoc(generalInfo, generatedData.exam, knowledgeAreas);
    }
  };
  
  if (!apiKey) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-xl text-center max-w-lg w-full">
          <div className="flex justify-center">
            <AILogoIcon />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-blue-700 tracking-tight mt-4">
            Chào mừng bạn!
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-600">
            Để bắt đầu tạo đề thi với AI, bạn cần cung cấp API Key từ Google AI Studio.
          </p>
          <div className="mt-6">
            <label htmlFor="apiKeyInput" className="sr-only">API Key</label>
            <input
              id="apiKeyInput"
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Dán API Key của bạn vào đây"
              className="w-full text-center px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <p className="mt-4 text-sm text-gray-500">
             Việc sử dụng API có thể phát sinh chi phí. Xem thông tin chi tiết tại <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">trang thanh toán của Google</a>.
          </p>
          <button
            onClick={handleSaveKey}
            className="mt-8 w-full flex justify-center items-center py-3 sm:py-4 px-6 border border-transparent rounded-lg shadow-sm text-lg sm:text-xl font-medium text-white bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 transform hover:scale-105"
          >
            Lưu & Tiếp tục
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-gray-800">
       <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 relative">
            <div className="absolute top-4 right-4 z-20">
                <button
                    onClick={handleChangeKey}
                    className="px-4 py-2 border border-blue-500 text-sm font-medium rounded-md text-blue-600 bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    Đổi API Key
                </button>
            </div>
            <div className="flex flex-col items-center text-center">
                <AILogoIcon />
                <h1 className="text-3xl font-bold text-blue-700 tracking-tight mt-2">
                    ỨNG DỤNG TỰ ĐỘNG TẠO ĐỀ THI
                </h1>
                <p className="text-blue-600 mt-1">Trợ lý AI giúp bạn tạo đề thi nhanh chóng</p>
                <p className="text-blue-600">Mr. Luân - Zalo: 0987.881.443</p>
            </div>
        </div>
      </header>

      <main className="container mx-auto p-4">
        <div className="flex flex-col gap-8">
            <InputPanel
              generalInfo={generalInfo}
              setGeneralInfo={setGeneralInfo}
              knowledgeAreas={knowledgeAreas}
              setKnowledgeAreas={setKnowledgeAreas}
              onGenerate={handleGenerate}
              isLoading={isLoading}
            />
            <OutputPanel
              isLoading={isLoading}
              error={error}
              data={generatedData}
              onDownloadMatrix={handleDownloadMatrix}
              onDownloadExam={handleDownloadExam}
              onDownloadAnswerKey={handleDownloadAnswerKey}
              generalInfo={generalInfo}
            />
        </div>
      </main>
    </div>
  );
}

export default App;
