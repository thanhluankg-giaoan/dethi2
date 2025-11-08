import { Document, Packer, Paragraph, Table, TableCell, TableRow, TextRun, AlignmentType, WidthType, VerticalAlign, BorderStyle, HeadingLevel } from 'docx';
import saveAs from 'file-saver';
import type { GeneralInfo, ExamMatrix, ExamSection, ExamQuestion, KnowledgeArea } from '../types';

const formatDocValue = (value: number, isPoints: boolean = false): string => {
    if (isPoints) {
        const roundedValue = Number(value.toFixed(2));
        if (roundedValue === 0) return '';
        // This converts e.g. 1.50 to "1.5" and 2.00 to "2"
        return String(roundedValue);
    }
    // This is for counts
    return value === 0 ? '' : String(value);
};

const createHeader = (generalInfo: GeneralInfo): Table => {
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [4500, 4500],
        borders: {
            top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
        },
        rows: [
            new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({ text: generalInfo.managingUnit.toUpperCase(), style: "headerStyle" }),
                            new Paragraph({ text: generalInfo.schoolName.toUpperCase(), style: "headerStyle" }),
                        ],
                        verticalAlign: VerticalAlign.CENTER,
                    }),
                    new TableCell({
                        children: [
                            new Paragraph({ text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", style: "headerStyle" }),
                            new Paragraph({ text: "Độc lập - Tự do - Hạnh phúc", alignment: AlignmentType.CENTER, style: "headerStyle" }),
                        ],
                    }),
                ],
            }),
        ],
    });
};

const createFooter = (): Table => {
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [4500, 4500],
        borders: {
            top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
        },
        rows: [
             new TableRow({
                children: [
                     new TableCell({ children: [new Paragraph("")] }),
                     new TableCell({
                        children: [new Paragraph({
                            text: `Thạnh Yên, ngày .... tháng .... năm ....`,
                            alignment: AlignmentType.CENTER,
                            style: "italicStyle",
                        })]
                    }),
                ],
            }),
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({ text: "DUYỆT CỦA HIỆU TRƯỞỞNG", style: "boldStyle" })]
                    }),
                    new TableCell({
                        children: [new Paragraph({ text: "NGƯỜI LẬP MA TRẬN", style: "boldStyle" })]
                    }),
                ],
            }),
        ],
    });
};


