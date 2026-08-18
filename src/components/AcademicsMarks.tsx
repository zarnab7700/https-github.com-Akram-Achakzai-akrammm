import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Plus, 
  FileSpreadsheet, 
  Upload, 
  User, 
  Check, 
  FileText, 
  Brain, 
  Calendar, 
  Layers, 
  Download,
  Percent,
  AlertTriangle,
  X,
  Trash2,
  Printer,
  Sparkles,
  Edit3,
  Search
} from 'lucide-react';
import { Cadet, ExamSchedule, CadetMarks, ClassLevel, SectionName, ExamType, SubjectMarks, UserRole } from '../types';

interface AcademicsMarksProps {
  cadets: Cadet[];
  setCadets?: React.Dispatch<React.SetStateAction<Cadet[]>>;
  marks: CadetMarks[];
  setMarks: React.Dispatch<React.SetStateAction<CadetMarks[]>>;
  activeRole: UserRole;
  onCadetClick?: (kit: string) => void;
}

// Deterministically resolves class level and section for a cadet
export function getCadetClassAndSection(cadet: Cadet, marks: CadetMarks[]): { classLevel: ClassLevel; section: SectionName } {
  // Try explicit cadet fields first
  if (cadet.classLevel) {
    return { classLevel: cadet.classLevel, section: cadet.section || 'A' };
  }

  // Next, see if there is an existing marks record that reveals their actual registered class
  const record = marks.find(m => m.kitNumber === cadet.kitNumber);
  if (record) {
    return { classLevel: record.classLevel, section: record.section };
  }

  // Fallback map:
  const num = parseInt(cadet.kitNumber) || 0;
  
  // Section index: 0 -> A, 1 -> B, 2 -> C
  const sectionIndex = num % 3;
  const sectionsList: SectionName[] = ['A', 'B', 'C'];
  const section = sectionsList[sectionIndex];

  // Assign class based on entryYear or kitNumber hash
  let classLevel: ClassLevel = '11';
  if (cadet.entryYear === '2026') {
    classLevel = '8';
  } else if (cadet.entryYear === '2025') {
    classLevel = '9';
  } else if (cadet.entryYear === '2024') {
    classLevel = '10';
  } else if (cadet.entryYear === '2023') {
    classLevel = '11';
  } else if (cadet.entryYear === '2022') {
    classLevel = '12';
  } else {
    // Other fallbacks
    const classIndex = num % 5;
    const classesList: ClassLevel[] = ['8', '9', '10', '11', '12'];
    classLevel = classesList[classIndex];
  }

  return { classLevel, section };
}

