
import { GoogleGenAI, Type } from "@google/genai";
import type { GeneralInfo, KnowledgeArea, GeneratedData } from "../types";

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    matrix: {
      type: Type.OBJECT,
      properties: {
        rows: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              knowledgeArea: { type: Type.STRING },
              level1_mc_count: { type: Type.NUMBER },
              level1_mc_points: { type: Type.NUMBER },
              level1_essay_count: { type: Type.NUMBER },
              level1_essay_points: { type: Type.NUMBER },
              level2_mc_count: { type: Type.NUMBER },
              level2_mc_points: { type: Type.NUMBER },
              level2_essay_count: { type: Type.NUMBER },
              level2_essay_points: { type: Type.NUMBER },
              level3_mc_count: { type: Type.NUMBER },
              level3_mc_points: { type: Type.NUMBER },
              level3_essay_count: { type: Type.NUMBER },
              level3_essay_points: { type: Type.NUMBER },
              total_questions: { type: Type.NUMBER },
              total_points: { type: Type.NUMBER },
            },
          },
        },
        totals: {
          type: Type.OBJECT,
          properties: {
            total_mc_count: { type: Type.NUMBER },
            total_essay_count: { type: Type.NUMBER },
            total_level1_mc_count: { type: Type.NUMBER },
            total_level1_essay_count: { type: Type.NUMBER },
            total_level2_mc_count: { type: Type.NUMBER },
            total_level2_essay_count: { type: Type.NUMBER },
            total_level3_mc_count: { type: Type.NUMBER },
            total_level3_essay_count: { type: Type.NUMBER },
            total_level1_points: { type: Type.NUMBER },
            total_level2_points: { type: Type.NUMBER },
            total_level3_points: { type: Type.NUMBER },
            total_questions: { type: Type.NUMBER },
            total_points: { type: Type.NUMBER },
          },
        },
      },
    },
    exam: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          knowledgeArea: { type: Type.STRING },
          readingPassage: { type: Type.STRING },
          readingPassageTitle: { type: Type.STRING },
          readingPassageAuthor: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: ['multiple_choice', 'essay'] },
                level: { type: Type.INTEGER },
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                answer: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  },
};