export const generateMatrixDoc = (generalInfo: GeneralInfo, matrix: ExamMatrix, exam: ExamSection[]) => {
    const { rows, totals } = matrix;

    let qCounter = 1;
    const allQuestions = exam.flatMap(section =>
      section.questions.map(q => ({
        ...q,
        knowledgeArea: section.knowledgeArea,
        globalIndex: qCounter++,
      }))
    );

    const getQuestionNumbers = (knowledgeArea: string, level: 1 | 2 | 3, type: 'multiple_choice' | 'essay'): string => {
      const numbers = allQuestions
        .filter(q => q.knowledgeArea === knowledgeArea && q.level === level && q.type === type)
        .map(q => q.globalIndex);
      return numbers.length > 0 ? numbers.join(', ') : ' ';
    };

    const total_level1_mc_points = rows.reduce((acc, row) => acc + row.level1_mc_points, 0);
    const total_level1_essay_points = rows.reduce((acc, row) => acc + row.level1_essay_points, 0);
    const total_level2_mc_points = rows.reduce((acc, row) => acc + row.level2_mc_points, 0);
    const total_level2_essay_points = rows.reduce((acc, row) => acc + row.level2_essay_points, 0);
    const total_level3_mc_points = rows.reduce((acc, row) => acc + row.level3_mc_points, 0);
    const total_level3_essay_points = rows.reduce((acc, row) => acc + row.level3_essay_points, 0);
    const total_mc_points = total_level1_mc_points + total_level2_mc_points + total_level3_mc_points;
    const total_essay_points = total_level1_essay_points + total_level2_essay_points + total_level3_essay_points;

    const doc = new Document({
        styles: {
            paragraphStyles: [
                { id: "normalStyle", name: "Normal", run: { font: "Times New Roman", size: 26 }, paragraph: { spacing: { before: 0, after: 0 } } },
                { id: "headerStyle", name: "Header", basedOn: "Normal", run: { bold: true }, paragraph: { alignment: AlignmentType.CENTER } },
                { id: "titleStyle", name: "Title", basedOn: "Normal", run: { bold: true, size: 28 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 100 } } },
                { id: "boldStyle", name: "Bold", basedOn: "Normal", run: { bold: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 100 } } },
                { id: "italicStyle", name: "Italic", basedOn: "Normal", run: { italics: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 200 } } },
                { id: "tableHeader", name: "Table Header", basedOn: "Normal", run: { bold: true, size: 26 }, paragraph: { alignment: AlignmentType.CENTER } },
                { id: "tableCell", name: "Table Cell", basedOn: "Normal", run: { size: 26 }, paragraph: { alignment: AlignmentType.CENTER } },
            ]
        },
        sections: [{
            children: [
                createHeader(generalInfo),
                new Paragraph({ text: `MA TRẬN CÂU HỎI ĐỀ KIỂM TRA ${generalInfo.semester.toUpperCase()}`, style: "titleStyle" }),
                new Paragraph({ text: `MÔN: ${generalInfo.subject.toUpperCase()} - ${generalInfo.grade.toUpperCase()}`, style: "titleStyle" }),
                new Paragraph({ text: `NĂM HỌC: ${generalInfo.schoolYear}`, style: "titleStyle" }),
                new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    columnWidths: [2600, 1200, 650, 650, 650, 650, 650, 650, 650, 650],
                    rows: [
                         new TableRow({
                            children: [
                                new TableCell({ children: [new Paragraph({ text: "Mạch kiến thức, kĩ năng", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER, rowSpan: 2 }),
                                new TableCell({ children: [new Paragraph({ text: "", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER, rowSpan: 2 }),
                                new TableCell({ children: [new Paragraph({ text: "Mức 1", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER, columnSpan: 2 }),
                                new TableCell({ children: [new Paragraph({ text: "Mức 2", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER, columnSpan: 2 }),
                                new TableCell({ children: [new Paragraph({ text: "Mức 3", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER, columnSpan: 2 }),
                                new TableCell({ children: [new Paragraph({ text: "Tổng cộng", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER, columnSpan: 2 }),
                            ]
                        }),
                        new TableRow({
                            children: ["TN", "TL", "TN", "TL", "TN", "TL", "TN", "TL"].map(text => new TableCell({ children: [new Paragraph({ text, style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }))
                        }),
                        ...rows.flatMap(row => {
                           const total_mc_count_row = row.level1_mc_count + row.level2_mc_count + row.level3_mc_count;
                           const total_essay_count_row = row.level1_essay_count + row.level2_essay_count + row.level3_essay_count;
                           const total_mc_points_row = row.level1_mc_points + row.level2_mc_points + row.level3_mc_points;
                           const total_essay_points_row = row.level1_essay_points + row.level2_essay_points + row.level3_essay_points;
                           return [
                           new TableRow({
                               children: [
                                   new TableCell({ children: [new Paragraph({ text: row.knowledgeArea, style: "tableCell", run: { bold: true } })], rowSpan: 3, verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: "Số câu", style: "tableCell", run: { bold: true } })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level1_mc_count), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level1_essay_count), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level2_mc_count), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level2_essay_count), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level3_mc_count), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level3_essay_count), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(total_mc_count_row), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(total_essay_count_row), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                               ]
                           }),
                           new TableRow({
                               children: [
                                   new TableCell({ children: [new Paragraph({ text: "Câu số", style: "tableCell", run: { italics: true } })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: getQuestionNumbers(row.knowledgeArea, 1, 'multiple_choice'), style: "tableCell", run: { italics: true } })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: getQuestionNumbers(row.knowledgeArea, 1, 'essay'), style: "tableCell", run: { italics: true } })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: getQuestionNumbers(row.knowledgeArea, 2, 'multiple_choice'), style: "tableCell", run: { italics: true } })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: getQuestionNumbers(row.knowledgeArea, 2, 'essay'), style: "tableCell", run: { italics: true } })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: getQuestionNumbers(row.knowledgeArea, 3, 'multiple_choice'), style: "tableCell", run: { italics: true } })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: getQuestionNumbers(row.knowledgeArea, 3, 'essay'), style: "tableCell", run: { italics: true } })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: "", style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: "", style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                               ]
                           }),
                           new TableRow({
                               children: [
                                   new TableCell({ children: [new Paragraph({ text: "Số điểm", style: "tableCell", run: { bold: true } })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level1_mc_points, true), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level1_essay_points, true), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level2_mc_points, true), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level2_essay_points, true), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level3_mc_points, true), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(row.level3_essay_points, true), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(total_mc_points_row, true), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                                   new TableCell({ children: [new Paragraph({ text: formatDocValue(total_essay_points_row, true), style: "tableCell" })], verticalAlign: VerticalAlign.CENTER }),
                               ]
                           }),
                        ]}),
                         new TableRow({
                           children: [
                               new TableCell({ children: [new Paragraph({ text: "Tổng", style: "tableHeader" })], rowSpan: 3, verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: "Số câu", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(totals.total_level1_mc_count), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(totals.total_level1_essay_count), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(totals.total_level2_mc_count), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(totals.total_level2_essay_count), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(totals.total_level3_mc_count), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(totals.total_level3_essay_count), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(totals.total_mc_count), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(totals.total_essay_count), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                           ]
                        }),
                        new TableRow({
                           children: [
                               new TableCell({ children: [new Paragraph({ text: "Số điểm", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(total_level1_mc_points, true), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(total_level1_essay_points, true), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(total_level2_mc_points, true), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(total_level2_essay_points, true), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(total_level3_mc_points, true), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(total_level3_essay_points, true), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(total_mc_points, true), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: formatDocValue(total_essay_points, true), style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                           ]
                        }),
                        new TableRow({
                           children: [
                               new TableCell({ children: [new Paragraph({ text: "Tỷ lệ %", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: totals.total_level1_points > 0 ? `${((totals.total_level1_points / totals.total_points) * 100).toFixed(0)}%` : '', style: "tableHeader" })], columnSpan: 2, verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: totals.total_level2_points > 0 ? `${((totals.total_level2_points / totals.total_points) * 100).toFixed(0)}%` : '', style: "tableHeader" })], columnSpan: 2, verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: totals.total_level3_points > 0 ? `${((totals.total_level3_points / totals.total_points) * 100).toFixed(0)}%` : '', style: "tableHeader" })], columnSpan: 2, verticalAlign: VerticalAlign.CENTER }),
                               new TableCell({ children: [new Paragraph({ text: "100%", style: "tableHeader" })], columnSpan: 2, verticalAlign: VerticalAlign.CENTER }),
                           ]
                        }),
                    ],
                }),
                createFooter(),
            ]
        }],
    });
    
    Packer.toBlob(doc).then(blob => {
        saveAs(blob, `ma_tran_de_${generalInfo.subject}_${generalInfo.grade}.docx`);
    });
};