export default function AcademicsMarks({
  cadets,
  setCadets,
  marks,
  setMarks,
  activeRole,
  onCadetClick
}: AcademicsMarksProps) {
  // Assigned subjects preseed (for default teacher Prof. Amna Batool)
  const teacherAssignedSubjects = ["Physics", "General Science", "English", "Mathematics"];
  const [showAssignedOnly, setShowAssignedOnly] = useState<boolean>(activeRole === 'Teacher');

  // Local mock states for transferred examination schedule system
  const [exams, setExams] = useState<ExamSchedule[]>([]);

  // Tabs: 'schedules' | 'marks-entry'
  const [activeSubTab, setActiveSubTab] = useState<'schedules' | 'marks-entry'>('marks-entry');
  
  // Marks Entry Styles: 'subject' | 'individual' | 'bulk' | 'promotion'
  const [entryMode, setEntryMode] = useState<'subject' | 'individual' | 'bulk' | 'promotion'>('subject');

  // Filter conditions
  const [selectedClass, setSelectedClass] = useState<ClassLevel>('11');
  const [selectedSection, setSelectedSection] = useState<SectionName>('A');
  const [selectedExamType, setSelectedExamType] = useState<ExamType>('CP1');
  const [selectedSubject, setSelectedSubject] = useState<string>('Physics');

  // Individual entry state
  const [selectedKitNum, setSelectedKitNum] = useState<string>('');
  const [individualObtained, setIndividualObtained] = useState<number>(0);
  const [individualTotal, setIndividualTotal] = useState<number>(25);
  const [individualRemarks, setIndividualRemarks] = useState<string>('');
  const [showAllInDropdown, setShowAllInDropdown] = useState<boolean>(false);

  const maxMarksForExam = (selectedExamType === 'CP1' || selectedExamType === 'CP2') ? 25 : 100;

  const [hasSearched, setHasSearched] = useState<boolean>(false);

  // Class promotion states
  const [promoSearch, setPromoSearch] = useState<string>('');
  const [promoClass, setPromoClass] = useState<ClassLevel | 'all'>('all');
  const [promoSection, setPromoSection] = useState<SectionName | 'all'>('all');

  useEffect(() => {
    setHasSearched(false);
  }, [selectedClass, selectedSection, selectedExamType, selectedSubject]);

  useEffect(() => {
    setIndividualTotal(maxMarksForExam);
    if (individualObtained > maxMarksForExam) {
      setIndividualObtained(maxMarksForExam);
    }
  }, [selectedExamType, maxMarksForExam]);

  // Matrix subject entry state
  const [tempMarks, setTempMarks] = useState<{ [kitNumber: string]: string }>({});
  const [showMatrixUploader, setShowMatrixUploader] = useState<boolean>(false);
  const [matrixIsDragging, setMatrixIsDragging] = useState<boolean>(false);

  // Bulk CSV entry state
  const [csvText, setCsvText] = useState<string>('');
  const [bulkFeedback, setBulkFeedback] = useState<string>('');
  const [bulkSuccessCount, setBulkSuccessCount] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // New Exam Schedule state
  const [showAddSchedule, setShowAddSchedule] = useState(false);
  const [schClass, setSchClass] = useState<ClassLevel>('11');
  const [schExam, setSchExam] = useState<ExamType>('CP1');
  const [schSubject, setSchSubject] = useState('Mathematics');
  const [schDate, setSchDate] = useState('2026-06-25');
  const [schTime, setSchTime] = useState('09:00 - 10:30');
  const [schRoom, setSchRoom] = useState('Central Exam Hall A');

  // Examination schedule auto-generation & inline editing states
  const [showAutoGenerateForm, setShowAutoGenerateForm] = useState(false);
  const [autoGenScope, setAutoGenScope] = useState<'class' | 'batch' | 'all'>('class');
  const [autoGenClass, setAutoGenClass] = useState<ClassLevel>('11');
  const [autoGenBatch, setAutoGenBatch] = useState<string>('Jinnah');
  const [autoGenType, setAutoGenType] = useState<ExamType>('CP1');
  const [autoGenStartDate, setAutoGenStartDate] = useState<string>('2026-06-25');
  const [autoGenTime, setAutoGenTime] = useState<string>('09:00 - 11:30');
  const [autoGenLocation, setAutoGenLocation] = useState<string>('Central Exam Hall A');

  // Edit states
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState<string>('');
  const [editTime, setEditTime] = useState<string>('');
  const [editRoom, setEditRoom] = useState<string>('');
  const [editSubject, setEditSubject] = useState<string>('');

  const classes: ClassLevel[] = ['8', '9', '10', '11', '12'];
  const sections: SectionName[] = ['A', 'B', 'C'];
  const examTypes: ExamType[] = ['CP1', 'CP2', 'Midterm Examination', 'Pre-Board Examination'];

  const classSubjectsMap: Record<ClassLevel, string[]> = {
    '8': [
      'Computer Science',
      'English',
      'Urdu',
      'Islamiat',
      'Tarjumat ul Qurran',
      'General Science',
      'History/ Geography',
      'Mathematics'
    ],
    '9': [
      'Physics',
      'Chemistry',
      'Biology/ Computer Science',
      'Urdu',
      'English',
      'Islamiat',
      'Pakistan Study'
    ],
    '10': [
      'Physics',
      'Chemistry',
      'Biology/ Computer Science',
      'Urdu',
      'English',
      'Islamiat',
      'Pakistan Study'
    ],
    '11': [
      'English Literature',
      'Physics',
      'Chemistry',
      'Mathematics'
    ],
    '12': [
      'English Literature',
      'Physics',
      'Chemistry',
      'Mathematics'
    ]
  };

  const rawSubjectsList = classSubjectsMap[selectedClass] || [];
  const subjectsList = (activeRole === 'Teacher' && showAssignedOnly) 
    ? rawSubjectsList.filter(sub => teacherAssignedSubjects.includes(sub))
    : rawSubjectsList;
  const schSubjectsList = classSubjectsMap[schClass] || [];

  // Sync selectedSubject when selectedClass changes
  useEffect(() => {
    if (subjectsList.length > 0 && !subjectsList.includes(selectedSubject)) {
      setSelectedSubject(subjectsList[0]);
    }
  }, [selectedClass, selectedSubject, showAssignedOnly, activeRole]);

  // Sync schSubject when schClass changes
  useEffect(() => {
    const list = classSubjectsMap[schClass] || [];
    if (list.length > 0 && !list.includes(schSubject)) {
      setSchSubject(list[0]);
    }
  }, [schClass, schSubject]);

  // Dynamically filter cadets belonging to the currently selected class & section
  const filteredClassCadets = cadets.filter(c => {
    const { classLevel, section } = getCadetClassAndSection(c, marks);
    return classLevel === selectedClass && section === selectedSection;
  });

  // Keep individual entry kit target synced with filtered list
  useEffect(() => {
    if (!showAllInDropdown) {
      if (filteredClassCadets.length > 0) {
        setSelectedKitNum(filteredClassCadets[0].kitNumber);
      } else {
        setSelectedKitNum('');
      }
    } else {
      if (cadets.length > 0 && !cadets.some(c => c.kitNumber === selectedKitNum)) {
        setSelectedKitNum(cadets[0].kitNumber);
      }
    }
  }, [selectedClass, selectedSection, showAllInDropdown, cadets]);

  // Pre-populate Matrix Draft entries when selected filter parameters change
  useEffect(() => {
    const initialTempMarks: { [kitNumber: string]: string } = {};
    cadets.forEach(c => {
      const existingRecord = marks.find(m => m.kitNumber === c.kitNumber && m.examType === selectedExamType);
      const savedMarks = existingRecord?.subjects[selectedSubject]?.obtainedMarks;
      if (savedMarks !== undefined) {
        initialTempMarks[c.kitNumber] = savedMarks.toString();
      } else {
        initialTempMarks[c.kitNumber] = '';
      }
    });
    setTempMarks(initialTempMarks);
  }, [selectedClass, selectedSection, selectedExamType, selectedSubject, marks, cadets]);

  // Subject Matrix Spreadsheet Downloader and Parser
  const downloadSubjectMatrixTemplate = () => {
    let csvContent = "KitNumber,CadetName,ObtainedMarks\n";
    filteredClassCadets.forEach(c => {
      const escapedName = c.fullName.includes(',') ? `"${c.fullName}"` : c.fullName;
      csvContent += `${c.kitNumber},${escapedName},\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.setAttribute('download', `template_class_${selectedClass}_sec_${selectedSection}_${selectedSubject.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleMatrixCSVParse = (text: string) => {
    if (!text.trim()) {
      alert("Selected file appears to be empty.");
      return;
    }

    const rows = text.split('\n');
    let successfulParses = 0;
    const updatedTempMarks = { ...tempMarks };
    const warnings: string[] = [];

    rows.forEach((row, idx) => {
      if (idx === 0 && (row.toLowerCase().includes('kit') || row.toLowerCase().includes('name'))) return;
      if (!row.trim()) return;

      const cols = row.split(',');
      if (cols.length < 2) return;

      const kit = cols[0].trim();
      let obtainedStr = '';
      if (cols.length >= 3) {
        obtainedStr = cols[2].trim();
      } else {
        obtainedStr = cols[1].trim();
      }

      const obtainedVal = Number(obtainedStr);
      if (isNaN(obtainedVal) || obtainedStr === '') {
        warnings.push(`Row ${idx + 1}: Marks value "${obtainedStr}" is invalid or blank.`);
        return;
      }

      const cadet = cadets.find(c => c.kitNumber === kit);
      if (!cadet) {
        warnings.push(`Row ${idx + 1}: Cadet Kit "${kit}" not found in system registry.`);
        return;
      }

      const { classLevel, section } = getCadetClassAndSection(cadet, marks);
      if (classLevel !== selectedClass || section !== selectedSection) {
        warnings.push(`Row ${idx + 1}: Cadet ${cadet.fullName} (Kit ${kit}) is in Class ${classLevel}-${section}, not Class ${selectedClass}-${selectedSection}.`);
        return;
      }

      const cleanVal = Math.min(Math.max(obtainedVal, 0), maxMarksForExam);
      updatedTempMarks[kit] = cleanVal.toString();
      successfulParses++;
    });

    setTempMarks(updatedTempMarks);

    if (warnings.length > 0) {
      alert(`Import complete!\n\nSuccessfully loaded draft marks for ${successfulParses} cadets into columns.\n\nNote/Warnings:\n${warnings.slice(0, 3).join('\n')}${warnings.length > 3 ? `\n...and ${warnings.length - 3} other warnings.` : ''}\n\nReview the entries in the table and click 'Save Class Grid Marks' to finalize the entry.`);
    } else {
      alert(`Successfully loaded draft marks for ${successfulParses} cadets into columns!\n\nPlease review them in the Draft Numeric Inputs column below and click 'Save Class Grid Marks' to save.`);
    }
  };

  const handleMatrixDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setMatrixIsDragging(true);
  };

  const handleMatrixDragLeave = () => {
    setMatrixIsDragging(false);
  };

  const handleMatrixDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setMatrixIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        if (text) {
          handleMatrixCSVParse(text);
          setShowMatrixUploader(false);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleMatrixFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        if (text) {
          handleMatrixCSVParse(text);
          setShowMatrixUploader(false);
        }
      };
      reader.readAsText(file);
    }
  };

  // 1. New Exam Schedule Creation
  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const newSch: ExamSchedule = {
      id: `SCH-${Date.now()}`,
      examType: schExam,
      classLevel: schClass,
      subject: schSubject,
      date: schDate,
      time: schTime,
      location: schRoom
    };
    setExams([...exams, newSch]);
    setShowAddSchedule(false);
    alert(`Exam scheduled: ${schExam} - ${schSubject} for Class ${schClass} on ${schDate}`);
  };

  const handleAutoGenerateSchedules = (e: React.FormEvent) => {
    e.preventDefault();

    let targetClasses: ClassLevel[] = [];
    if (autoGenScope === 'class') {
      targetClasses = [autoGenClass];
    } else {
      targetClasses = ['8', '9', '10', '11', '12'];
    }

    const newlyGenerated: ExamSchedule[] = [];
    let scheduleStartDate = new Date(autoGenStartDate);

    targetClasses.forEach((cl) => {
      const subjects = classSubjectsMap[cl] || ['Mathematics', 'English', 'Physics', 'Chemistry'];
      
      subjects.forEach((sub, idx) => {
        const currentExamDate = new Date(scheduleStartDate);
        currentExamDate.setDate(scheduleStartDate.getDate() + idx);
        
        if (currentExamDate.getDay() === 0) { // If Sunday, shift by one more day
          currentExamDate.setDate(currentExamDate.getDate() + 1);
        }

        const dateStr = currentExamDate.toISOString().split('T')[0];

        const newSlot: ExamSchedule = {
          id: `SCH-${cl}-${autoGenType}-${idx}-${Math.floor(Math.random() * 10000)}`,
          examType: autoGenType,
          classLevel: cl,
          subject: sub,
          date: dateStr,
          time: autoGenTime,
          location: autoGenLocation
        };

        newlyGenerated.push(newSlot);
      });
    });

    setExams([...exams, ...newlyGenerated]);
    setShowAutoGenerateForm(false);
    alert(`Successfully auto-generated and seeded ${newlyGenerated.length} examination schedules sequentially matching parameters.`);
  };

  const handleDeleteSchedule = (id: string) => {
    if (confirm("Are you absolutely sure you want to delete this scheduled exam slot?")) {
      setExams(exams.filter(ex => ex.id !== id));
    }
  };

  const handleStartEditingSchedules = (ex: ExamSchedule) => {
    setEditingScheduleId(ex.id);
    setEditDate(ex.date);
    setEditTime(ex.time);
    setEditRoom(ex.location);
    setEditSubject(ex.subject);
  };

  const handleCancelEditingSchedules = () => {
    setEditingScheduleId(null);
  };

  const handleSaveEditingSchedules = (id: string) => {
    setExams(exams.map(ex => {
      if (ex.id === id) {
        return {
          ...ex,
          date: editDate,
          time: editTime,
          location: editRoom,
          subject: editSubject
        };
      }
      return ex;
    }));
    setEditingScheduleId(null);
  };

  const handleDownloadSchedulesPDF = () => {
    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        alert("Pop-up blocked. Please allow popups to export.");
        return;
      }
      const htmlContent = `
        <html>
          <head>
            <title>GCC Official Examination Schedule</title>
            <style>
              body { font-family: 'Helvetica', sans-serif; padding: 30, 20px; color: #111; }
              h1 { color: #1e1b4b; text-transform: uppercase; font-size: 18px; margin-bottom: 5px; }
              p { font-size: 11px; color: #555; font-family: monospace; margin-top: 0; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; }
              th { background-color: #1e1b4b; color: white; padding: 10px; text-transform: uppercase; text-align: left; }
              td { padding: 10px; border-bottom: 1px solid #ddd; }
              tr:nth-child(even) { background-color: #f9f9f9; }
            </style>
          </head>
          <body>
            <h1>Girls Cadet College Official Examination Calendars</h1>
            <p>COMPILED: ${new Date().toLocaleDateString()} • CENTRAL EXAMINATIONS DIVISION</p>
            <table>
              <thead>
                <tr>
                  <th>Exam Stage</th>
                  <th>Class Level</th>
                  <th>Course matter</th>
                  <th>Location / Hall</th>
                  <th>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                ${exams.map(ex => `
                  <tr>
                    <td><b>${ex.examType}</b></td>
                    <td>Class ${ex.classLevel}</td>
                    <td>${ex.subject}</td>
                    <td>${ex.location}</td>
                    <td>${ex.date} (${ex.time})</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <script>window.print();</script>
          </body>
        </html>
      `;
      printWindow.document.write(htmlContent);
      printWindow.document.close();
    } catch(err) {
      console.error(err);
    }
  };

  const handleDownloadSchedulesWord = () => {
    try {
      const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' "+
            "xmlns:w='urn:schemas-microsoft-com:office:word' "+
            "xmlns='http://www.w3.org/TR/REC-html40'>"+
            "<head><title>GCC Exam Schedule</title><style>"+
            "table { border-collapse:collapse; width:100%; font-family: Arial; font-size: 11pt; }"+
            "th { background-color: #1e1b4b; color: #ffffff; font-weight: bold; padding: 8px; border: 1px solid #000000; }"+
            "td { padding: 8px; border: 1px solid #000000; }"+
            "h2 { font-family: Arial; color: #1e1b4b; text-transform: uppercase; font-size: 16pt; }"+
            "</style></head><body>"+
            "<h2>Girls Cadet College Certified Examination Schedule</h2>"+
            "<p>Generated: " + new Date().toLocaleDateString() + "</p>"+
            "<table><thead><tr><th>Exam Stage</th><th>Class Target</th><th>Course matter</th><th>Location Room</th><th>Date and Time</th></tr></thead><tbody>";
      
      const rows = exams.map(ex => `
        <tr>
          <td><b>${ex.examType}</b></td>
          <td>Class ${ex.classLevel}</td>
          <td>${ex.subject}</td>
          <td>${ex.location}</td>
          <td>${ex.date} (${ex.time})</td>
        </tr>
      `).join('');

      const footer = "</tbody></table><br/><br/><h4>Authorized Registrar Stamp: __________________</h4></body></html>";
      
      const finalDoc = header + rows + footer;
      
      const blob = new Blob(['\ufeff' + finalDoc], {
        type: 'application/msword'
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GCC_Official_Exam_Schedule_${new Date().getFullYear()}.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error(err);
    }
  };

  // 2. Individual Student Marks Entry
  const handleSaveIndividualMarks = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKitNum) {
      alert("Invalid Kit Number");
      return;
    }

    const currentCadet = cadets.find(c => c.kitNumber === selectedKitNum);
    if (!currentCadet) return;

    const { classLevel: resClass, section: resSec } = getCadetClassAndSection(currentCadet, marks);

    // Check if marks record already exists
    const marksId = `M-${selectedKitNum}-${selectedExamType}`;
    const cleanObtained = Math.min(Math.max(individualObtained, 0), individualTotal);

    const existingIndex = marks.findIndex(m => m.id === marksId);

    if (existingIndex !== -1) {
      // Overwrite subject marks inside existing array
      const updated = [...marks];
      updated[existingIndex].subjects[selectedSubject] = {
        subject: selectedSubject,
        obtainedMarks: cleanObtained,
        totalMarks: individualTotal,
        remarks: individualRemarks || "Updated individually"
      };
      setMarks(updated);
    } else {
      // Create new cadet marks record
      const newMarks: CadetMarks = {
        id: marksId,
        kitNumber: selectedKitNum,
        examType: selectedExamType,
        academicYear: "2026",
        classLevel: resClass,
        section: resSec,
        subjects: {
          [selectedSubject]: {
            subject: selectedSubject,
            obtainedMarks: cleanObtained,
            totalMarks: individualTotal,
            remarks: individualRemarks || "Entered individually"
          }
        }
      };
      setMarks([...marks, newMarks]);
    }
    alert(`Successfully registered ${cleanObtained}/${individualTotal} for Kit ${selectedKitNum} in ${selectedSubject}!`);
  };

  // 3. Subject-wise Grid Entry Save
  const handleSaveGridMarks = () => {
    let saveCount = 0;
    const updatedMarks = [...marks];

    // Get cadets in this specific class level and section view
    const targets = cadets.filter(c => {
      const { classLevel, section } = getCadetClassAndSection(c, marks);
      return classLevel === selectedClass && section === selectedSection;
    });
    
    // For every cadet in selected class & section, record the input marks
    targets.forEach(cdt => {
      const markValueStr = tempMarks[cdt.kitNumber];
      if (markValueStr !== undefined && markValueStr !== '') {
        const markNum = Math.min(Math.max(Number(markValueStr), 0), maxMarksForExam);
        const marksId = `M-${cdt.kitNumber}-${selectedExamType}`;
        const existingIdx = updatedMarks.findIndex(m => m.id === marksId);

        if (existingIdx !== -1) {
          updatedMarks[existingIdx].subjects[selectedSubject] = {
            subject: selectedSubject,
            obtainedMarks: markNum,
            totalMarks: maxMarksForExam,
            remarks: "Saved via Subject Matrix"
          };
        } else {
          updatedMarks.push({
            id: marksId,
            kitNumber: cdt.kitNumber,
            examType: selectedExamType,
            academicYear: "2026",
            classLevel: selectedClass,
            section: selectedSection,
            subjects: {
              [selectedSubject]: {
                subject: selectedSubject,
                obtainedMarks: markNum,
                totalMarks: maxMarksForExam,
                remarks: "Saved via Subject Matrix"
              }
            }
          });
        }
        saveCount++;
      }
    });

    setMarks(updatedMarks);
    alert(`Matrix saved: Successfully updated subject grades of ${saveCount} cadets for Class ${selectedClass}-${selectedSection}!`);
  };

  // Helper to delete/clear marks for a single student on a selected subject
  const handleDeleteStudentMarks = (kitNumber: string) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete/clear the ${selectedSubject} marks for Cadet Kit ${kitNumber}?`);
    if (!confirmDelete) return;

    const updatedMarks = marks.map(m => {
      if (m.kitNumber === kitNumber && m.examType === selectedExamType) {
        const newSubjects = { ...m.subjects };
        delete newSubjects[selectedSubject];
        return {
          ...m,
          subjects: newSubjects
        };
      }
      return m;
    });
    setMarks(updatedMarks);
    
    // Also clear the buffer raw input if any
    const updatedTemp = { ...tempMarks };
    delete updatedTemp[kitNumber];
    setTempMarks(updatedTemp);
    
    alert(`Successfully deleted ${selectedSubject} grades for Cadet Kit ${kitNumber}.`);
  };

  // Helper to delete/clear selected individual student marks on form
  const handleDeleteIndividualMarks = () => {
    if (!selectedKitNum) return;
    const confirmDelete = window.confirm(`Are you sure you want to delete/clear the ${selectedSubject} marks for Cadet Kit ${selectedKitNum}?`);
    if (!confirmDelete) return;

    const updatedMarks = marks.map(m => {
      if (m.kitNumber === selectedKitNum && m.examType === selectedExamType) {
        const newSubjects = { ...m.subjects };
        delete newSubjects[selectedSubject];
        return {
          ...m,
          subjects: newSubjects
        };
      }
      return m;
    });
    setMarks(updatedMarks);
    setIndividualObtained(0);
    setIndividualRemarks('');
    alert(`Successfully deleted ${selectedSubject} records for Cadet Kit ${selectedKitNum}.`);
  };

  // High-fidelity Class Print Results sheet
  const handlePrintClassResults = () => {
    const targets = cadets.filter(c => {
      const { classLevel, section } = getCadetClassAndSection(c, marks);
      return classLevel === selectedClass && section === selectedSection;
    });

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Popup blocked! Please allow popups to compile and print class result sheets.");
      return;
    }

    const classSubs = classSubjectsMap[selectedClass] || [];

    let rowsHtml = '';
    targets.forEach(c => {
      const existingRecord = marks.find(m => m.kitNumber === c.kitNumber && m.examType === selectedExamType);
      
      let sumObtained = 0;
      let sumTotal = 0;
      let subjectCells = '';

      classSubs.forEach(sub => {
        const score = existingRecord?.subjects[sub]?.obtainedMarks;
        subjectCells += `<td style="border:1px solid #e2e8f0; padding:10px; text-align:center; font-family:monospace; font-weight:600;">${score !== undefined ? score : '<span style="color:#cbd5e1">—</span>'}</td>`;
        if (score !== undefined) {
          sumObtained += score;
          sumTotal += (selectedExamType === 'CP1' || selectedExamType === 'CP2') ? 25 : 100;
        }
      });

      const percentage = sumTotal > 0 ? Math.round((sumObtained / sumTotal) * 100) : null;
      const statusHtml = percentage !== null ? (percentage >= 50 ? '<span style="background-color:#ecfdf5;color:#047857;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:bold;border:1px solid #d1fae5;">PASS</span>' : '<span style="background-color:#fef2f2;color:#b91c1c;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:bold;border:1px solid #fee2e2;">FAIL</span>') : '<span style="color:#cbd5e1">—</span>';

      rowsHtml += `
        <tr style="border-bottom: 1px solid #e2e8f0; transition: background 0.15s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
          <td style="border:1px solid #e2e8f0; padding:10px; font-weight:800; font-family:monospace; color:#1e3a8a; background:#f8fafc;">Kit ${c.kitNumber}</td>
          <td style="border:1px solid #e2e8f0; padding:10px; font-weight:700; color:#1e293b;">${c.fullName}</td>
          ${subjectCells}
          <td style="border:1px solid #e2e8f0; padding:10px; text-align:center; font-weight:900; font-family:monospace; background:#f8fafc; color:#334155;">${sumTotal > 0 ? `${sumObtained}/${sumTotal}` : '—'}</td>
          <td style="border:1px solid #e2e8f0; padding:10px; text-align:center; font-weight:900; font-family:monospace; color:#2563eb; background:#eff6ff;">${percentage !== null ? `${percentage}%` : '—'}</td>
          <td style="border:1px solid #e2e8f0; padding:10px; text-align:center;">${statusHtml}</td>
        </tr>
      `;
    });

    let headerCells = '';
    classSubs.forEach(sub => {
      headerCells += `<th style="border:1px solid #e2e8f0; padding:12px 8px; background-color:#f1f5f9; color:#475569; font-size:10px; text-transform:uppercase; letter-spacing:0.5px; text-align:center;">${sub}</th>`;
    });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Class ${selectedClass}-${selectedSection} Grade Sheet - GCCQ</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
          <style>
            body { font-family: 'Inter', system-ui, sans-serif; padding: 40px; color: #1e293b; background: white; -webkit-print-color-adjust: exact; }
            table { width: 100%; border-collapse: collapse; margin-top: 24px; font-size: 12px; }
            h2, h3 { text-align: center; margin: 4px 0; font-weight: 800; }
            .header-banner { text-align: center; border-bottom: 3px double #0f172a; padding-bottom: 20px; margin-bottom: 30px; position: relative; }
            .logo-placeholder { font-size: 24px; font-weight: 900; letter-spacing: -0.5px; color: #1e3a8a; }
            .meta-info { display: flex; justify-content: space-between; font-size: 11px; font-family: monospace; font-weight: 600; margin-top: 20px; background: #f8fafc; padding: 12px 16px; border: 1px solid #e2e8f0; border-radius: 8px; }
            .college-logo-img { max-height: 55px; margin-bottom: 12px; display: inline-block; }
            @media print {
              .no-print { display: none; }
              body { padding: 0; }
            }
          </style>
        </head>
        <body onload="window.print();">
          <div class="header-banner">
            <!-- Printing dynamic college header -->
            <img class="college-logo-img" src="/gccq_logo.png" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1594122230689-45899d9e6f69?auto=format&fit=crop&w=80&q=80'; this.style.borderRadius='50%';" />
            <h2 class="logo-placeholder">GIRLS' CADET COLLEGE QUETTA</h2>
            <h3 style="color:#475569; font-size:-1px; tracking: 0.5px;">ACADEMIC GRADING & RESULTS PORTFOLIO</h3>
            <p style="font-size:10px; font-family:monospace; margin-top: 6px; color:#64748b; font-weight:600;">OFFICIAL TRANSCRIPTS BOARD REGISTRY CELL</p>
            
            <div class="meta-info">
              <div><strong>CLASS LEVEL:</strong> Class ${selectedClass} - Section ${selectedSection}</div>
              <div><strong>EXAMINATION ID:</strong> ${selectedExamType}</div>
              <div><strong>TERM / SESSION:</strong> Autumn Session 2026</div>
              <div><strong>GENERATED TIMELOG:</strong> ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}</div>
            </div>
          </div>
          
          <table>
            <thead>
              <tr style="border:1px solid #e2e8f0; text-align:left;">
                <th style="border:1px solid #e2e8f0; padding:12px; background-color:#f1f5f9; color:#475569; font-size:10px; text-transform:uppercase; letter-spacing:0.5px; width:90px;">KIT CARD</th>
                <th style="border:1px solid #e2e8f0; padding:12px; background-color:#f1f5f9; color:#475569; font-size:10px; text-transform:uppercase; letter-spacing:0.5px;">CADET NAME</th>
                ${headerCells}
                <th style="border:1px solid #e2e8f0; padding:12px; background-color:#f1f5f9; color:#475569; font-size:10px; text-transform:uppercase; letter-spacing:0.5px; text-align:center; width:100px;">AGGREGATE</th>
                <th style="border:1px solid #e2e8f0; padding:12px; background-color:#f1f5f9; color:#475569; font-size:10px; text-transform:uppercase; letter-spacing:0.5px; text-align:center; width:90px;">PERCENTAGE</th>
                <th style="border:1px solid #e2e8f0; padding:12px; background-color:#f1f5f9; color:#475569; font-size:10px; text-transform:uppercase; letter-spacing:0.5px; text-align:center; width:80px;">STATUS</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div style="margin-top: 120px; display: flex; justify-content: space-between; font-size: 11px; font-weight:bold; color: #475569;">
            <div style="border-top: 1.5px solid #64748b; width: 200px; text-align: center; padding-top: 8px;">Subject Matter Lecturer</div>
            <div style="border-top: 1.5px solid #64748b; width: 200px; text-align: center; padding-top: 8px;">Academic Block Auditor</div>
            <div style="border-top: 1.5px solid #64748b; width: 200px; text-align: center; padding-top: 8px;">Principal Registry Admin</div>
          </div>

          <p class="no-print" style="text-align:center; margin-top:50px;">
            <button onclick="window.print();" style="padding:12px 28px; background:#1e3a8a; color:white; font-weight:bold; border:none; border-radius:10px; cursor:pointer; font-family:'Inter',sans-serif;box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);">Print Report</button>
          </p>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // 4. Bulk CSV Parser simulation
  // Accepts text formatted like:
  // KitNumber,Subject,ObtainedMarks,TotalMarks
  // 402,Physics,89,100
  // 511,Physics,91,100
  const handleBulkCSVUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvText.trim()) {
      alert("Please paste or load valid CSV text values.");
      return;
    }

    const rows = csvText.split('\n');
    let successfulParses = 0;
    const updated = [...marks];
    let errors: string[] = [];

    rows.forEach((row, idx) => {
      if (idx === 0 && row.toLowerCase().includes('kit')) return; // skip header
      if (!row.trim()) return;

      const cols = row.split(',');
      if (cols.length < 3) {
        errors.push(`Row ${idx + 1} has insufficient columns: "${row}"`);
        return;
      }

      const kit = cols[0].trim();
      const subject = cols[1].trim();
      const obtainedVal = Number(cols[2].trim());
      const totalVal = cols[3] ? Number(cols[3].trim()) : maxMarksForExam;

      // Validate cadet exists
      const cadetExists = cadets.find(c => c.kitNumber === kit);
      if (!cadetExists) {
        errors.push(`Row ${idx + 1}: Cadet Kit Number "${kit}" not found in current system registry.`);
        return;
      }

      const marksId = `M-${kit}-${selectedExamType}`;
      const existingIdx = updated.findIndex(m => m.id === marksId);

      if (existingIdx !== -1) {
        updated[existingIdx].subjects[subject] = {
          subject,
          obtainedMarks: obtainedVal,
          totalMarks: totalVal,
          remarks: "Uploaded via Bulk Bulk CSV Wizard"
        };
      } else {
        updated.push({
          id: marksId,
          kitNumber: kit,
          examType: selectedExamType,
          academicYear: "2026",
          classLevel: selectedClass,
          section: selectedSection,
          subjects: {
            [subject]: {
              subject,
              obtainedMarks: obtainedVal,
              totalMarks: totalVal,
              remarks: "Uploaded via Bulk Bulk CSV Wizard"
            }
          }
        });
      }
      successfulParses++;
    });

    setMarks(updated);
    setBulkSuccessCount(successfulParses);
    setBulkFeedback(errors.length > 0 
      ? `Successfully loaded ${successfulParses} records. Errors encountered:\n${errors.join('\n')}`
      : `Complete success! Imported all ${successfulParses} cadet grades effortlessly.`
    );
  };

  const handleDownloadTemplate = () => {
    const header = "KitNumber,Subject,ObtainedMarks,TotalMarks\n";
    const body = cadets.map(c => `${c.kitNumber},${selectedSubject},85,100`).join('\n');
    const dataStr = "data:text/csv;charset=utf-8," + encodeURIComponent(header + body);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `GCC_Bulk_Marks_Template_${selectedSubject}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        if (text) {
          setCsvText(text);
          setBulkFeedback(`Successfully uploaded and parsed file "${file.name}" (${file.size} bytes). Review the template rows in the editor below and click 'Process Batch Sheet'!`);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        if (text) {
          setCsvText(text);
          setBulkFeedback(`Successfully loaded file "${file.name}" (${file.size} bytes). Review and verify rows in the text editor below, then click 'Process Batch Sheet'!`);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6" id="marks-examination-system">
      {/* MARKS PORTAL MAIN LAYOUT */}
      <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-neutral-800">Academic Grading Terminal</h3>
            
            {/* Class filter banner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-neutral-150">
              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">Class Level</label>
                <select 
                  value={selectedClass} 
                  onChange={(e) => setSelectedClass(e.target.value as ClassLevel)}
                  className="w-full bg-neutral-50 border p-2.5 rounded-lg text-xs"
                >
                  {classes.map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">Section Allocations</label>
                <select 
                  value={selectedSection} 
                  onChange={(e) => setSelectedSection(e.target.value as SectionName)}
                  className="w-full bg-neutral-50 border p-2.5 rounded-lg text-xs"
                >
                  {sections.map(s => <option key={s} value={s}>Section {s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">Subject Matter</label>
                <select 
                  value={selectedSubject} 
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full bg-neutral-50 border p-2.5 rounded-lg text-xs"
                >
                  {subjectsList.map(sub => (
                    <option key={sub} value={sub}>
                      {sub} {teacherAssignedSubjects.includes(sub) ? "⭐ (My Subject)" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">Testing Exam Scope</label>
                <select 
                  value={selectedExamType} 
                  onChange={(e) => setSelectedExamType(e.target.value as ExamType)}
                  className="w-full bg-neutral-50 border p-2.5 rounded-lg text-xs"
                >
                  {examTypes.map(et => <option key={et} value={et}>{et}</option>)}
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pt-2">
              {/* Optional Teacher Assignment Toggle */}
              {activeRole === 'Teacher' ? (
                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox"
                    id="chk-assigned-only"
                    checked={showAssignedOnly}
                    onChange={(e) => setShowAssignedOnly(e.target.checked)}
                    className="rounded border-neutral-300 text-indigo-900 focus:ring-indigo-700 h-4 w-4"
                  />
                  <label htmlFor="chk-assigned-only" className="text-xs font-bold text-indigo-950 cursor-pointer">
                    Show My Assigned Subjects Only
                  </label>
                </div>
              ) : <div />}

              <button 
                onClick={() => setHasSearched(true)}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm ${
                  hasSearched 
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-250 font-sans' 
                    : 'bg-indigo-900 text-white hover:bg-indigo-950 font-sans'
                }`}
              >
                {hasSearched ? (
                  <>
                    <Check size={14} /> Marksheet Active
                  </>
                ) : (
                  <>
                    <Search size={14} /> Apply Filter & Load Marksheet
                  </>
                )}
              </button>
            </div>

            {/* Sub Mode select */}
            <div className="flex flex-wrap items-center gap-2 text-xs pt-2">
              <button 
                id="mode-subject-matrix"
                onClick={() => setEntryMode('subject')}
                className={`px-3 py-1.5 rounded-lg font-bold border transition ${entryMode === 'subject' ? 'bg-indigo-50 text-indigo-900 border-indigo-200 shadow-sm font-bold' : 'bg-neutral-50 hover:bg-neutral-100 text-neutral-700'}`}
              >
                Subject-Wise Class Entry Matrix
              </button>
              <button 
                id="mode-individual-cadet"
                onClick={() => setEntryMode('individual')}
                className={`px-3 py-1.5 rounded-lg font-bold border transition ${entryMode === 'individual' ? 'bg-indigo-50 text-indigo-900 border-indigo-200 shadow-sm font-bold' : 'bg-neutral-50 hover:bg-neutral-100 text-neutral-700'}`}
              >
                Individual Cadet Entry Sheet
              </button>
              <button 
                id="mode-bulk-csv"
                onClick={() => setEntryMode('bulk')}
                className={`px-3 py-1.5 rounded-lg font-bold border transition ${entryMode === 'bulk' ? 'bg-indigo-50 text-indigo-900 border-indigo-200 shadow-sm font-bold' : 'bg-neutral-50 hover:bg-neutral-100 text-neutral-700'}`}
              >
                Bulk CSV / Excel Import Wizard
              </button>
              <button 
                id="mode-class-promotions"
                onClick={() => setEntryMode('promotion')}
                className={`px-3 py-1.5 rounded-lg font-bold border transition ${entryMode === 'promotion' ? 'bg-indigo-50 text-indigo-900 border-indigo-200 shadow-sm font-bold' : 'bg-neutral-50 hover:bg-neutral-100 text-neutral-700'}`}
              >
                🎓 End-of-Session Promotions
              </button>

              <button 
                id="btn-print-section-results"
                onClick={handlePrintClassResults}
                className="sm:ml-auto px-4 py-1.5 bg-indigo-900 border border-indigo-950 text-white hover:bg-indigo-950 rounded-lg font-bold flex items-center gap-1.5 transition text-xs shadow-xs"
              >
                <Printer size={14} />
                <span>Print Class {selectedClass}-{selectedSection} Results</span>
              </button>
            </div>
          </div>

          {/* DYNAMIC VIEW ACCORDING TO ENTRY MODE */}

          {(!hasSearched && entryMode !== 'promotion') ? (
            <div className="bg-white p-12 text-center border rounded-2xl border-neutral-150 text-neutral-500 shadow-sm flex flex-col items-center justify-center space-y-3 py-16">
              <div className="p-3.5 bg-indigo-50 text-indigo-900 rounded-full">
                <BookOpen size={24} />
              </div>
              <p className="text-sm font-bold text-slate-800 font-sans">Academic Records Hidden by Default</p>
              <p className="text-xs text-neutral-400 max-w-md font-sans">
                Please configure the Class Level, Section, Subject, and Testing Exam Scope filters above, then click the **Apply Filter & Load Marksheet** button to load the marksheet.
              </p>
              <button 
                onClick={() => setHasSearched(true)}
                className="mt-2 px-5 py-2.5 bg-indigo-900 hover:bg-indigo-950 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                <Check size={14} /> Load Marksheet Now
              </button>
            </div>
          ) : (
            <>
              {entryMode === 'subject' && (
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h4 className="font-bold text-neutral-800 text-sm">Class Grade Grid Entry Matrix</h4>
                  <p className="text-xs text-neutral-500 font-sans">Keying in scores out of <span className="font-semibold text-neutral-750">{maxMarksForExam} total marks</span> for <span className="underline decoration-indigo-300 font-bold text-indigo-950">{selectedSubject}</span> in Class <span className="font-bold">{selectedClass}-{selectedSection}</span></p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button 
                    id="btn-trigger-matrix-import"
                    onClick={() => setShowMatrixUploader(!showMatrixUploader)}
                    className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 border border-neutral-200"
                  >
                    <Upload size={14} /> {showMatrixUploader ? "Hide Import" : "Upload CSV/Excel"}
                  </button>
                  <button 
                    id="btn-save-matrix"
                    onClick={handleSaveGridMarks}
                    className="bg-indigo-900 hover:bg-indigo-950 text-white text-xs font-bold px-4 py-2 rounded-xl transition shadow-sm"
                  >
                    Save Class Grid Marks
                  </button>
                </div>
              </div>

              {showMatrixUploader && (
                <div className="p-4 bg-indigo-50/40 border border-indigo-100/60 rounded-2xl space-y-3 animate-fade-in">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div>
                      <h5 className="text-xs font-bold text-indigo-950">Option: Upload Class CSV / Excel Sheet</h5>
                      <p className="text-[11px] text-neutral-500 font-sans mt-0.5">Loads grades directly into the Draft Numeric Inputs column</p>
                    </div>
                    <button 
                      id="btn-download-matrix-template"
                      type="button"
                      onClick={downloadSubjectMatrixTemplate}
                      className="text-xs font-bold text-indigo-900 bg-white border border-indigo-200 hover:bg-indigo-50 px-3 py-1.5 rounded-lg flex items-center gap-1 shrink-0 shadow-2xs"
                      title="Download pre-populated student checklist template for this class"
                    >
                      <Download size={13} /> Download Pre-Populated Template
                    </button>
                  </div>

                  {/* Drag and Drop Zone for Matrix Uploader */}
                  <div 
                    id="matrix-dropzone"
                    onDragOver={handleMatrixDragOver}
                    onDragLeave={handleMatrixDragLeave}
                    onDrop={handleMatrixDrop}
                    className={`border-2 border-dashed rounded-xl p-5 text-center transition ${matrixIsDragging ? 'border-indigo-650 bg-indigo-50/50' : 'border-neutral-200 hover:border-indigo-400 bg-white'}`}
                  >
                    <div className="flex flex-col items-center justify-center space-y-1">
                      <div className="p-2 bg-indigo-50 text-indigo-700 rounded-full">
                        <FileSpreadsheet size={16} />
                      </div>
                      <p className="text-xs text-neutral-800">
                        Drag and drop your spreadsheet file here, or{" "}
                        <label className="text-indigo-700 font-semibold cursor-pointer underline hover:text-indigo-900 relative inline">
                          browse files
                          <input 
                            type="file" 
                            accept=".csv,.txt" 
                            onChange={handleMatrixFileChange} 
                            className="hidden" 
                          />
                        </label>
                      </p>
                      <p className="text-[10px] text-neutral-400 font-mono">Format columns should be: KitNumber, CadetName, ObtainedMarks</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="border border-neutral-100 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-neutral-50 font-mono text-neutral-600 border-b">
                      <th className="p-3 w-40">Kit Card</th>
                      <th className="p-3">Cadet Name</th>
                      <th className="p-3 text-center">Batch Group</th>
                      <th className="p-3">Recorded Marks (Saved)</th>
                      <th className="p-3 w-40 text-right">Draft Numeric Input</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-xs">
                    {filteredClassCadets.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-neutral-500 italic">
                          No cadets are currently registered in Class {selectedClass}, Section {selectedSection}.
                          <p className="text-[11px] mt-1 text-neutral-400 font-sans">You can use Cadet Management to enroll cadets or reallocate portfolios.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredClassCadets.map(c => {
                        const existingRecord = marks.find(m => m.kitNumber === c.kitNumber && m.examType === selectedExamType);
                        const savedMarks = existingRecord?.subjects[selectedSubject]?.obtainedMarks;
                        
                        return (
                          <tr key={c.kitNumber} className="hover:bg-neutral-50/50">
                            <td className="p-3 font-bold font-mono text-neutral-700">Kit {c.kitNumber}</td>
                            <td className="p-3 font-semibold text-neutral-800">
                              <button
                                onClick={() => onCadetClick && onCadetClick(c.kitNumber)}
                                className="font-bold text-indigo-600 hover:text-indigo-850 hover:underline text-left cursor-pointer transition duration-150"
                                title="Click to view full Student Overview"
                              >
                                {c.fullName}
                              </button>
                            </td>
                            <td className="p-3 text-center font-medium text-neutral-500">{c.batch.split(' - ')[0]}</td>
                            <td className="p-3">
                              {savedMarks !== undefined ? (
                                <div className="flex items-center gap-2">
                                  <span className="bg-indigo-50 text-indigo-900 px-2 py-1 rounded font-bold border border-indigo-100 shadow-2xs">
                                    {savedMarks} / {existingRecord?.subjects[selectedSubject]?.totalMarks || maxMarksForExam}
                                  </span>
                                  {(activeRole === 'Teacher' || activeRole === 'Admin') && (
                                    <button 
                                      onClick={() => handleDeleteStudentMarks(c.kitNumber)}
                                      className="p-1 hover:bg-rose-50 text-rose-600 rounded-lg hover:text-rose-800 transition"
                                      title="Delete student marks"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <span className="text-red-500 font-medium italic">Unassigned</span>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <input 
                                type="number" 
                                placeholder={`0 - ${maxMarksForExam}`}
                                value={tempMarks[c.kitNumber] || ''}
                                onChange={(e) => setTempMarks({ ...tempMarks, [c.kitNumber]: e.target.value })}
                                className="w-24 border border-neutral-200 rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-600 text-center text-xs"
                              />
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {entryMode === 'individual' && (
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-xs max-w-2xl mx-auto space-y-4">
              <h4 className="font-bold text-neutral-800 text-sm">Individual Cadet Transcript Sheet</h4>
              
              <form onSubmit={handleSaveIndividualMarks} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-semibold text-neutral-700 block">Cadet Kit Number Target</label>
                      <label className="text-[10px] text-indigo-700 font-bold flex items-center gap-1 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={showAllInDropdown} 
                          onChange={(e) => setShowAllInDropdown(e.target.checked)}
                          className="rounded border-neutral-300 text-indigo-900 focus:ring-indigo-700 size-3"
                        />
                        Show All College Cadets
                      </label>
                    </div>
                    <select 
                      value={selectedKitNum}
                      onChange={(e) => setSelectedKitNum(e.target.value)}
                      className="w-full bg-neutral-50 border p-2.5 rounded-lg text-xs font-medium text-neutral-800 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
                      required
                    >
                      {!selectedKitNum && <option value="">-- No Cadet Found --</option>}
                      {showAllInDropdown ? (
                        cadets.map(cdt => {
                          const { classLevel, section } = getCadetClassAndSection(cdt, marks);
                          return (
                            <option key={cdt.kitNumber} value={cdt.kitNumber}>
                              Kit {cdt.kitNumber} - {cdt.fullName} (Class {classLevel}-{section})
                            </option>
                          );
                        })
                      ) : (
                        filteredClassCadets.map(cdt => (
                          <option key={cdt.kitNumber} value={cdt.kitNumber}>
                            Kit {cdt.kitNumber} - {cdt.fullName}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Selected Subject</label>
                    <input 
                      type="text" 
                      value={selectedSubject} 
                      disabled 
                      className="w-full bg-neutral-100 border p-2.5 rounded-lg text-xs text-neutral-500 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Obtained Score</label>
                    <input 
                      type="number" 
                      required
                      min={0}
                      max={individualTotal}
                      value={individualObtained}
                      onChange={(e) => setIndividualObtained(Number(e.target.value))}
                      className="w-full bg-neutral-50 border p-2.5 rounded-lg text-xs text-center font-bold text-neutral-800 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Total Score</label>
                    <input 
                      type="number" 
                      required
                      value={individualTotal}
                      onChange={(e) => setIndividualTotal(Number(e.target.value))}
                      className="w-full bg-neutral-50 border p-2.5 rounded-lg text-xs text-center font-bold text-neutral-800 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 block mb-1">Teacher Remarks (Welfare / Academic)</label>
                  <textarea 
                    value={individualRemarks}
                    placeholder="Enter visual remarks like 'Excellent progress' or 'Needs remedial coaching'"
                    onChange={(e) => setIndividualRemarks(e.target.value)}
                    rows={2}
                    className="w-full border p-2.5 rounded-lg text-xs text-neutral-800 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button 
                    id="btn-individual-save"
                    type="submit"
                    disabled={!selectedKitNum}
                    className="flex-1 py-2.5 bg-indigo-900 text-white font-bold rounded-xl text-xs transition hover:bg-indigo-950 disabled:bg-neutral-250 disabled:text-neutral-400"
                  >
                    Post Individual Marks
                  </button>
                  {selectedKitNum && (activeRole === 'Teacher' || activeRole === 'Admin') && (
                    <button 
                      id="btn-individual-delete"
                      type="button"
                      onClick={handleDeleteIndividualMarks}
                      className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl border border-rose-200 text-xs transition flex items-center gap-1 shrink-0"
                    >
                      <Trash2 size={14} />
                      <span>Delete / Clear</span>
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          {entryMode === 'bulk' && (
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <div>
                  <h4 className="font-bold text-neutral-800 text-sm">Bulk Excel / CSV Grading Parser</h4>
                  <p className="text-xs text-neutral-500 font-sans">Paste spreadsheet entries or upload spreadsheet files safely</p>
                </div>
                <button 
                  id="btn-download-template"
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="bg-indigo-55 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition"
                >
                  <Download size={14} /> Download Cadet Template
                </button>
              </div>

              {/* Flexiable Drag and drop support */}
              <div 
                id="bulk-csv-dropzone"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition ${isDragging ? 'border-indigo-600 bg-indigo-50/50' : 'border-neutral-200 hover:border-indigo-400 bg-neutral-50/30'}`}
              >
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="p-3 bg-indigo-50 text-indigo-700 rounded-full">
                    <Upload size={22} />
                  </div>
                  <p className="text-xs font-semibold text-neutral-800">
                    Drag and drop your CSV grade spreadsheet here, or{" "}
                    <label className="text-indigo-600 cursor-pointer underline hover:text-indigo-800 relative inline">
                      browse logs
                      <input 
                        type="file" 
                        accept=".csv,.txt" 
                        onChange={handleFileChange} 
                        className="hidden" 
                      />
                    </label>
                  </p>
                  <p className="text-[10px] text-neutral-400 font-mono">Supports template columns: KitNumber, Subject, ObtainedMarks, TotalMarks</p>
                </div>
              </div>

              <div id="bulk-csv-instructions" className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-150 text-xs text-neutral-600 space-y-1">
                <p className="font-bold text-neutral-700 flex items-center gap-1">
                  <AlertTriangle size={14} className="text-amber-500 shrink-0" /> Instructions for bulk copying:
                </p>
                <ol className="list-decimal pl-5 space-y-0.5 text-[11px] leading-relaxed">
                  <li>Download the template matching current subjects, or align layout columns as: <span className="font-mono bg-neutral-200 text-neutral-700 px-1 py-0.5 rounded text-[10px]">KitNumber,Subject,ObtainedMarks,TotalMarks</span>.</li>
                  <li>Verify subject names exactly match standard list (e.g., <span className="font-bold">Physics</span>, <span className="font-bold">English Literature</span>, <span className="font-bold">Chemistry</span>, <span className="font-bold">Mathematics</span>).</li>
                  <li>Paste raw CSV records or modify values loaded inside the text editor below, then process.</li>
                </ol>
              </div>

              <form onSubmit={handleBulkCSVUpload} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">Raw CSV Records text editor</label>
                  <textarea 
                    required 
                    rows={6}
                    placeholder="KitNumber,Subject,ObtainedMarks,TotalMarks&#10;402,Physics,85,100&#10;511,Physics,72,100&#10;105,Physics,91,100"
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    className="w-full font-mono text-xs border p-2.5 rounded-lg bg-slate-900 text-slate-100 focus:outline-none placeholder-slate-500 leading-relaxed"
                  />
                </div>

                <button 
                  id="btn-process-batch-csv"
                  type="submit"
                  className="w-full bg-indigo-900 text-white font-bold py-2.5 rounded-xl text-xs transition hover:bg-indigo-950 flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <FileSpreadsheet size={15} /> Process Batch Sheet
                </button>
              </form>

              {bulkFeedback && (
                <div className={`p-4 rounded-xl text-xs font-mono whitespace-pre bg-neutral-50 border ${bulkSuccessCount > 0 ? 'border-emerald-200 text-emerald-800 bg-emerald-50/20' : 'border-neutral-200 text-neutral-800'}`}>
                  {bulkFeedback}
                </div>
              )}
            </div>
          )}

          {entryMode === 'promotion' && (
            <div className="space-y-6" id="class-promotions-portal">
              {/* Promotion Criteria & Banner */}
              <div className="bg-gradient-to-r from-indigo-900 to-indigo-950 p-6 rounded-2xl text-white shadow-md relative overflow-hidden">
                <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10">
                  <BookOpen size={240} />
                </div>
                <div className="relative z-10 space-y-2">
                  <span className="bg-indigo-800/60 border border-indigo-700 text-indigo-200 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-bold font-mono">
                    Session End Registry
                  </span>
                  <h3 className="text-lg font-bold">Automatic Class Promotion System</h3>
                  <p className="text-xs text-indigo-200 leading-relaxed max-w-2xl">
                    Automatic promotions are evaluated dynamically based on examination performance across the session. 
                    A cadet is promoted to their next respective class if they satisfy both criteria:
                  </p>
                  <ul className="list-disc pl-5 text-xs text-indigo-200/90 space-y-1 font-sans">
                    <li>Must have recorded marks in all four core examinations: <span className="font-semibold text-white">CP-1</span>, <span className="font-semibold text-white">Midterm</span>, <span className="font-semibold text-white">CP-2</span>, and <span className="font-semibold text-white">Pre-Board</span>.</li>
                    <li>Must obtain an overall cumulative academic percentage of at least <span className="font-semibold text-white">50%</span> across all examinations.</li>
                  </ul>
                </div>
              </div>

              {/* Compute promotions list and stats */}
              {(() => {
                const classRank = (cl: ClassLevel) => {
                  if (cl === '8') return 8;
                  if (cl === '9') return 9;
                  if (cl === '10') return 10;
                  if (cl === '11') return 11;
                  if (cl === '12') return 12;
                  return 0;
                };

                const getPromotedClass = (cl: ClassLevel): string => {
                  if (cl === '8') return '9';
                  if (cl === '9') return '10';
                  if (cl === '10') return '11';
                  if (cl === '11') return '12';
                  return 'Graduated';
                };

                // Map all cadets to their calculated promotion metrics (only active/enrolled cadets)
                const allPromoMetrics = cadets
                  .filter(c => !c.status || c.status === 'Active')
                  .map(c => {
                  const { classLevel, section } = getCadetClassAndSection(c, marks);
                  const cadetMarks = marks.filter(m => m.kitNumber === c.kitNumber);

                  const hasCP1 = cadetMarks.some(m => m.examType === 'CP1' && Object.keys(m.subjects).length > 0);
                  const hasCP2 = cadetMarks.some(m => m.examType === 'CP2' && Object.keys(m.subjects).length > 0);
                  const hasMidterm = cadetMarks.some(m => m.examType === 'Midterm Examination' && Object.keys(m.subjects).length > 0);
                  const hasPreBoard = cadetMarks.some(m => m.examType === 'Pre-Board Examination' && Object.keys(m.subjects).length > 0);
                  const appearedAllFour = hasCP1 && hasCP2 && hasMidterm && hasPreBoard;

                  let totalObtained = 0;
                  let totalMax = 0;
                  cadetMarks.forEach(m => {
                    Object.values(m.subjects).forEach(sub => {
                      totalObtained += sub.obtainedMarks;
                      totalMax += sub.totalMarks;
                    });
                  });

                  const overallPercentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
                  const meetsPercentage = overallPercentage >= 50;
                  const isEligible = appearedAllFour && meetsPercentage;

                  // Find exam snapshot class
                  const examClass = cadetMarks.length > 0 ? cadetMarks[0].classLevel : undefined;
                  const isAlreadyPromoted = examClass !== undefined && classRank(classLevel) > classRank(examClass);

                  const nextClass = getPromotedClass(classLevel);

                  return {
                    cadet: c,
                    currentClass: classLevel,
                    section,
                    hasCP1,
                    hasCP2,
                    hasMidterm,
                    hasPreBoard,
                    appearedAllFour,
                    totalObtained,
                    totalMax,
                    overallPercentage,
                    meetsPercentage,
                    isEligible,
                    isAlreadyPromoted,
                    nextClass
                  };
                });

                // Filter list by selected dropdowns and search query
                const filteredPromoList = allPromoMetrics.filter(item => {
                  const matchesClass = promoClass === 'all' || item.currentClass === promoClass;
                  const matchesSection = promoSection === 'all' || item.section === promoSection;
                  const matchesSearch = !promoSearch.trim() || 
                    item.cadet.fullName.toLowerCase().includes(promoSearch.toLowerCase()) ||
                    item.cadet.kitNumber.toLowerCase().includes(promoSearch.toLowerCase());
                  return matchesClass && matchesSection && matchesSearch;
                });

                // Calculate global stats over filtered set
                const totalCandidates = filteredPromoList.length;
                const examCompleteCount = filteredPromoList.filter(x => x.appearedAllFour).length;
                const marksMetCount = filteredPromoList.filter(x => x.meetsPercentage).length;
                const readyCount = filteredPromoList.filter(x => x.isEligible && !x.isAlreadyPromoted).length;

                // Active eligible list for mass actions
                const activeEligibleList = filteredPromoList
                  .filter(x => x.isEligible && !x.isAlreadyPromoted)
                  .map(x => ({ kitNumber: x.cadet.kitNumber, nextClass: x.nextClass }));

                const handlePromoteCadet = (kitNumber: string, nextClass: string) => {
                  if (!setCadets) {
                    alert("Cadet management system state writer is not available.");
                    return;
                  }
                  setCadets(prev => prev.map(c => {
                    if (c.kitNumber === kitNumber) {
                      if (nextClass === 'Graduated') {
                        return {
                          ...c,
                          status: 'Graduate'
                        };
                      }
                      return {
                        ...c,
                        classLevel: nextClass as ClassLevel
                      };
                    }
                    return c;
                  }));
                  alert(nextClass === 'Graduated' 
                    ? `Successfully graduated Cadet Kit ${kitNumber}!` 
                    : `Successfully promoted Cadet Kit ${kitNumber} to Class ${nextClass}!`);
                };

                const handlePromoteAllEligible = () => {
                  if (activeEligibleList.length === 0) {
                    alert("No eligible cadets to promote in the current list.");
                    return;
                  }
                  if (!setCadets) {
                    alert("Cadet management system state writer is not available.");
                    return;
                  }
                  if (window.confirm(`Are you sure you want to automatically promote all ${activeEligibleList.length} eligible cadets in this view?`)) {
                    setCadets(prev => prev.map(c => {
                      const match = activeEligibleList.find(e => e.kitNumber === c.kitNumber);
                      if (match) {
                        if (match.nextClass === 'Graduated') {
                          return {
                            ...c,
                            status: 'Graduate'
                          };
                        }
                        return {
                          ...c,
                          classLevel: match.nextClass as ClassLevel
                        };
                      }
                      return c;
                    }));
                    alert(`Success: Promoted/Graduated ${activeEligibleList.length} cadets successfully!`);
                  }
                };

                return (
                  <div className="space-y-6">
                    {/* Stats counters */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-xs">
                        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Total Candidates</p>
                        <p className="text-xl font-black text-neutral-800 mt-1">{totalCandidates}</p>
                        <p className="text-[10px] text-neutral-400 mt-1">In current view filter</p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-xs">
                        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Exam Completed</p>
                        <p className="text-xl font-black text-emerald-700 mt-1">{examCompleteCount} <span className="text-xs font-normal text-neutral-400 font-sans">/ {totalCandidates}</span></p>
                        <p className="text-[10px] text-neutral-400 mt-1 font-sans">Sat in all 4 tests</p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-xs">
                        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Met Pass Mark (≥50%)</p>
                        <p className="text-xl font-black text-indigo-700 mt-1">{marksMetCount} <span className="text-xs font-normal text-neutral-400 font-sans">/ {totalCandidates}</span></p>
                        <p className="text-[10px] text-neutral-400 mt-1 font-sans">Academics overall ≥50%</p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-xs">
                        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Pending Promotion</p>
                        <p className="text-xl font-black text-amber-700 mt-1">{readyCount}</p>
                        <p className="text-[10px] text-neutral-400 mt-1 font-sans">Eligible, not yet promoted</p>
                      </div>
                    </div>

                    {/* Filter and mass action row */}
                    <div className="bg-white p-5 rounded-xl border border-neutral-100 shadow-xs flex flex-col md:flex-row gap-4 items-end md:items-center">
                      <div className="w-full md:w-1/3">
                        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Search Candidate</label>
                        <div className="relative">
                          <input 
                            type="text"
                            placeholder="Search by Name or Kit Number..."
                            value={promoSearch}
                            onChange={(e) => setPromoSearch(e.target.value)}
                            className="w-full bg-neutral-50 border p-2.5 pl-8 rounded-lg text-xs"
                          />
                          <Search size={14} className="absolute left-2.5 top-3.5 text-neutral-400" />
                        </div>
                      </div>

                      <div className="w-1/2 md:w-1/6">
                        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Current Class</label>
                        <select 
                          value={promoClass}
                          onChange={(e) => setPromoClass(e.target.value as any)}
                          className="w-full bg-neutral-50 border p-2.5 rounded-lg text-xs"
                        >
                          <option value="all">All Classes</option>
                          {classes.map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                        </select>
                      </div>

                      <div className="w-1/2 md:w-1/6">
                        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Section</label>
                        <select 
                          value={promoSection}
                          onChange={(e) => setPromoSection(e.target.value as any)}
                          className="w-full bg-neutral-50 border p-2.5 rounded-lg text-xs"
                        >
                          <option value="all">All Sections</option>
                          {sections.map(sec => <option key={sec} value={sec}>Section {sec}</option>)}
                        </select>
                      </div>

                      <button 
                        type="button"
                        onClick={handlePromoteAllEligible}
                        disabled={activeEligibleList.length === 0}
                        className={`md:ml-auto w-full md:w-auto px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-xs ${
                          activeEligibleList.length > 0 
                            ? 'bg-indigo-900 text-white hover:bg-indigo-950 cursor-pointer' 
                            : 'bg-neutral-100 text-neutral-400 border border-neutral-200 cursor-not-allowed'
                        }`}
                      >
                        <Sparkles size={14} />
                        <span>Promote All Eligible ({activeEligibleList.length})</span>
                      </button>
                    </div>

                    {/* Cadets List Table */}
                    <div className="bg-white rounded-xl border border-neutral-150 shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-neutral-50/55 border-b border-neutral-150 text-[10px] text-neutral-400 uppercase font-bold">
                              <th className="p-4 font-sans">Cadet details</th>
                              <th className="p-4 font-sans">Class Level</th>
                              <th className="p-4 text-center font-sans">Exam Presence (CP1 • Mid • CP2 • PreB)</th>
                              <th className="p-4 text-center font-sans">Overall Performance</th>
                              <th className="p-4 text-center font-sans">Promotion eligibility</th>
                              <th className="p-4 text-center font-sans">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100 text-xs">
                            {filteredPromoList.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="p-8 text-center text-neutral-400 font-sans">
                                  No candidates found matching the selected filters.
                                </td>
                              </tr>
                            ) : (
                              filteredPromoList.map(({
                                cadet,
                                currentClass,
                                section,
                                hasCP1,
                                hasCP2,
                                hasMidterm,
                                hasPreBoard,
                                appearedAllFour,
                                totalObtained,
                                totalMax,
                                overallPercentage,
                                meetsPercentage,
                                isEligible,
                                isAlreadyPromoted,
                                nextClass
                              }) => {
                                return (
                                  <tr key={cadet.kitNumber} className="hover:bg-neutral-50/40 transition">
                                    <td className="p-4">
                                      <div className="flex items-center gap-3">
                                        <img 
                                          src={cadet.photograph || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80'} 
                                          alt={cadet.fullName}
                                          className="w-9 h-9 rounded-full object-cover border border-neutral-200"
                                          referrerPolicy="no-referrer"
                                        />
                                        <div>
                                          <p className="font-bold text-neutral-800">{cadet.fullName}</p>
                                          <p className="text-[10px] text-neutral-400 font-mono">Kit {cadet.kitNumber}</p>
                                        </div>
                                      </div>
                                    </td>

                                    <td className="p-4">
                                      <span className="font-semibold text-neutral-700">Class {currentClass}-{section}</span>
                                    </td>

                                    <td className="p-4">
                                      <div className="flex justify-center items-center gap-1 text-[10px] font-mono font-bold">
                                        <span className={`px-1.5 py-0.5 rounded ${hasCP1 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-neutral-50 text-neutral-400 border border-neutral-200'}`} title="CP-1">CP1</span>
                                        <span className={`px-1.5 py-0.5 rounded ${hasMidterm ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-neutral-50 text-neutral-400 border border-neutral-200'}`} title="Midterm Examination">MID</span>
                                        <span className={`px-1.5 py-0.5 rounded ${hasCP2 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-neutral-50 text-neutral-400 border border-neutral-200'}`} title="CP-2">CP2</span>
                                        <span className={`px-1.5 py-0.5 rounded ${hasPreBoard ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-neutral-50 text-neutral-400 border border-neutral-200'}`} title="Pre-Board Examination">PRB</span>
                                      </div>
                                    </td>

                                    <td className="p-4 text-center">
                                      {totalMax > 0 ? (
                                        <div>
                                          <p className={`font-mono font-bold ${meetsPercentage ? 'text-indigo-600 font-black' : 'text-neutral-500'}`}>{overallPercentage}%</p>
                                          <p className="text-[9px] text-neutral-400 font-mono mt-0.5">{totalObtained} / {totalMax} m</p>
                                        </div>
                                      ) : (
                                        <span className="text-neutral-300 font-mono">—</span>
                                      )}
                                    </td>

                                    <td className="p-4 text-center">
                                      <div className="flex justify-center">
                                        {isAlreadyPromoted ? (
                                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 font-sans">
                                            <Check size={11} className="stroke-[3]" /> Promoted (Class {currentClass})
                                          </span>
                                        ) : isEligible ? (
                                          <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 font-sans">
                                            <Sparkles size={11} className="text-indigo-600" /> Eligible → Class {nextClass}
                                          </span>
                                        ) : (
                                          <span className="bg-neutral-50 text-neutral-400 border border-neutral-200 px-2.5 py-1 rounded-full text-[10px] font-semibold flex flex-col gap-0.5 font-sans" title={!appearedAllFour ? 'Missing core exams' : 'Overall average under 50%'}>
                                            <span>Not Eligible</span>
                                            <span className="text-[8px] text-neutral-400 font-normal">
                                              {!appearedAllFour ? 'Missing exams' : 'Marks < 50%'}
                                            </span>
                                          </span>
                                        )}
                                      </div>
                                    </td>

                                    <td className="p-4 text-center">
                                      {isAlreadyPromoted ? (
                                        <button 
                                          disabled
                                          className="text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-lg px-2.5 py-1 text-[11px] font-bold font-sans cursor-not-allowed"
                                        >
                                          Completed
                                        </button>
                                      ) : isEligible ? (
                                        <button 
                                          type="button"
                                          onClick={() => handlePromoteCadet(cadet.kitNumber, nextClass)}
                                          className="text-white bg-indigo-900 hover:bg-indigo-950 border border-indigo-950 rounded-lg px-2.5 py-1 text-[11px] font-bold font-sans transition hover:scale-102 shadow-xs cursor-pointer"
                                        >
                                          Promote
                                        </button>
                                      ) : (
                                        <button 
                                          disabled
                                          className="text-neutral-400 bg-neutral-50 border border-neutral-100 rounded-lg px-2.5 py-1 text-[11px] font-bold font-sans cursor-not-allowed"
                                        >
                                          Ineligible
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
            </>
          )}
        </div>
      ) : (
        /* EXAMINATION CALENDAR / SCHEDULES PANELS - TRANSFERRED */
        <div className="hidden" id="transferred-exam-block">
          <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-4 rounded-xl border border-neutral-100">
            <div>
              <h3 className="font-bold text-neutral-800 text-base">Examination Scheduling & Progress Tracker</h3>
              <p className="text-xs text-neutral-500 font-sans">Active timelines and hall seat assignments</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeRole === 'Admin' && !showAddSchedule && !showAutoGenerateForm && (
                <>
                  <button 
                    id="btn-show-add-sched-form"
                    onClick={() => setShowAddSchedule(true)}
                    className="bg-indigo-800 hover:bg-indigo-900 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center justify-center gap-1 shadow-xs transition"
                  >
                    <Plus size={14} /> Schedule Exam
                  </button>
                  <button 
                    id="btn-show-auto-generate"
                    onClick={() => setShowAutoGenerateForm(true)}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center justify-center gap-1 shadow-xs transition uppercase font-mono"
                  >
                    <Sparkles size={14} /> Auto-Generate
                  </button>
                </>
              )}
              <button 
                id="btn-download-schedules-pdf"
                onClick={handleDownloadSchedulesPDF}
                className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <FileText size={13} /> PDF
              </button>
              <button 
                id="btn-download-schedules-doc"
                onClick={handleDownloadSchedulesWord}
                className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Download size={13} /> Word Document
              </button>
            </div>
          </div>

          {showAddSchedule && (
            <div id="add-schedule-form" className="bg-white p-5 rounded-2xl border border-neutral-150 animate-fade-in max-w-xl mx-auto space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-bold text-neutral-800 text-sm">Add New Exam Slot</span>
                <button 
                  id="btn-close-sched-form"
                  onClick={() => setShowAddSchedule(false)} 
                  className="text-neutral-400 hover:text-neutral-600"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateSchedule} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Class</label>
                    <select value={schClass} onChange={(e) => setSchClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2 text-xs rounded">
                      {classes.map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Exam Stage</label>
                    <select value={schExam} onChange={(e) => setSchExam(e.target.value as ExamType)} className="w-full bg-neutral-50 border p-2 text-xs rounded">
                      {examTypes.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Subject</label>
                    <select value={schSubject} onChange={(e) => setSchSubject(e.target.value)} className="w-full bg-neutral-50 border p-2 text-xs rounded">
                      {schSubjectsList.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Tentative Date</label>
                    <input type="date" value={schDate} onChange={(e) => setSchDate(e.target.value)} className="w-full bg-neutral-50 border p-2 text-xs rounded" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Time Slot Duration</label>
                    <input type="text" value={schTime} onChange={(e) => setSchTime(e.target.value)} className="w-full bg-neutral-50 border p-2 text-xs rounded" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Allotted Hall / Room</label>
                    <input type="text" value={schRoom} onChange={(e) => setSchRoom(e.target.value)} className="w-full bg-neutral-50 border p-2 text-xs rounded" />
                  </div>
                </div>

                <button 
                  id="btn-submit-exam-sched"
                  type="submit" 
                  className="w-full bg-indigo-800 text-white font-bold py-2 rounded text-xs transition hover:bg-indigo-900"
                >
                  Create Schedule Block
                </button>
              </form>
            </div>
          )}

          {showAutoGenerateForm && (
            <div id="auto-generate-schedule-form" className="bg-white p-5 rounded-2xl border border-neutral-150 animate-fade-in max-w-xl mx-auto space-y-4 shadow-sm">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-bold text-emerald-800 text-sm flex items-center gap-1.5 font-mono uppercase">
                  <Sparkles size={16} /> Auto-Generate Examination Calendars
                </span>
                <button 
                  id="btn-close-auto-sched-form"
                  onClick={() => setShowAutoGenerateForm(false)} 
                  className="text-neutral-400 hover:text-neutral-600"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAutoGenerateSchedules} className="space-y-4 text-xs text-neutral-700">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Scope Level</label>
                    <select 
                      value={autoGenScope} 
                      onChange={(e) => setAutoGenScope(e.target.value as 'class' | 'batch' | 'all')} 
                      className="w-full bg-neutral-50 border p-2 text-xs rounded font-medium"
                    >
                      <option value="class">Class-wise Selection</option>
                      <option value="batch">Entry/Batch-wise Selection</option>
                      <option value="all">All Active Batches & Classes</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Exam Type Stage</label>
                    <select 
                      value={autoGenType} 
                      onChange={(e) => setAutoGenType(e.target.value as ExamType)} 
                      className="w-full bg-neutral-50 border p-2 text-xs rounded font-medium"
                    >
                      {examTypes.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t pt-3">
                  {autoGenScope === 'class' && (
                    <div>
                      <label className="text-xs font-semibold text-neutral-750 block mb-1">Target Class Level</label>
                      <select 
                        value={autoGenClass} 
                        onChange={(e) => setAutoGenClass(e.target.value as ClassLevel)} 
                        className="w-full bg-indigo-50 border border-indigo-250 p-2 text-xs rounded font-bold"
                      >
                        {classes.map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                      </select>
                    </div>
                  )}

                  {autoGenScope === 'batch' && (
                    <div>
                      <label className="text-xs font-semibold text-neutral-750 block mb-1">Squadron Batch Reference</label>
                      <select 
                        value={autoGenBatch} 
                        onChange={(e) => setAutoGenBatch(e.target.value)} 
                        className="w-full bg-indigo-50 border border-indigo-250 p-2 text-xs rounded font-bold"
                      >
                        <option value="Jinnah">Jinnah Squadron</option>
                        <option value="Iqbal">Iqbal Squadron</option>
                        <option value="Liaqat">Liaqat Squadron</option>
                        <option value="Karrar">Karrar Squadron</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Sequencing Start Date</label>
                    <input 
                      type="date" 
                      value={autoGenStartDate} 
                      onChange={(e) => setAutoGenStartDate(e.target.value)} 
                      className="w-full bg-neutral-50 border p-2 text-xs rounded" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Default Daily Time slot</label>
                    <input 
                      type="text" 
                      value={autoGenTime} 
                      onChange={(e) => setAutoGenTime(e.target.value)} 
                      className="w-full bg-neutral-50 border p-2 text-xs rounded" 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">Default Central Location</label>
                    <input 
                      type="text" 
                      value={autoGenLocation} 
                      onChange={(e) => setAutoGenLocation(e.target.value)} 
                      className="w-full bg-neutral-50 border p-2 text-xs rounded" 
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    id="btn-cancel-auto-sched"
                    type="button"
                    onClick={() => setShowAutoGenerateForm(false)}
                    className="flex-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold py-2 rounded text-xs transition"
                  >
                    Cancel
                  </button>
                  <button 
                    id="btn-submit-auto-sched"
                    type="submit" 
                    className="flex-2 bg-emerald-700 text-white font-bold py-2 rounded text-xs transition hover:bg-emerald-800 uppercase tracking-wide font-mono"
                  >
                    Auto-Generate & Seed Slots
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Table display */}
          <div className="bg-white rounded-xl border border-neutral-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans">
                <thead>
                  <tr className="bg-neutral-50 border-b font-mono text-xs text-neutral-500 uppercase">
                    <th className="p-3 px-4">Exam Block</th>
                    <th className="p-3 px-4">Class Target</th>
                    <th className="p-3 px-4">Course Matter</th>
                    <th className="p-3 px-4">Allocated Location</th>
                    <th className="p-3 px-4">Date & Time Duration</th>
                    {activeRole === 'Admin' && <th className="p-3 px-4 text-right">Actions Operations</th>}
                  </tr>
                </thead>
                <tbody className="divide-y text-xs text-neutral-700">
                  {exams.map(exam => {
                    const isEditing = editingScheduleId === exam.id;
                    return (
                      <tr key={exam.id} className={`hover:bg-neutral-50/50 ${isEditing ? 'bg-indigo-50/30' : ''}`}>
                        <td className="p-3 px-4 font-bold text-indigo-800 font-mono">{exam.examType}</td>
                        <td className="p-3 px-4 font-semibold text-neutral-800">Class {exam.classLevel}</td>
                        
                        <td className="p-3 px-4">
                          {isEditing ? (
                            <input 
                              type="text" 
                              value={editSubject} 
                              onChange={(e) => setEditSubject(e.target.value)} 
                              className="bg-white border rounded p-1 text-xs w-full max-w-[150px]"
                            />
                          ) : (
                            <span className="font-medium text-neutral-900">{exam.subject}</span>
                          )}
                        </td>

                        <td className="p-3 px-4 font-mono text-neutral-500">
                          {isEditing ? (
                            <input 
                              type="text" 
                              value={editRoom} 
                              onChange={(e) => setEditRoom(e.target.value)} 
                              className="bg-white border rounded p-1 text-xs w-full max-w-[150px]"
                            />
                          ) : (
                            exam.location
                          )}
                        </td>

                        <td className="p-3 px-4 font-medium">
                          {isEditing ? (
                            <div className="space-y-1">
                              <input 
                                type="date" 
                                value={editDate} 
                                onChange={(e) => setEditDate(e.target.value)} 
                                className="bg-white border rounded p-1 text-[11px] block w-full"
                              />
                              <input 
                                type="text" 
                                value={editTime} 
                                onChange={(e) => setEditTime(e.target.value)} 
                                className="bg-white border rounded p-1 text-[11px] block w-full"
                              />
                            </div>
                          ) : (
                            <>
                              <p>{exam.date}</p>
                              <p className="text-neutral-400 text-[10px] font-mono">{exam.time}</p>
                            </>
                          )}
                        </td>

                        {activeRole === 'Admin' && (
                          <td className="p-3 px-4 text-right">
                            {isEditing ? (
                              <div className="flex gap-1.5 justify-end">
                                <button 
                                  id={`btn-save-sched-${exam.id}`}
                                  onClick={() => handleSaveEditingSchedules(exam.id)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded text-[10px] font-bold cursor-pointer transition uppercase"
                                >
                                  Save
                                </button>
                                <button 
                                  id={`btn-cancel-sched-${exam.id}`}
                                  onClick={handleCancelEditingSchedules}
                                  className="bg-neutral-200 hover:bg-neutral-300 text-neutral-700 px-2 py-1 rounded text-[10px] font-bold cursor-pointer transition uppercase"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="flex gap-2 justify-end">
                                <button 
                                  id={`btn-edit-sched-${exam.id}`}
                                  onClick={() => handleStartEditingSchedules(exam)}
                                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 p-1.5 rounded-lg transition"
                                  title="Edit Slot"
                                >
                                  <Edit3 size={13} />
                                </button>
                                <button 
                                  id={`btn-delete-sched-${exam.id}`}
                                  onClick={() => handleDeleteSchedule(exam.id)}
                                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 p-1.5 rounded-lg transition"
                                  title="Delete Slot"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