export async function generateExamAndMatrix(
  generalInfo: GeneralInfo,
  knowledgeAreas: KnowledgeArea[],
  apiKey: string
): Promise<GeneratedData> {
  const ai = new GoogleGenAI({ apiKey: apiKey });
  
  let subjectSpecificInstructions = '';
  if (generalInfo.subject === 'Tiếng Việt') {
    subjectSpecificInstructions = `
    **Yêu cầu đặc biệt cho môn Tiếng Việt:**
    -   Đối với mạch kiến thức đầu tiên (thường là về đọc hiểu), hãy tự động tạo một bài đọc thầm ngắn (khoảng 150-200 từ cho lớp 4-5, ngắn hơn cho các lớp nhỏ hơn) với nội dung phù hợp lứa tuổi học sinh ${generalInfo.grade}, có tính giáo dục, văn phong trong sáng và gần gũi.
    -   Hãy sáng tác một **tiêu đề (tên bài đọc)** phù hợp và đặt vào trường 'readingPassageTitle'.
    -   Hãy sáng tác một **tên tác giả** (có thể là tên người thật hoặc một bút danh phù hợp, ví dụ: Sưu tầm, Theo Báo Nhi Đồng,...) và đặt vào trường 'readingPassageAuthor'.
    -   Đặt toàn bộ nội dung bài đọc thầm này vào trường 'readingPassage' của section đó trong JSON.
    -   **QUAN TRỌNG:** KHÔNG được đưa nội dung bài đọc thầm vào trong trường 'question' của bất kỳ câu hỏi nào.
    -   Tất cả các câu hỏi (cả trắc nghiệm và tự luận) thuộc mạch kiến thức đó phải được soạn dựa **hoàn toàn** vào nội dung của bài đọc thầm trong trường 'readingPassage'.
    `;
  } else if (generalInfo.subject === 'Tin học') {
      subjectSpecificInstructions = `
      **Yêu cầu đặc biệt cho môn Tin học:**
      - Đối với các câu hỏi tự luận (TL), hãy soạn các bài tập thực hành trên máy tính.
      - Các bài tập này phải mô tả rõ ràng các bước hoặc yêu cầu mà học sinh cần thực hiện trên phần mềm cụ thể (ví dụ: Microsoft Word, Paint, PowerPoint, trình duyệt web, ...) để hoàn thành nhiệm vụ.
      - Nội dung thực hành phải bám sát chương trình sách giáo khoa "${generalInfo.textbook}" cho ${generalInfo.grade}. Ví dụ: soạn thảo văn bản, vẽ hình, tạo bài trình chiếu, tìm kiếm thông tin trên Internet, v.v.
      - Hướng dẫn chấm điểm (trường 'answer') cần nêu rõ các tiêu chí để đánh giá sản phẩm của học sinh, ví dụ: định dạng đúng, đủ nội dung, thao tác chính xác.
      `;
  }

  const prompt = `
    Bạn là một chuyên gia giáo dục tiểu học Việt Nam, có kinh nghiệm ra đề thi cho học sinh theo chương trình giáo dục phổ thông 2018. Nhiệm vụ của bạn là tạo ra đề thi tuân thủ nghiêm ngặt theo Thông tư 27/2020/BGDĐT ngày 4/9/2020 của Bộ Giáo dục và Đào tạo về quy định đánh giá học sinh tiểu học. Dựa vào thông tin chi tiết sau, hãy tạo một ma trận đề thi và một đề thi mẫu.

    **Thông tin chung:**
    - Đơn vị quản lý: ${generalInfo.managingUnit}
    - Trường: ${generalInfo.schoolName}
    - Môn học: ${generalInfo.subject}
    - Lớp: ${generalInfo.grade}
    - Học kì: ${generalInfo.semester}
    - Năm học: ${generalInfo.schoolYear}
    - Bộ sách: ${generalInfo.textbook}

    **Cấu trúc chi tiết của đề thi:**${knowledgeAreas.map(ka => `
    - Mạch kiến thức "${ka.name}":
        + Mức 1 (Nhận biết): ${ka.level1.mcCount} câu TN (mỗi câu ${ka.level1.mcPoints} điểm) và ${ka.level1.essayCount} câu TL (mỗi câu ${ka.level1.essayPoints} điểm).
        + Mức 2 (Thông hiểu): ${ka.level2.mcCount} câu TN (mỗi câu ${ka.level2.mcPoints} điểm) và ${ka.level2.essayCount} câu TL (mỗi câu ${ka.level2.essayPoints} điểm).
        + Mức 3 (Vận dụng): ${ka.level3.mcCount} câu TN (mỗi câu ${ka.level3.mcPoints} điểm) và ${ka.level3.essayCount} câu TL (mỗi câu ${ka.level3.essayPoints} điểm).`).join('')}

    ${subjectSpecificInstructions}

    **Yêu cầu:**
    1.  **Tạo ma trận đề (matrix):** Dựa vào cấu trúc chi tiết đã cho, hãy tính toán và điền đầy đủ các thông số vào cấu trúc JSON được cung cấp. Các giá trị trong ma trận phải chính xác tuyệt đối với yêu cầu trên. Ví dụ: 'level1_mc_count' phải bằng số câu TN Mức 1, và 'level1_mc_points' phải bằng tổng điểm của các câu TN Mức 1 (tức là số câu * điểm/câu). Tính toán tất cả các giá trị 'total' một cách chính xác.
    
    2.  **Tạo đề thi mẫu (exam):** Soạn các câu hỏi trắc nghiệm và tự luận. Yêu cầu chi tiết như sau:
        -   **Tuân thủ cấu trúc:** Số lượng và loại câu hỏi (TN, TL) cho mỗi mạch kiến thức và mỗi mức độ phải chính xác tuyệt đối theo yêu cầu đã cho.
        -   **Nội dung chuyên môn:** Câu hỏi phải bám sát chặt chẽ chương trình học của bộ sách "${generalInfo.textbook}", đúng với từng mạch kiến thức cụ thể, và phù hợp với các yêu cầu của Thông tư 27/2020/BGDĐT về đánh giá học sinh tiểu học. Nếu có yêu cầu đặc biệt cho môn học, hãy tuân thủ nghiêm ngặt.
        -   **Ngôn ngữ phù hợp:** Sử dụng ngôn ngữ trong sáng, rõ ràng, dễ hiểu, phù hợp tuyệt đối với lứa tuổi học sinh ${generalInfo.grade}. Tránh dùng từ ngữ phức tạp, mơ hồ. Các câu hỏi nên gắn với các tình huống thực tế, gần gũi với cuộc sống để học sinh dễ hiểu.
        -   **Phân hóa mức độ:**
            *   **Mức 1 (Nhận biết):** Câu hỏi trực tiếp, kiểm tra kiến thức, khái niệm cơ bản đã học.
            *   **Mức 2 (Thông hiểu):** Yêu cầu học sinh giải thích, so sánh, áp dụng công thức vào dạng bài quen thuộc.
            *   **Mức 3 (Vận dụng):** Đặt ra tình huống thực tế, bài toán có lời văn, yêu cầu học sinh phải phân tích và vận dụng kiến thức một cách sáng tạo để giải quyết.
        -   **Chất lượng câu hỏi trắc nghiệm:** Phải có chính xác 4 lựa chọn. Các phương án gây nhiễu phải hợp lý, có tính logic, không được quá sai lệch hoặc vô lý. Chỉ có một đáp án đúng duy nhất.
        -   **Tính độc nhất:** Các câu hỏi không được trùng lặp với nhau.
        -   **Cung cấp đáp án:**
            *   Đối với câu hỏi trắc nghiệm, trường 'answer' **BẮT BUỘC** phải chứa nội dung **chính xác** của lựa chọn đúng.
            *   Đối với câu hỏi tự luận, trường 'answer' **BẮT BUỘC** phải chứa một hướng dẫn chấm điểm chi tiết, chia thành nhiều ý nhỏ, rõ ràng để giáo viên có thể dựa vào đó để chấm bài. **QUAN TRỌNG: Mỗi ý trong hướng dẫn chấm phải nằm trên một dòng riêng biệt.**

    Hãy trả về kết quả dưới dạng một đối tượng JSON duy nhất, tuân thủ nghiêm ngặt theo schema đã định nghĩa. Không thêm bất kỳ văn bản giải thích nào khác ngoài JSON.
    `;
    
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });
    
    const jsonString = response.text;
    if (!jsonString) {
      throw new Error("AI đã trả về một phản hồi trống. Vui lòng thử lại hoặc điều chỉnh thông tin đầu vào.");
    }
    const parsedData = JSON.parse(jsonString) as GeneratedData;
    return parsedData;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw error; // Ném lại lỗi ban đầu để component UI xử lý
  }
}