const createExamHeader = (generalInfo: GeneralInfo): Table => {
    const gradeNumber = generalInfo.grade.replace(/\D/g, ''); // "Lớp 5" -> "5"
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [4500, 4500],
        borders: {
            top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
        },
        rows: [
            new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({ text: `ĐƠN VỊ QUẢN LÝ: ${generalInfo.managingUnit.toUpperCase()}`, style: "normalStyle" }),
                            new Paragraph({ text: `TRƯỜNG: ${generalInfo.schoolName.toUpperCase()}`, style: "normalStyle" }),
                            new Paragraph({ text: `Lớp: ${gradeNumber}/…………………………`, style: "normalStyle" }),
                            new Paragraph({ text: `Họ và tên: ………………………`, style: "normalStyle" }),
                        ],
                        verticalAlign: VerticalAlign.TOP,
                    }),
                    new TableCell({
                        children: [
                            new Paragraph({ text: `Đề kiểm tra ${generalInfo.semester}, năm học ${generalInfo.schoolYear}`, style: "boldStyle", alignment: AlignmentType.CENTER }),
                            new Paragraph({ text: `Môn: ${generalInfo.subject} - Lớp ${gradeNumber}`, style: "boldStyle", alignment: AlignmentType.CENTER }),
                            new Paragraph({ text: `Ngày kiểm tra:……./……/…..`, style: "normalStyle", alignment: AlignmentType.CENTER }),
                            new Paragraph({ text: `(Không kể thời gian phát đề)`, style: "italicStyle", alignment: AlignmentType.CENTER }),
                        ],
                        verticalAlign: VerticalAlign.TOP,
                    }),
                ],
            }),
        ],
    });
};

const createScoreSection = (): Table => {
     return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [2000, 7000],
        rows: [
            new TableRow({
                children: [
                    new TableCell({
                        children: [new Paragraph({ text: "Điểm", style: "boldStyle", alignment: AlignmentType.CENTER })],
                    }),
                    new TableCell({
                        children: [new Paragraph({ text: "Nhận xét của giáo viên", style: "boldStyle", alignment: AlignmentType.CENTER })],
                    }),
                ],
            }),
            new TableRow({
                height: { value: 1000, rule: 'atLeast' }, // ~1.7cm height
                children: [
                    new TableCell({
                        children: [new Paragraph("")],
                        verticalAlign: VerticalAlign.TOP,
                    }),
                    new TableCell({
                        children: [
                            new Paragraph("..................................................................................."),
                            new Paragraph("..................................................................................."),
                        ],
                         verticalAlign: VerticalAlign.TOP,
                    }),
                ],
            }),
        ],
    });
}

function numberToRoman(num: number): string {
    const roman: { [key: number]: string } = {
        1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V',
    };
    return roman[num] || String(num);
}

export const generateExamDoc = (generalInfo: GeneralInfo, exam: ExamSection[]) => {
    let questionCounter = 1;
    let partCounter = 1;

    const docChildren: (Paragraph | Table)[] = [
        createExamHeader(generalInfo),
        new Paragraph({ text: "", spacing: { after: 100 } }),
        createScoreSection(),
        new Paragraph({ text: "", spacing: { after: 200 } }),
    ];

    // Handle reading passage for Vietnamese exams
    const readingPassageSection = generalInfo.subject === 'Tiếng Việt' && exam.length > 0 && exam[0].readingPassage ? exam[0] : null;

    if (readingPassageSection) {
        const passage = readingPassageSection.readingPassage!;
        const passageParagraphs = passage
            .split('\n')
            .filter(line => line.trim() !== '')
            .map(line => new Paragraph({
                text: line.trim(),
                style: "readingPassageStyle",
                alignment: AlignmentType.JUSTIFIED,
                indent: { firstLine: "2cm" },
            }));

        const passageCell = new TableCell({
            children: passageParagraphs,
            borders: {
                top: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
                bottom: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
                left: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
                right: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
            },
            margins: { top: 100, bottom: 100, left: 150, right: 150 },
        });

        const passageTable = new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [new TableRow({ children: [passageCell] })],
            borders: {
                top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
                bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
                left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
                right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
                insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
                insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            },
        });
        
        docChildren.push(new Paragraph({ text: `PHẦN ${numberToRoman(partCounter++)}. ĐỌC THẦM`, style: "sectionHeading" }));
        docChildren.push(new Paragraph({ text: "Đọc thầm bài văn sau và trả lời các câu hỏi bên dưới:", style: "sectionInstruction" }));
        
        if (readingPassageSection.readingPassageTitle) {
            docChildren.push(new Paragraph({
                text: readingPassageSection.readingPassageTitle.toUpperCase(),
                style: "readingTitleStyle",
            }));
        }

        docChildren.push(passageTable);
        
        if (readingPassageSection.readingPassageAuthor) {
            docChildren.push(new Paragraph({
                text: readingPassageSection.readingPassageAuthor,
                style: "readingAuthorStyle",
            }));
        }

        docChildren.push(new Paragraph({ spacing: { after: 80 } }));
    }

    const mcQuestions = exam.flatMap(section => section.questions.filter(q => q.type === 'multiple_choice'));
    const essayQuestions = exam.flatMap(section => section.questions.filter(q => q.type === 'essay'));

    if (mcQuestions.length > 0) {
        docChildren.push(new Paragraph({ text: `PHẦN ${numberToRoman(partCounter++)}. TRẮC NGHIỆM`, style: "sectionHeading" }));
        docChildren.push(new Paragraph({ text: "(Em hãy khoanh tròn vào câu trả lời đúng)", style: "sectionInstruction" }));
        mcQuestions.forEach(q => {
            docChildren.push(new Paragraph({
                children: [
                    new TextRun({ text: `Câu ${questionCounter++}: `, bold: true }),
                    new TextRun(q.question),
                ],
                style: "questionStyle"
            }));
            if (q.options) {
                const optionParas = q.options.map((opt, index) => {
                    const cleanOpt = opt.replace(/^[A-D]\.\s*/, '');
                    return new Paragraph({
                        children: [
                            new TextRun(`${String.fromCharCode(65 + index)}. `),
                            new TextRun(cleanOpt),
                        ],
                        style: "optionStyle",
                        indent: { left: 400 }
                    });
                });
                docChildren.push(...optionParas);
            }
             docChildren.push(new Paragraph({ spacing: { after: 40 } })); // space after each question
        });
    }

    if (essayQuestions.length > 0) {
        const title = readingPassageSection ? "TỰ LUẬN" : "THỰC HÀNH";
        docChildren.push(new Paragraph({ text: `PHẦN ${numberToRoman(partCounter++)}. ${title}`, style: "sectionHeading", spacing: { before: 100 } }));
        essayQuestions.forEach(q => {
            docChildren.push(new Paragraph({
                children: [
                    new TextRun({ text: `Câu ${questionCounter++}: `, bold: true }),
                    new TextRun(q.question),
                ],
                style: "questionStyle"
            }));
            docChildren.push(new Paragraph({ text: " ", spacing: { after: 600 } })); // Space for answer
        });
    }

    const doc = new Document({
         styles: {
            paragraphStyles: [
                { id: "normalStyle", name: "Normal", run: { font: "Times New Roman", size: 26 }, paragraph: { spacing: { before: 0, after: 40 } } },
                { id: "headerStyle", name: "Header", basedOn: "Normal", run: { bold: true }, paragraph: { alignment: AlignmentType.CENTER } },
                { id: "boldStyle", name: "Bold", basedOn: "Normal", run: { bold: true } },
                { id: "italicStyle", name: "Italic", basedOn: "Normal", run: { italics: true } },
                { id: "sectionHeading", name: "Section Heading", basedOn: "Normal", run: { bold: true, size: 26 }, paragraph: { spacing: { before: 120, after: 80 }, alignment: AlignmentType.LEFT } },
                { id: "sectionInstruction", name: "Section Instruction", basedOn: "Normal", run: { italics: true, size: 26 }, paragraph: { spacing: { after: 100 }, alignment: AlignmentType.LEFT } },
                { id: "questionStyle", name: "Question", basedOn: "Normal", run: { size: 26 }, paragraph: { spacing: { after: 60 } } },
                { id: "optionStyle", name: "Option", basedOn: "Normal", run: { size: 26 }, paragraph: { spacing: { after: 20 } } },
                { id: "readingPassageStyle", name: "Reading Passage", basedOn: "Normal", run: { size: 26 }, paragraph: { spacing: { after: 80 } } },
                { id: "readingTitleStyle", name: "Reading Title", basedOn: "Normal", run: { bold: true, size: 26 }, paragraph: { spacing: { before: 80, after: 120 }, alignment: AlignmentType.CENTER } },
                { id: "readingAuthorStyle", name: "Reading Author", basedOn: "Normal", run: { bold: true, size: 26 }, paragraph: { spacing: { before: 80 }, alignment: AlignmentType.RIGHT } },
            ]
        },
        sections: [{ children: docChildren }],
    });

    Packer.toBlob(doc).then(blob => {
        saveAs(blob, `de_thi_${generalInfo.subject}_${generalInfo.grade}.docx`);
    });
};


export const generateAnswerKeyDoc = (generalInfo: GeneralInfo, exam: ExamSection[], knowledgeAreas: KnowledgeArea[]) => {
    
    const getPoints = (question: ExamQuestion, knowledgeAreaName: string): number => {
        const area = knowledgeAreas.find(ka => ka.name === knowledgeAreaName);
        if (!area) return 0;

        const levelKey = `level${question.level}` as const;
        const levelDetail = area[levelKey];

        if (question.type === 'multiple_choice') {
            return levelDetail.mcPoints;
        }
        if (question.type === 'essay') {
            return levelDetail.essayPoints;
        }
        return 0;
    };
    
    const getAnswerWithContent = (question: ExamQuestion): string => {
        if (!question.options || !question.answer) return '';
        const index = question.options.findIndex(opt => opt === question.answer);
        if (index === -1) return question.answer; // Fallback
        
        const letter = String.fromCharCode(65 + index);
        const cleanAnswer = question.answer.replace(/^[A-D]\.\s*/, '');
        return `${letter}. ${cleanAnswer}`;
    };

    const docChildren: (Paragraph | Table)[] = [
        createHeader(generalInfo),
        new Paragraph({ text: `HƯỚNG DẪN CHẤM BÀI KIỂM TRA ${generalInfo.semester.toUpperCase()}`, style: "titleStyle" }),
        new Paragraph({ text: `MÔN: ${generalInfo.subject.toUpperCase()} - LỚP: ${generalInfo.grade.replace(/\D/g, '')}`, style: "titleStyle" }),
        new Paragraph({ spacing: { after: 100 } }),
    ];

    const allQuestions = exam.flatMap(section =>
        section.questions.map(q => ({ ...q, knowledgeArea: section.knowledgeArea }))
    );
    const mcQuestions = allQuestions.filter(q => q.type === 'multiple_choice');
    const essayQuestions = allQuestions.filter(q => q.type === 'essay');
    let essayQuestionCounter = mcQuestions.length + 1;

    if (mcQuestions.length > 0) {
        const totalMcPoints = mcQuestions.reduce((acc, q) => acc + getPoints(q, q.knowledgeArea), 0);
        docChildren.push(new Paragraph({ text: `I. PHẦN TRẮC NGHIỆM (${formatDocValue(totalMcPoints, true)} điểm)`, style: "sectionHeading" }));

        const headerRow = new TableRow({
            children: [
                new TableCell({ children: [new Paragraph({ text: "", style: "tableHeader" })] }),
                ...mcQuestions.map((q, index) => new TableCell({
                    children: [new Paragraph({ text: `Câu ${index + 1}`, style: "tableHeader" })],
                    verticalAlign: VerticalAlign.CENTER,
                }))
            ]
        });

        const answerRow = new TableRow({
            children: [
                new TableCell({ children: [new Paragraph({ text: "Đáp án", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                ...mcQuestions.map(q => new TableCell({
                    children: [new Paragraph({ text: getAnswerWithContent(q), style: "tableCell", alignment: AlignmentType.LEFT })],
                    verticalAlign: VerticalAlign.TOP,
                }))
            ]
        });
        
        const pointsRow = new TableRow({
            children: [
                new TableCell({ children: [new Paragraph({ text: "Số điểm", style: "tableHeader" })], verticalAlign: VerticalAlign.CENTER }),
                ...mcQuestions.map(q => new TableCell({
                    children: [new Paragraph({ text: formatDocValue(getPoints(q, q.knowledgeArea), true), style: "tableCell" })],
                    verticalAlign: VerticalAlign.CENTER,
                }))
            ]
        });

        const answerTable = new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            columnWidths: [1500, ...Array(mcQuestions.length).fill(7500 / mcQuestions.length)],
            rows: [headerRow, answerRow, pointsRow],
        });

        docChildren.push(answerTable);
        docChildren.push(new Paragraph({ spacing: { after: 100 } }));
    }

    if (essayQuestions.length > 0) {
        const totalEssayPoints = essayQuestions.reduce((acc, q) => acc + getPoints(q, q.knowledgeArea), 0);
        docChildren.push(new Paragraph({ text: `II. PHẦN TỰ LUẬN (${formatDocValue(totalEssayPoints, true)} điểm)`, style: "sectionHeading" }));

        essayQuestions.forEach(q => {
            const points = getPoints(q, q.knowledgeArea);
            docChildren.push(new Paragraph({
                children: [
                    new TextRun({ text: `Câu ${essayQuestionCounter++}: `, bold: true }),
                    new TextRun({ text: `(${formatDocValue(points, true)} điểm)`, italics: true }),
                ],
                style: "questionStyle"
            }));
            
            const answerParagraphs = (q.answer || 'Không có đáp án.')
              .split('\n')
              .filter(line => line.trim() !== '')
              .map(line => new Paragraph({ 
                  text: line.trim().replace(/^- \s*/, ''),
                  style: 'answerStyle',
                  numbering: {
                      reference: "answer-key-bullets",
                      level: 0,
                  }
                }));

            docChildren.push(...answerParagraphs);
            docChildren.push(new Paragraph({ spacing: { after: 40 } }));
        });
    }


    const doc = new Document({
        numbering: {
            config: [
                {
                    reference: "answer-key-bullets",
                    levels: [
                        {
                            level: 0,
                            format: "bullet",
                            text: "-",
                            alignment: AlignmentType.LEFT,
                            style: {
                                paragraph: {
                                    indent: { left: 720, hanging: 360 },
                                },
                            },
                        },
                    ],
                },
            ],
        },
        styles: {
           paragraphStyles: [
               { id: "normalStyle", name: "Normal", run: { font: "Times New Roman", size: 26 }, paragraph: { spacing: { before: 0, after: 40 } } },
               { id: "headerStyle", name: "Header", basedOn: "Normal", run: { bold: true }, paragraph: { alignment: AlignmentType.CENTER } },
               { id: "titleStyle", name: "Title", basedOn: "Normal", run: { bold: true, size: 28 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 80 } } },
               { id: "boldStyle", name: "Bold", basedOn: "Normal", run: { bold: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 100 } } },
               { id: "italicStyle", name: "Italic", basedOn: "Normal", run: { italics: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 200 } } },
               { id: "sectionHeading", name: "Section Heading", basedOn: "Normal", run: { bold: true, size: 26 }, paragraph: { spacing: { before: 120, after: 100 } } },
               { id: "tableHeader", name: "Table Header", basedOn: "Normal", run: { bold: true, size: 26 }, paragraph: { alignment: AlignmentType.CENTER } },
               { id: "tableCell", name: "Table Cell", basedOn: "Normal", run: { size: 26 }, paragraph: { alignment: AlignmentType.CENTER } },
               { id: "questionStyle", name: "Question", basedOn: "Normal", run: { size: 26 }, paragraph: { spacing: { after: 40 } } },
               { id: "answerStyle", name: "Answer", basedOn: "Normal", run: { size: 26 }, paragraph: { spacing: { after: 20 } } },
           ]
       },
       sections: [{ children: docChildren }],
   });

    Packer.toBlob(doc).then(blob => {
        saveAs(blob, `dap_an_${generalInfo.subject}_${generalInfo.grade}.docx`);
    });
};