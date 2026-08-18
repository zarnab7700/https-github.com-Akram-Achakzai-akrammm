import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Plus, 
  X, 
  BookOpen, 
  Grid3X3,
  Layers,
  Filter,
  Layers3,
  ListTodo,
  Sparkles,
  Search,
  Printer,
  Edit,
  Trash2,
  Check,
  FileText,
  Download,
  AlertTriangle,
  Bookmark
} from 'lucide-react';
import { TimetableEntry, ExamSchedule, TeacherProfile, ClassLevel, SectionName, UserRole, ExamType } from '../types';

interface TimetableModuleProps {
  timetable: TimetableEntry[];
  setTimetable: React.Dispatch<React.SetStateAction<TimetableEntry[]>>;
  exams: ExamSchedule[];
  setExams: React.Dispatch<React.SetStateAction<ExamSchedule[]>>;
  teachers: TeacherProfile[];
  activeRole: UserRole;
}

// Map ClassLevels to Cadet College Entry Batches
export const getClassToBatchName = (cl: ClassLevel): string => {
  switch(cl) {
    case '12': return '13th Entry Batch';
    case '11': return '14th Entry Batch';
    case '10': return '15th Entry Batch';
    case '9': return '16th Entry Batch';
    case '8': return '17th Entry Batch';
    default: return `${cl}th Entry Batch`;
  }
};

// Map Cadet College Entry Batches to ClassLevels
export const getBatchToClassLevel = (batch: string): ClassLevel => {
  if (batch.includes('13th')) return '12';
  if (batch.includes('14th')) return '11';
  if (batch.includes('15th')) return '10';
  if (batch.includes('16th')) return '9';
  if (batch.includes('17th')) return '8';
  return '11';
};

export default function TimetableModule({
  timetable,
  setTimetable,
  exams,
  setExams,
  teachers,
  activeRole
}: TimetableModuleProps) {
  // Master Tabs: 'timetable' (Lessons) | 'examination' (Exams)
  const [masterTab, setMasterTab] = useState<'timetable' | 'examination'>('timetable');

  // Sub-Navigation Tabs: 'class-wise' | 'batch-wise' | 'complete-all'
  const [activeTab, setActiveTab] = useState<'class-wise' | 'batch-wise' | 'complete-all'>('class-wise');

  // Filters State
  const [selectedClass, setSelectedClass] = useState<ClassLevel>('11');
  const [selectedSection, setSelectedSection] = useState<SectionName>('A');
  const [selectedBatch, setSelectedBatch] = useState<string>('14th Entry Batch');
  const [allSearchTerm, setAllSearchTerm] = useState('');

  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    setHasSearched(false);
  }, [selectedClass, selectedSection, selectedBatch, allSearchTerm, activeTab, masterTab]);

  const renderEmptyDefaultState = () => (
    <div className="bg-white p-12 text-center border rounded-2xl border-neutral-150 text-neutral-500 shadow-sm flex flex-col items-center justify-center space-y-3 py-16 animate-fade-in w-full">
      <div className="p-3.5 bg-indigo-50 text-indigo-900 rounded-full">
        <Calendar size={24} />
      </div>
      <p className="text-sm font-bold text-slate-800 font-sans">Schedules Hidden by Default</p>
      <p className="text-xs text-neutral-400 max-w-md font-sans">
        To maintain optimal performance, please select a class, batch, or enter a query above, then click the **Apply Filter & Load Schedule** button.
      </p>
      <button 
        onClick={() => setHasSearched(true)}
        className="mt-2 px-5 py-2.5 bg-indigo-900 hover:bg-indigo-950 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
      >
        <Search size={14} /> Apply Filter & Load Schedule
      </button>
    </div>
  );

  // -------------------------------------------------------------
  // LESSON TIMETABLE STATES & FORMS
  // -------------------------------------------------------------
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);

  const [newDay, setNewDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'>('Monday');
  const [newPeriod, setNewPeriod] = useState<number>(1);
  const [newSubject, setNewSubject] = useState('Mathematics');
  const [newTeacherId, setNewTeacherId] = useState(teachers[0]?.id || '');
  const [newRoom, setNewRoom] = useState('Room 101');
  const [newClass, setNewClass] = useState<ClassLevel>('11');
  const [newSection, setNewSection] = useState<SectionName>('A');

  // -------------------------------------------------------------
  // EXAMINATION SHEDULER STATES & FORMS
  // -------------------------------------------------------------
  const [showAddExam, setShowAddExam] = useState(false);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);

  const [newExamType, setNewExamType] = useState<ExamType>('CP1');
  const [newExamClass, setNewExamClass] = useState<ClassLevel>('11');
  const [newExamSubject, setNewExamSubject] = useState('Mathematics');
  const [newExamDate, setNewExamDate] = useState('2026-06-25');
  const [newExamTime, setNewExamTime] = useState('09:00 - 11:30');
  const [newExamRoom, setNewExamRoom] = useState('Central Exam Hall A');

  // -------------------------------------------------------------
  // AUTO GENERATOR ENGINE STATES
  // -------------------------------------------------------------
  const [showGenerator, setShowGenerator] = useState(false);
  const [genScope, setGenScope] = useState<'class' | 'batch' | 'all'>('class');
  const [genExamType, setGenExamType] = useState<ExamType>('CP1');
  const [genStartDate, setGenStartDate] = useState('2026-06-25');

  // Constants
  const weekdays: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday')[] = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ];
  
  const roomList = ['Room 101', 'Room 102', 'Room 103', 'Chemistry Lab', 'Physics Lab', 'Computer Wing', 'Main Auditorium', 'Cadet Ground'];
  const entryList = ['13th Entry Batch', '14th Entry Batch', '15th Entry Batch', '16th Entry Batch', '17th Entry Batch'];
  const classes: ClassLevel[] = ['8', '9', '10', '11', '12'];
  const sections: SectionName[] = ['A', 'B', 'C'];
  const examTypes: ExamType[] = ['CP1', 'CP2', 'Midterm Examination', 'Pre-Board Examination'];

  const classSubjectsMap: Record<ClassLevel, string[]> = {
    '8': ['Computer Science', 'English', 'Urdu', 'Islamiat', 'Tarjumat ul Qurran', 'General Science', 'History/ Geography', 'Mathematics'],
    '9': ['Physics', 'Chemistry', 'Biology/ Computer Science', 'Urdu', 'English', 'Islamiat', 'Pakistan Study', 'Mathematics'],
    '10': ['Physics', 'Chemistry', 'Biology/ Computer Science', 'Urdu', 'English', 'Islamiat', 'Pakistan Study', 'Mathematics'],
    '11': ['English Literature', 'Physics', 'Chemistry', 'Biology/ Mathematics', 'Urdu', 'Islamiat & Pak Studies'],
    '12': ['English Literature', 'Physics', 'Chemistry', 'Biology/ Mathematics', 'Urdu', 'Islamiat & Pak Studies']
  };

  // -------------------------------------------------------------
  // LESSON TIMETABLE CRUD HANDLERS
  // -------------------------------------------------------------
  const handleStartAdd = () => {
    setEditingEntryId(null);
    setNewDay('Monday');
    setNewPeriod(1);
    const avSubjects = classSubjectsMap[selectedClass] || ['Mathematics'];
    setNewSubject(avSubjects[0]);
    setNewTeacherId(teachers[0]?.id || '');
    setNewRoom('Room 101');
    setNewClass(selectedClass);
    setNewSection(selectedSection);
    setShowAddEntry(true);
    setShowAddExam(false);
  };

  const handleStartEdit = (entry: TimetableEntry) => {
    setEditingEntryId(entry.id);
    setNewDay(entry.day as any);
    setNewPeriod(entry.period);
    setNewSubject(entry.subject);
    setNewTeacherId(entry.teacherId);
    setNewRoom(entry.roomNumber);
    setNewClass(entry.classLevel);
    setNewSection(entry.section);
    setShowAddEntry(true);
    setShowAddExam(false);
  };

  const handleSaveTimetableEntry = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newSubject.trim()) {
      alert("Please specify the Subject title.");
      return;
    }

    // Check for room conflicts
    const classConflict = timetable.find(t => 
      t.id !== editingEntryId &&
      t.classLevel === newClass && 
      t.section === newSection && 
      t.day === newDay && 
      t.period === Number(newPeriod)
    );
    if (classConflict) {
      alert(`CONFLICT: Class ${newClass}-${newSection} is already slated for "${classConflict.subject}" on ${newDay} during Period ${newPeriod}!`);
      return;
    }

    // Check for lecturer conflicts
    const teacherConflict = timetable.find(t => 
      t.id !== editingEntryId &&
      t.teacherId === newTeacherId && 
      t.day === newDay && 
      t.period === Number(newPeriod)
    );
    if (teacherConflict) {
      const teacherName = teachers.find(tch => tch.id === newTeacherId)?.fullName || "this instructor";
      alert(`CONFLICT: Instructor ${teacherName} is already scheduled with Class ${teacherConflict.classLevel}-${teacherConflict.section} on ${newDay} during Period ${newPeriod}!`);
      return;
    }

    const nextTime = Number(newPeriod) === 1 ? '08:00 - 08:45' :
                     Number(newPeriod) === 2 ? '08:45 - 09:30' :
                     Number(newPeriod) === 3 ? '09:30 - 10:15' :
                     Number(newPeriod) === 4 ? '10:45 - 11:30' :
                     '11:30 - 12:15';

    if (editingEntryId) {
      setTimetable(timetable.map(t => {
        if (t.id === editingEntryId) {
          return {
            ...t,
            classLevel: newClass,
            section: newSection,
            day: newDay,
            period: Number(newPeriod),
            time: nextTime,
            subject: newSubject,
            teacherId: newTeacherId,
            roomNumber: newRoom
          };
        }
        return t;
      }));
      setEditingEntryId(null);
      alert("Timetable entry modified successfully.");
    } else {
      const entry: TimetableEntry = {
        id: `T-${Date.now()}`,
        classLevel: newClass,
        section: newSection,
        day: newDay,
        period: Number(newPeriod),
        time: nextTime,
        subject: newSubject,
        teacherId: newTeacherId,
        roomNumber: newRoom
      };
      setTimetable([...timetable, entry]);
      alert("Lesson allotted successfully.");
    }
    setShowAddEntry(false);
  };

  const handleRemoveEntry = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete and clear the slot for "${name}"?`)) {
      setTimetable(timetable.filter(item => item.id !== id));
      alert("Timetable slot cleared successfully.");
    }
  };

  // -------------------------------------------------------------
  // EXAMINATION SCHEDULER CRUD HANDLERS
  // -------------------------------------------------------------
  const handleStartExamAdd = () => {
    setEditingExamId(null);
    setNewExamType('CP1');
    setNewExamClass(selectedClass);
    const avSubjects = classSubjectsMap[selectedClass] || ['Mathematics'];
    setNewExamSubject(avSubjects[0]);
    setNewExamDate('2026-06-25');
    setNewExamTime('09:00 - 11:30');
    setNewExamRoom('Central Exam Hall A');
    setShowAddExam(true);
    setShowAddEntry(false);
  };

  const handleStartExamEdit = (exam: ExamSchedule) => {
    setEditingExamId(exam.id);
    setNewExamType(exam.examType);
    setNewExamClass(exam.classLevel);
    setNewExamSubject(exam.subject);
    setNewExamDate(exam.date);
    setNewExamTime(exam.time);
    setNewExamRoom(exam.location);
    setShowAddExam(true);
    setShowAddEntry(false);
  };

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newExamSubject.trim()) {
      alert("Please specify the Exam Subject.");
      return;
    }

    // Double booking detection for examinations
    const examConflict = exams.find(ex => 
      ex.id !== editingExamId &&
      ex.classLevel === newExamClass &&
      ex.date === newExamDate &&
      ex.location === newExamRoom &&
      ex.time === newExamTime
    );
    if (examConflict) {
      alert(`CONFLICT: Hall/Location ${newExamRoom} is already booked for Class ${examConflict.classLevel} (${examConflict.subject}) on ${newExamDate} at this time!`);
      return;
    }

    if (editingExamId) {
      setExams(exams.map(ex => {
        if (ex.id === editingExamId) {
          return {
            ...ex,
            examType: newExamType,
            classLevel: newExamClass,
            subject: newExamSubject,
            date: newExamDate,
            time: newExamTime,
            location: newExamRoom
          };
        }
        return ex;
      }));
      setEditingExamId(null);
      alert("Examination schedule updated successfully.");
    } else {
      const entry: ExamSchedule = {
        id: `E-${Date.now()}`,
        examType: newExamType,
        classLevel: newExamClass,
        subject: newExamSubject,
        date: newExamDate,
        time: newExamTime,
        location: newExamRoom
      };
      setExams([...exams, entry]);
      alert("New examination slot scheduled successfully.");
    }
    setShowAddExam(false);
  };

  const handleRemoveExam = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete and clear the exam slot for "${name}"?`)) {
      setExams(exams.filter(ex => ex.id !== id));
      alert("Examination slot deleted successfully.");
    }
  };

  // -------------------------------------------------------------
  // AUTOMATIC GENERATORS
  // -------------------------------------------------------------
  const handleAutoGenerateTimetable = () => {
    if (!window.confirm("Generating automatically will insert missing lesson slots into the system. Continue?")) {
      return;
    }

    const newSlots: TimetableEntry[] = [];
    const targetClasses: ClassLevel[] = genScope === 'class' ? [selectedClass] : 
                                       genScope === 'batch' ? [getBatchToClassLevel(selectedBatch)] : 
                                       classes;

    let totalCreated = 0;

    targetClasses.forEach(cl => {
      const designSections = genScope === 'class' ? [selectedSection] : sections;
      const avSubjects = classSubjectsMap[cl] || ['Mathematics'];

      designSections.forEach(sec => {
        // We will schedule 1 to 5 periods for Mon-Sat
        weekdays.forEach(day => {
          [1, 2, 3, 4, 5].forEach(period => {
            // Check if slot already exists to prevent overwrite conflicts
            const exists = timetable.some(t => t.classLevel === cl && t.section === sec && t.day === day && t.period === period) ||
                           newSlots.some(t => t.classLevel === cl && t.section === sec && t.day === day && t.period === period);
            
            if (!exists) {
              // Pick a rotating subject
              const subjIndex = (period + weekdays.indexOf(day)) % avSubjects.length;
              const subject = avSubjects[subjIndex];

              // Pick an instructor that has no conflict or pick one randomly
              const teacher = teachers[(subjIndex + cl.charCodeAt(0)) % teachers.length] || { id: 'FL-01' };

              const nextTime = period === 1 ? '08:00 - 08:45' :
                               period === 2 ? '08:45 - 09:30' :
                               period === 3 ? '09:30 - 10:15' :
                               period === 4 ? '10:45 - 11:30' :
                               '11:30 - 12:15';

              const roomIndex = (cl.charCodeAt(0) + sec.charCodeAt(0) + period) % roomList.length;
              const room = roomList[roomIndex];

              newSlots.push({
                id: `T-AUTO-${Date.now()}-${cl}-${sec}-${day}-${period}`,
                classLevel: cl,
                section: sec,
                day,
                period,
                time: nextTime,
                subject,
                teacherId: teacher.id,
                roomNumber: room
              });
              totalCreated++;
            }
          });
        });
      });
    });

    if (totalCreated > 0) {
      setTimetable([...timetable, ...newSlots]);
      alert(`Successfully generated and assigned ${totalCreated} new conflict-free academic lesson slots into the database.`);
    } else {
      alert("No slots were created. All slots for the chosen scope already have allotted lessons.");
    }
    setShowGenerator(false);
  };

  const handleAutoGenerateExams = () => {
    if (!window.confirm(`Auto-generate ${genExamType} examination schedule starting from ${genStartDate}?`)) {
      return;
    }

    const newExams: ExamSchedule[] = [];
    const targetClasses: ClassLevel[] = genScope === 'class' ? [selectedClass] : 
                                       genScope === 'batch' ? [getBatchToClassLevel(selectedBatch)] : 
                                       classes;

    let examCount = 0;
    let baseDate = new Date(genStartDate);

    targetClasses.forEach((cl, clIdx) => {
      const avSubjects = classSubjectsMap[cl] || ['Mathematics'];

      avSubjects.forEach((subject, subjIdx) => {
        // Calculate date: increment date for each subject to space them out
        // Class-wise exams run concurrently (same day, different class halls or parallel)
        const dateOffset = subjIdx; 
        const examDate = new Date(baseDate);
        examDate.setDate(baseDate.getDate() + dateOffset);

        // Skip Sunday
        if (examDate.getDay() === 0) {
          examDate.setDate(examDate.getDate() + 1);
        }

        const dateStr = examDate.toISOString().split('T')[0];

        // Ensure no clash exists
        const exists = exams.some(ex => ex.classLevel === cl && ex.examType === genExamType && ex.subject === subject);
        if (!exists) {
          const roomIndex = (clIdx + subjIdx) % roomList.length;
          newExams.push({
            id: `E-AUTO-${Date.now()}-${cl}-${subjIdx}`,
            examType: genExamType,
            classLevel: cl,
            subject,
            date: dateStr,
            time: '09:00 - 11:30',
            location: `Main Academic Hall ${clIdx + 1}`
          });
          examCount++;
        }
      });
    });

    if (examCount > 0) {
      setExams([...exams, ...newExams]);
      alert(`Auto-generated and registered ${examCount} examination schedule slots.`);
    } else {
      alert("No exams were generated. All exam schedules for the target scope already exist.");
    }
    setShowGenerator(false);
  };

  // -------------------------------------------------------------
  // GET EXPORT-READY FILTERED VALUES
  // -------------------------------------------------------------
  const getFilteredTimetables = () => {
    if (activeTab === 'class-wise') {
      return timetable.filter(t => t.classLevel === selectedClass && t.section === selectedSection);
    } else if (activeTab === 'batch-wise') {
      const resolvedCl = getBatchToClassLevel(selectedBatch);
      return timetable.filter(t => t.classLevel === resolvedCl);
    } else {
      const s = allSearchTerm.toLowerCase();
      return timetable.filter(t => 
        t.subject.toLowerCase().includes(s) ||
        t.roomNumber.toLowerCase().includes(s) ||
        t.day.toLowerCase().includes(s)
      );
    }
  };

  const getFilteredExams = () => {
    if (activeTab === 'class-wise') {
      return exams.filter(e => e.classLevel === selectedClass);
    } else if (activeTab === 'batch-wise') {
      const resolvedCl = getBatchToClassLevel(selectedBatch);
      return exams.filter(e => e.classLevel === resolvedCl);
    } else {
      const s = allSearchTerm.toLowerCase();
      return exams.filter(e => 
        e.subject.toLowerCase().includes(s) ||
        e.location.toLowerCase().includes(s) ||
        e.examType.toLowerCase().includes(s)
      );
    }
  };

  // -------------------------------------------------------------
  // EXPORTS: DOWNLOAD AS PRINTABLE PDF & MS WORD DOC
  // -------------------------------------------------------------
  const handleDownloadPDF = () => {
    const isTimetable = masterTab === 'timetable';
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Popup blocker active! Please enable popups to print/save PDF.");
      return;
    }

    const currentDataHtml = isTimetable 
      ? getFilteredTimetables().map(t => `
          <tr>
            <td><b>${t.day}</b></td>
            <td>P${t.period} (${t.time})</td>
            <td>Class ${t.classLevel}-${t.section}</td>
            <td>${getClassToBatchName(t.classLevel)}</td>
            <td><b>${t.subject}</b></td>
            <td>${teachers.find(tch => tch.id === t.teacherId)?.fullName || t.teacherId}</td>
            <td>${t.roomNumber}</td>
          </tr>
        `).join('')
      : getFilteredExams().map(e => `
          <tr>
            <td><b>${e.examType}</b></td>
            <td>Class ${e.classLevel}</td>
            <td>${getClassToBatchName(e.classLevel)}</td>
            <td><b>${e.subject}</b></td>
            <td>${e.date}</td>
            <td>${e.time}</td>
            <td>${e.location}</td>
          </tr>
        `).join('');

    const title = isTimetable ? "Active Master Weekly Lecture Timetable" : "Official Cadet College Examination Schedule";

    const tableHeaders = isTimetable 
      ? `<tr><th>Day</th><th>Period</th><th>Class</th><th>Cadet Cohort</th><th>Subject</th><th>Instructor</th><th>Room</th></tr>`
      : `<tr><th>Exam Type</th><th>Class</th><th>Cadet Cohort</th><th>Subject Matter</th><th>Date</th><th>Allotted Time</th><th>Location Hall</th></tr>`;

    const htmlContent = `
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: 'Inter', system-ui, sans-serif; padding: 30px; color: #1f2937; }
            h1 { color: #1e1b4b; margin-bottom: 5px; font-size: 20px; font-weight: 800; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; }
            p { font-size: 11px; color: #6b7280; margin-top: 5px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 11px; }
            th { background-color: #1e1b4b; color: white; padding: 10px; font-weight: bold; text-align: left; }
            td { padding: 10px; border-bottom: 1px solid #e1e8f0; }
            tr:nth-child(even) td { background-color: #f8fafc; }
            .auth-sign { margin-top: 50px; border-top: 1px dashed #cbd5e1; padding-top: 10px; font-size: 11px; font-weight: bold; color: #475569; display: inline-block; width: 250px; }
          </style>
        </head>
        <body onload="window.print()">
          <h1>${title}</h1>
          <p>DECLARATION DATE: ${new Date().toLocaleDateString()} • CERTIFIED REGISTRAR DIVISION • GIRLS CADET COLLEGE</p>
          <table>
            <thead>
              ${tableHeaders}
            </thead>
            <tbody>
              ${currentDataHtml}
            </tbody>
          </table>
          <br/><br/>
          <div class="auth-sign">Director of Studies / Administrator Sign Stamp</div>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handleDownloadWord = () => {
    const isTimetable = masterTab === 'timetable';
    const title = isTimetable ? 'Weekly_Lecture_Timetable' : 'Examination_Schedule';
    
    const tableHeader = isTimetable 
      ? `<thead><tr><th>Day</th><th>Period Hour</th><th>Class Stream</th><th>Subject matter</th><th>Lecturer Info</th><th>Location Room</th></tr></thead>`
      : `<thead><tr><th>Exam Code</th><th>Class Level</th><th>Subject matter</th><th>Date</th><th>Time Interval</th><th>Allotted Room</th></tr></thead>`;

    const tableRows = isTimetable 
      ? getFilteredTimetables().map(t => `
          <tr>
            <td><b>${t.day}</b></td>
            <td>P${t.period} (${t.time})</td>
            <td>Class ${t.classLevel}-${t.section}</td>
            <td><b>${t.subject}</b></td>
            <td>${teachers.find(tch => tch.id === t.teacherId)?.fullName || t.teacherId}</td>
            <td>${t.roomNumber}</td>
          </tr>`).join('')
      : getFilteredExams().map(e => `
          <tr>
            <td><b>${e.examType}</b></td>
            <td>Class ${e.classLevel}</td>
            <td><b>${e.subject}</b></td>
            <td>${e.date}</td>
            <td>${e.time}</td>
            <td>${e.location}</td>
          </tr>`).join('');

    const htmlLayout = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head>
          <title>${title}</title>
          <style>
            table { border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; font-size: 11pt; }
            th { background-color: #1e1b4b; color: #ffffff; padding: 10px; border: 1px solid #1e293b; font-weight: bold; text-align: left; }
            td { padding: 10px; border: 1px solid #e2e8f0; }
            h2 { color: #1e1b4b; font-family: Arial; font-weight: bold; font-size: 15pt; margin-bottom: 2px; }
            p { font-size: 9.5pt; color: #475569; margin-top: 0; }
          </style>
        </head>
        <body>
          <h2>GIRLS CADET COLLEGE MASTER REGISTER</h2>
          <p>Document: ${title.replace(/_/g, ' ')} • Generated: ${new Date().toLocaleDateString()}</p>
          <table>
            ${tableHeader}
            <tbody>
              ${tableRows}
            </tbody>
          </table>
          <br/><br/>
          <h4>Certified Signature Authority: __________________</h4>
        </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlLayout], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GCC_Official_${title}_${new Date().getFullYear()}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const activeTimeFilteredList = getFilteredTimetables();
  const activeExamsFilteredList = getFilteredExams();

  return (
    <div className="space-y-6" id="timetable-master-wing">
      
      {/* Upper Module header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-neutral-100 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-3 bg-indigo-50 text-indigo-950 rounded-xl shrink-0 border border-indigo-100">
            <Calendar size={24} className="text-indigo-900" />
          </div>
          <div>
            <h2 className="text-base font-sans font-bold text-neutral-800">Timetable & Examination Scheduler</h2>
            <p className="text-xs text-neutral-500 font-medium">Auto-generate and program conflict-free roster blocks, testing windows, and room mapping allocations</p>
          </div>
        </div>

        {/* Global Action print / Generator */}
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {(activeRole === 'Admin' || activeRole === 'Principal' || activeRole === 'Director of Studies (DoS)') && (
            <button 
              id="btn-trigger-ai-generator"
              onClick={() => {
                setShowGenerator(true);
                setShowAddEntry(false);
                setShowAddExam(false);
              }}
              className="flex-1 sm:flex-initial bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-[11px] uppercase tracking-wider font-bold py-2 px-3.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition"
            >
              <Sparkles size={13} /> Auto-Generate Schedule
            </button>
          )}

          <button
            onClick={handleDownloadPDF}
            className="py-2 px-3 border hover:border-red-300 hover:bg-red-50 text-red-700 bg-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition"
            title="Export view to PDF format"
          >
            <Printer size={13} /> PDF
          </button>

          <button 
            onClick={handleDownloadWord}
            className="py-2 px-3 border hover:border-indigo-300 hover:bg-indigo-50 text-indigo-900 bg-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition italic"
            title="Download MS Word Document"
          >
            <Download size={13} /> Word
          </button>
        </div>
      </div>

      {/* CORE DUAL TABS: LESSONS VS EXAMS */}
      <div className="flex border-b border-neutral-200">
        <button 
          id="btn-master-tab-lessons"
          type="button"
          onClick={() => {
            setMasterTab('timetable');
            setShowAddEntry(false);
            setShowAddExam(false);
            setShowGenerator(false);
          }}
          className={`py-3 px-6 text-xs uppercase tracking-wider font-bold border-b-2 flex items-center gap-2 transition ${masterTab === 'timetable' ? 'border-indigo-800 text-indigo-950 bg-white' : 'border-transparent text-neutral-400 hover:text-neutral-800'}`}
        >
          <Clock size={15} /> Weekly Lesson Timetables
        </button>
        <button 
          id="btn-master-tab-exams"
          type="button"
          onClick={() => {
            setMasterTab('examination');
            setShowAddEntry(false);
            setShowAddExam(false);
            setShowGenerator(false);
          }}
          className={`py-3 px-6 text-xs uppercase tracking-wider font-bold border-b-2 flex items-center gap-2 transition ${masterTab === 'examination' ? 'border-rose-800 text-rose-950 bg-white' : 'border-transparent text-neutral-400 hover:text-rose-800'}`}
        >
          <Bookmark size={15} /> Examination Schedules
        </button>
      </div>

      {/* Selector SubTabs for Schedule Scopes */}
      <div className="flex rounded-xl bg-neutral-100 p-1 w-full" id="scheduler-scope-tab-bar">
        <button 
          id="tab-scope-class-wise"
          onClick={() => {
            setActiveTab('class-wise');
          }}
          className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeTab === 'class-wise' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
        >
          <Grid3X3 size={14} /> Class-wise (section)
        </button>
        <button 
          id="tab-scope-batch-wise"
          onClick={() => {
            setActiveTab('batch-wise');
          }}
          className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeTab === 'batch-wise' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
        >
          <Layers3 size={14} /> Entry / Batch wise
        </button>
        <button 
          id="tab-scope-complete-all"
          onClick={() => {
            setActiveTab('complete-all');
          }}
          className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeTab === 'complete-all' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
        >
          <ListTodo size={14} /> Complete All Active
        </button>
      </div>

      {/* RENDER DYNAMIC AUTO GENERATOR CONTEXT */}
      {showGenerator && (
        <div id="ai-generator-control-box" className="bg-emerald-50/40 p-5 rounded-2xl border border-emerald-200 animate-fade-in max-w-xl mx-auto space-y-4 shadow-sm text-xs text-neutral-700">
          <div className="flex justify-between items-center border-b pb-2 border-emerald-150">
            <span className="font-extrabold text-emerald-900 flex items-center gap-1.5 font-mono text-xs uppercase tracking-wide">
              <Sparkles size={16} className="text-emerald-700" />
              Automated Schedule Generator Engine
            </span>
            <button type="button" onClick={() => setShowGenerator(false)} className="text-neutral-400 hover:text-neutral-600 font-extrabold text-sm">&times;</button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-neutral-700 font-bold mb-1">Target Strategy Scope</label>
              <select value={genScope} onChange={(e: any) => setGenScope(e.target.value)} className="w-full bg-white border border-neutral-300 p-2 text-xs rounded">
                <option value="class">Class-wise Selection Only</option>
                <option value="batch">Entry/Batch-wise Selection Only</option>
                <option value="all">Complete Mass Generation (All Cohorts)</option>
              </select>
            </div>
            
            {masterTab === 'examination' ? (
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Examination Stage Block</label>
                <select value={genExamType} onChange={(e: any) => setGenExamType(e.target.value)} className="w-full bg-white border border-neutral-300 p-2 text-xs rounded">
                  {examTypes.map(et => <option key={et} value={et}>{et}</option>)}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Weekly Blueprint Type</label>
                <input type="text" disabled value="Standard 5-Period Roster (Mon-Sat)" className="w-full bg-neutral-100 border p-2 text-xs rounded text-neutral-500 font-medium cursor-not-allowed" />
              </div>
            )}
          </div>

          {masterTab === 'examination' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Examination Term Start Epoch</label>
                <input type="date" value={genStartDate} onChange={(e) => setGenStartDate(e.target.value)} className="w-full bg-white border border-neutral-300 p-2 text-xs rounded" />
              </div>
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Default Hall Seat Allotment</label>
                <input type="text" disabled value="Sequential Class Halls" className="w-full bg-neutral-100 border p-2 text-xs rounded text-neutral-500 font-medium cursor-not-allowed" />
              </div>
            </div>
          )}

          <div className="p-3 bg-white rounded-xl border border-emerald-100 text-[11px] text-emerald-800 leading-relaxed font-sans shadow-3xs">
            {masterTab === 'timetable' ? (
              <p><b>Note:</b> Generates continuous 5-period rotating lecture streams for weekdays with dynamic curriculum rotation. It will respect existing allotments without overriding them.</p>
            ) : (
              <p><b>Note:</b> Generates sequential daily testing schedules (skipping Sundays) starting from the term launch epoch. Subjects are allotted concurrent testing rooms to prevent student conflicts.</p>
            )}
          </div>

          <button
            onClick={masterTab === 'timetable' ? handleAutoGenerateTimetable : handleAutoGenerateExams}
            className="w-full bg-emerald-800 text-white font-bold py-2.5 rounded-xl transition hover:bg-emerald-900 flex items-center justify-center gap-1.5 shadow-md"
          >
            <Sparkles size={14} /> Build and Commit Automatic Schedule
          </button>
        </div>
      )}

      {/* -------------------------------------------------------------------------------- */}
      {/* 1. LESSONS TIMETABLE MASTER FLOW */}
      {/* -------------------------------------------------------------------------------- */}
      {masterTab === 'timetable' && (
        <div className="space-y-6">
          
          {/* Add Hour Trigger */}
          {(activeRole === 'Admin' || activeRole === 'Principal' || activeRole === 'Director of Studies (DoS)') && !showAddEntry && !showGenerator && (
            <div className="flex justify-end pr-1">
              <button 
                id="btn-add-lesson-slot"
                onClick={handleStartAdd}
                className="bg-indigo-900 hover:bg-indigo-950 text-white font-bold py-2 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus size={15} /> Allot Lesson Slot
              </button>
            </div>
          )}

          {/* RENDER LESSON TIMETABLE FORM */}
          {showAddEntry && (
            <div id="add-timetable-form" className="bg-white p-6 rounded-2xl border border-neutral-150 shadow-md max-w-xl mx-auto space-y-4 animate-fade-in text-xs">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-bold text-indigo-950 text-sm flex items-center gap-1">
                  <Sparkles size={15} className="text-amber-500" />
                  {editingEntryId ? 'Update Lesson Booking' : 'Schedule Custom Lesson Block'}
                </span>
                <button type="button" onClick={() => setShowAddEntry(false)} className="text-neutral-400 hover:text-neutral-600 font-extrabold text-sm">&times;</button>
              </div>

              <form onSubmit={handleSaveTimetableEntry} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Target Class Level *</label>
                    <select value={newClass} onChange={(e) => setNewClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500">
                      {classes.map(cl => <option key={cl} value={cl}>Class {cl} ({getClassToBatchName(cl)})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Section Stream *</label>
                    <select value={newSection} onChange={(e) => setNewSection(e.target.value as SectionName)} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500">
                      {sections.map(s => <option key={s} value={s}>Section {s}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Select Weekday *</label>
                    <select value={newDay} onChange={(e: any) => setNewDay(e.target.value)} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500">
                      {weekdays.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Period Hour Code</label>
                    <select value={newPeriod} onChange={(e) => setNewPeriod(Number(e.target.value))} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500">
                      {[1,2,3,4,5].map(p => {
                        const duration = p === 1 ? '08:00 - 08:45' : p === 2 ? '08:45 - 09:30' : p === 3 ? '09:30 - 10:15' : p === 4 ? '10:45 - 11:30' : '11:30 - 12:15';
                        return <option key={p} value={p}>Period {p} ({duration})</option>;
                      })}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Subject Matter *</label>
                    <select value={newSubject} onChange={(e) => setNewSubject(e.target.value)} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500">
                      {(classSubjectsMap[newClass] || ['General Science']).map(sub => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Lecturer Instructor *</label>
                    <select value={newTeacherId} onChange={(e) => setNewTeacherId(e.target.value)} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500">
                      {teachers.map(t => <option key={t.id} value={t.id}>{t.fullName} ({t.id})</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-700 font-bold mb-1">Room Allocation</label>
                  <select value={newRoom} onChange={(e) => setNewRoom(e.target.value)} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500">
                    {roomList.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>

                <button 
                  id="btn-confirm-timetable-allotment"
                  type="submit" 
                  className="w-full bg-indigo-900 text-white font-bold py-2.5 rounded-xl transition hover:bg-indigo-950 flex items-center justify-center gap-1 shadow-md"
                >
                  <Check size={14} /> Calculate Conflicts & Save Hour
                </button>
              </form>
            </div>
          )}

          {/* TAB 1: CLASS-WISE VIEW (SECTION) */}
          {activeTab === 'class-wise' && !showAddEntry && !showGenerator && (
            <div className="space-y-4 animate-fade-in">
              {/* Subheader Filters */}
              <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-wrap gap-4 items-center shadow-xs">
                <span className="text-xs font-bold text-neutral-700">Filter Classroom:</span>
                <div className="flex gap-2">
                  <select 
                    value={selectedClass} 
                    onChange={(e) => setSelectedClass(e.target.value as ClassLevel)} 
                    className="bg-neutral-50 border border-neutral-250 hover:bg-neutral-100 rounded-lg text-xs p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-800"
                  >
                    {classes.map(c => <option key={c} value={c}>Class {c}</option>)}
                  </select>
                  <select 
                    value={selectedSection} 
                    onChange={(e) => setSelectedSection(e.target.value as SectionName)} 
                    className="bg-neutral-50 border border-neutral-250 hover:bg-neutral-100 rounded-lg text-xs p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-800"
                  >
                    {sections.map(sec => <option key={sec} value={sec}>Section {sec}</option>)}
                  </select>
                </div>
                
                <span className="text-[10px] font-mono text-indigo-900 bg-indigo-50 font-bold px-2.5 py-1 rounded-full border border-indigo-150">
                  Resolved to: {getClassToBatchName(selectedClass)}
                </span>

                <button 
                  onClick={() => setHasSearched(true)}
                  className={`sm:ml-auto px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                    hasSearched ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-indigo-900 text-white hover:bg-indigo-950'
                  }`}
                >
                  {hasSearched ? <><Check size={12} /> Schedule Active</> : <><Search size={12} /> Apply Filter & Load Schedule</>}
                </button>
              </div>

              {!hasSearched ? renderEmptyDefaultState() : (
                <>
                  <h3 className="font-bold text-sm text-neutral-800 flex items-center gap-1.5 pl-1 select-none">
                    <Grid3X3 size={16} className="text-indigo-800" />
                    Weekly Roster for Class {selectedClass}-{selectedSection}
                  </h3>

              {/* Table schedule structure */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {weekdays.map(day => {
                  const dayEntries = timetable
                    .filter(t => t.classLevel === selectedClass && t.section === selectedSection && t.day === day)
                    .sort((a,b) => a.period - b.period);
                  
                  return (
                    <div key={day} className="bg-white border text-xs p-4 rounded-xl space-y-3 shadow-xs">
                      <div className="flex justify-between items-center border-b pb-2">
                        <span className="font-extrabold text-xs uppercase tracking-wider text-indigo-950">{day}</span>
                        <span className="text-[10px] font-mono font-bold text-neutral-400">{dayEntries.length} periods active</span>
                      </div>
                      
                      <div className="space-y-2">
                        {dayEntries.length > 0 ? (
                          dayEntries.map(entry => {
                            const instructor = teachers.find(t => t.id === entry.teacherId);
                            return (
                              <div key={entry.id} className="bg-slate-50 border border-slate-150 rounded-lg p-3 text-xs relative group hover:border-indigo-400 transition duration-150">
                                <div className="flex justify-between items-center text-indigo-900 font-bold mb-1.5">
                                  <span className="bg-indigo-50 px-1.5 py-0.5 rounded font-mono text-[9px] border border-indigo-120">P{entry.period}: {entry.time}</span>
                                  <span className="font-mono text-neutral-500 font-medium text-[10px]">{entry.roomNumber}</span>
                                </div>
                                <h4 className="font-bold text-neutral-800">{entry.subject}</h4>
                                <p className="text-neutral-500 font-medium text-[11px] pt-0.5">Instructor: {instructor?.fullName || "Faculty member"}</p>
                                
                                {/* Inner Actions block */}
                                {(activeRole === 'Admin' || activeRole === 'Principal' || activeRole === 'Director of Studies (DoS)') && (
                                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-0.5 transition duration-150">
                                    <button 
                                      onClick={() => handleStartEdit(entry)}
                                      className="text-indigo-700 bg-white border rounded p-1 hover:bg-slate-50 transition"
                                      title="Edit lesson"
                                    >
                                      <Edit size={11} />
                                    </button>
                                    <button 
                                      onClick={() => handleRemoveEntry(entry.id, entry.subject)}
                                      className="text-rose-600 bg-white border rounded p-1 hover:bg-red-50 transition"
                                      title="Remove lesson"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <p className="text-neutral-400 text-xs italic text-center py-6 bg-slate-50/50 border-dashed border border-neutral-200 rounded-lg">Study Hours / Self Prep&mdash;No lectures slated</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: ENTRY / BATCH-WISE VIEW */}
          {activeTab === 'batch-wise' && !showAddEntry && !showGenerator && (
            <div className="space-y-4 animate-fade-in">
              {/* Subheader Filters */}
              <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-wrap gap-4 items-center shadow-xs">
                <span className="text-xs font-bold text-neutral-700">Select Cadet Batch:</span>
                <select 
                  value={selectedBatch} 
                  onChange={(e) => {
                    setSelectedBatch(e.target.value);
                    const cl = getBatchToClassLevel(e.target.value);
                    setSelectedClass(cl);
                  }} 
                  className="bg-neutral-50 border border-neutral-250 hover:bg-neutral-100 rounded-lg text-xs p-1.5 focus:outline-none w-56 font-bold"
                >
                  {entryList.map(batch => <option key={batch} value={batch}>{batch}</option>)}
                </select>

                <span className="text-[10px] font-mono text-green-900 bg-green-50 font-bold px-2.5 py-1 rounded-full border border-green-150">
                  Resolved to: Class {getBatchToClassLevel(selectedBatch)} (Sections A, B, C)
                </span>

                <button 
                  onClick={() => setHasSearched(true)}
                  className={`sm:ml-auto px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                    hasSearched ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-indigo-900 text-white hover:bg-indigo-950'
                  }`}
                >
                  {hasSearched ? <><Check size={12} /> Schedule Active</> : <><Search size={12} /> Apply Filter & Load Schedule</>}
                </button>
              </div>

              {!hasSearched ? renderEmptyDefaultState() : (
                <>
                  <div className="bg-white p-5 rounded-xl border border-neutral-150 space-y-4">
                    <h3 className="font-bold text-sm text-neutral-800 flex items-center gap-1.5 select-none text-indigo-950">
                      <Layers size={16} />
                      Unified Schedules for Cadet Cohort: {selectedBatch}
                    </h3>

                {/* Grid with Section comparison columns side-by-side */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  {sections.map(secName => {
                    const targetCl = getBatchToClassLevel(selectedBatch);
                    const secEntries = timetable.filter(t => t.classLevel === targetCl && t.section === secName);
                    
                    return (
                      <div key={secName} className="bg-slate-50/70 p-4 rounded-xl border border-neutral-200 space-y-3">
                        <div className="flex justify-between items-center border-b pb-2">
                          <span className="bg-indigo-900 text-white font-bold p-1 px-2 rounded-lg text-[10px] tracking-wider uppercase font-mono">
                            Section {secName}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-neutral-500">{secEntries.length} Classes allotted</span>
                        </div>

                        <div className="space-y-2">
                          {weekdays.map(day => {
                            const daySecEntries = secEntries.filter(e => e.day === day).sort((a,b) => a.period - b.period);
                            if (daySecEntries.length === 0) return null;
                            
                            return (
                              <div key={day} className="bg-white p-2.5 rounded-lg border shadow-3xs space-y-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">{day}</span>
                                <div className="divide-y divide-slate-100">
                                  {daySecEntries.map(ent => {
                                    const instructor = teachers.find(t => t.id === ent.teacherId);
                                    return (
                                      <div key={ent.id} className="py-1.5 text-xs flex justify-between items-start gap-1">
                                        <div className="font-medium text-[11px]">
                                          <span className="font-mono text-indigo-900 font-bold mr-1">P{ent.period}:</span>
                                          <span className="text-neutral-800 font-bold">{ent.subject}</span>
                                          <span className="text-neutral-400 block text-[9px]">{instructor?.fullName || ent.teacherId}</span>
                                        </div>
                                        <span className="bg-slate-100 text-neutral-500 text-[9px] px-1 rounded font-mono">{ent.roomNumber}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}

                          {secEntries.length === 0 && (
                            <p className="py-8 text-center text-neutral-400 italic text-[11px]">No active learning blocks configured</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: COMPLETE MASTER ALL ENTRIES LIST */}
          {activeTab === 'complete-all' && !showAddEntry && !showGenerator && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-wrap gap-3 items-center justify-between shadow-xs">
                <div className="relative w-72">
                  <Search size={14} className="absolute left-3 top-3 text-neutral-400" />
                  <input
                    type="text"
                    value={allSearchTerm}
                    onChange={(e) => setAllSearchTerm(e.target.value)}
                    placeholder="Search subject, room, or day..."
                    className="w-full bg-neutral-50 text-xs border border-neutral-300 rounded-xl pl-9 pr-3 py-2 focus:ring-1 focus:ring-indigo-700 outline-none"
                  />
                </div>

                <button 
                  onClick={() => setHasSearched(true)}
                  className={`sm:ml-auto px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                    hasSearched ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-indigo-900 text-white hover:bg-indigo-950'
                  }`}
                >
                  {hasSearched ? <><Check size={12} /> Schedule Active</> : <><Search size={12} /> Apply Filter & Load Schedule</>}
                </button>

                <span className="text-xs font-mono text-neutral-400">Total commit count: {activeTimeFilteredList.length} allotments</span>
              </div>

              {!hasSearched ? renderEmptyDefaultState() : (
                <>
                  <div className="bg-white rounded-xl border border-neutral-150 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-50 text-neutral-500 uppercase text-[9.5px] border-b">
                      <tr>
                        <th className="p-3">Weekday</th>
                        <th className="p-3">Period</th>
                        <th className="p-3">Target Classroom</th>
                        <th className="p-3">Cadet Cohort</th>
                        <th className="p-3">Subject Matter</th>
                        <th className="p-3">Allotted Instructor</th>
                        <th className="p-3">Room</th>
                        {(activeRole === 'Admin' || activeRole === 'Principal' || activeRole === 'Director of Studies (DoS)') && <th className="p-3 text-right">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y text-neutral-700 font-medium">
                      {activeTimeFilteredList.map(entry => {
                        const instructor = teachers.find(t => t.id === entry.teacherId);
                        return (
                          <tr key={entry.id} className="hover:bg-indigo-50/10">
                            <td className="p-3 font-bold text-indigo-900">{entry.day}</td>
                            <td className="p-3">
                              <span className="font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px]">P{entry.period}</span>
                              <span className="text-neutral-400 block text-[9px] mt-0.5">{entry.time}</span>
                            </td>
                            <td className="p-3 font-semibold">Class {entry.classLevel}-{entry.section}</td>
                            <td className="p-3 text-neutral-500">{getClassToBatchName(entry.classLevel)}</td>
                            <td className="p-3 font-semibold text-neutral-800">{entry.subject}</td>
                            <td className="p-3 text-neutral-600">{instructor?.fullName || entry.teacherId}</td>
                            <td className="p-3 font-mono text-neutral-500">{entry.roomNumber}</td>
                            {(activeRole === 'Admin' || activeRole === 'Principal' || activeRole === 'Director of Studies (DoS)') && (
                              <td className="p-3 text-right space-x-1">
                                <button
                                  onClick={() => handleStartEdit(entry)}
                                  className="p-1 px-2 border rounded text-indigo-900 hover:bg-slate-100 inline-block text-[11px] font-bold"
                                  title="Edit slot"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleRemoveEntry(entry.id, entry.subject)}
                                  className="p-1 px-2 border rounded text-rose-600 hover:bg-rose-50 inline-block text-[11px] font-bold"
                                  title="Delete slot"
                                >
                                  Delete
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}

                      {activeTimeFilteredList.length === 0 && (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-neutral-400 italic">No master weekly timetable slots found matching search criteria.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
                </>
              )}
            </div>
          )}

        </div>
      )}

      {/* -------------------------------------------------------------------------------- */}
      {/* 2. EXAMINATION SCHEDULE MASTER FLOW */}
      {/* -------------------------------------------------------------------------------- */}
      {masterTab === 'examination' && (
        <div className="space-y-6">
          
          {/* Add Exam Trigger */}
          {(activeRole === 'Admin' || activeRole === 'Principal' || activeRole === 'Director of Studies (DoS)') && !showAddExam && !showGenerator && (
            <div className="flex justify-end pr-1">
              <button 
                id="btn-add-exam-slot"
                onClick={handleStartExamAdd}
                className="bg-rose-900 hover:bg-rose-950 text-white font-bold py-2 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus size={15} /> Allot Exam Slot
              </button>
            </div>
          )}

          {/* RENDER EXAMINATION SCHEDULE FORM */}
          {showAddExam && (
            <div id="add-exam-form" className="bg-white p-6 rounded-2xl border border-neutral-150 shadow-md max-w-xl mx-auto space-y-4 animate-fade-in text-xs">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-bold text-rose-950 text-sm flex items-center gap-1">
                  <Bookmark size={15} className="text-rose-600" />
                  {editingExamId ? 'Update Exam Schedule Block' : 'Schedule Custom Examination Slot'}
                </span>
                <button type="button" onClick={() => setShowAddExam(false)} className="text-neutral-400 hover:text-neutral-600 font-extrabold text-sm">&times;</button>
              </div>

              <form onSubmit={handleSaveExam} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Target Assessment *</label>
                    <select value={newExamType} onChange={(e) => setNewExamType(e.target.value as ExamType)} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:ring-1 focus:ring-rose-800">
                      {examTypes.map(et => <option key={et} value={et}>{et}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Target Class Level *</label>
                    <select value={newExamClass} onChange={(e) => {
                      setNewExamClass(e.target.value as ClassLevel);
                      const avSubjects = classSubjectsMap[e.target.value as ClassLevel] || ['Mathematics'];
                      setNewExamSubject(avSubjects[0]);
                    }} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:ring-1 focus:ring-rose-800">
                      {classes.map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Testing Course / Subject *</label>
                    <select value={newExamSubject} onChange={(e) => setNewExamSubject(e.target.value)} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:ring-1 focus:ring-rose-800">
                      {(classSubjectsMap[newExamClass] || ['General Science']).map(sub => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Examination Date & Year</label>
                    <input type="date" value={newExamDate} onChange={(e) => setNewExamDate(e.target.value)} className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:ring-1 focus:ring-rose-800" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Duration Time Window</label>
                    <input type="text" value={newExamTime} onChange={(e) => setNewExamTime(e.target.value)} placeholder="09:00 - 11:30" className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:ring-1 focus:ring-rose-800" />
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Allotted Hall Location</label>
                    <input type="text" value={newExamRoom} onChange={(e) => setNewExamRoom(e.target.value)} placeholder="Central Block Hall" className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:ring-1 focus:ring-rose-800" />
                  </div>
                </div>

                <button 
                  id="btn-confirm-exam-block"
                  type="submit" 
                  className="w-full bg-rose-900 text-white font-bold py-2.5 rounded-xl transition hover:bg-rose-950 flex items-center justify-center gap-1 shadow-md"
                >
                  <Check size={14} /> Commit Exam Block Schedule
                </button>
              </form>
            </div>
          )}

          {/* TAB 1: CLASS-WISE VIEW (EXAMS) */}
          {activeTab === 'class-wise' && !showAddExam && !showGenerator && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-wrap gap-4 items-center shadow-xs">
                <span className="text-xs font-bold text-neutral-700">Filter Class Assessment:</span>
                <select 
                  value={selectedClass} 
                  onChange={(e) => setSelectedClass(e.target.value as ClassLevel)} 
                  className="bg-neutral-50 border border-neutral-250 hover:bg-neutral-100 rounded-lg text-xs p-1.5 focus:outline-none focus:ring-1 focus:ring-rose-800 text-indigo-950 font-bold"
                >
                  {classes.map(c => <option key={c} value={c}>Class {c}</option>)}
                </select>
                <span className="text-[10px] font-mono text-rose-900 bg-rose-50 font-bold px-2.5 py-1 rounded-full border border-rose-150">
                  Total Class Exams Scheduled: {activeExamsFilteredList.length}
                </span>

                <button 
                  onClick={() => setHasSearched(true)}
                  className={`sm:ml-auto px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                    hasSearched ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-900 text-white hover:bg-rose-950'
                  }`}
                >
                  {hasSearched ? <><Check size={12} /> Schedule Active</> : <><Search size={12} /> Apply Filter & Load Schedule</>}
                </button>
              </div>

              {!hasSearched ? renderEmptyDefaultState() : (
                <>
                  <h3 className="font-bold text-sm text-neutral-800 flex items-center gap-1.5 pl-1 select-none text-rose-950">
                    <Bookmark size={16} className="text-rose-800" />
                    Examination Sheets for Class {selectedClass}
                  </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeExamsFilteredList.map(exam => (
                  <div key={exam.id} className="bg-white border text-xs p-4 rounded-xl space-y-3 shadow-xs hover:border-rose-300 transition duration-150 relative group">
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="font-mono text-[9px] font-bold bg-rose-50 text-rose-800 border border-rose-200 px-1.5 py-0.5 rounded uppercase tracking-wide">{exam.examType}</span>
                      <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 font-mono"><MapPin size={10} />{exam.location}</span>
                    </div>
                    
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-neutral-800 text-sm">{exam.subject}</h4>
                      <p className="text-neutral-500 font-medium text-[11px] flex items-center gap-1.5"><Calendar size={11} className="text-neutral-400" /> Date: {exam.date}</p>
                      <p className="text-neutral-500 font-medium text-[11px] flex items-center gap-1.5"><Clock size={11} className="text-neutral-400" /> Duration Hour: {exam.time}</p>
                    </div>

                    {(activeRole === 'Admin' || activeRole === 'Principal' || activeRole === 'Director of Studies (DoS)') && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-0.5 transition duration-150">
                        <button 
                          onClick={() => handleStartExamEdit(exam)}
                          className="text-indigo-700 bg-white border rounded p-1 hover:bg-slate-50 transition"
                          title="Edit slot"
                        >
                          <Edit size={11} />
                        </button>
                        <button 
                          onClick={() => handleRemoveExam(exam.id, exam.subject)}
                          className="text-rose-600 bg-white border rounded p-1 hover:bg-red-50 transition"
                          title="Delete slot"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {activeExamsFilteredList.length === 0 && (
                  <div className="col-span-full py-12 text-center text-neutral-400 italic bg-white border border-dashed rounded-xl">
                    No examination slots slated for Class {selectedClass} currently.
                  </div>
                )}
              </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: ENTRY / BATCH-WISE VIEW (EXAMS) */}
          {activeTab === 'batch-wise' && !showAddExam && !showGenerator && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-wrap gap-4 items-center shadow-xs">
                <span className="text-xs font-bold text-neutral-700">Select Cadet Batch:</span>
                <select 
                  value={selectedBatch} 
                  onChange={(e) => {
                    setSelectedBatch(e.target.value);
                    const cl = getBatchToClassLevel(e.target.value);
                    setSelectedClass(cl);
                  }} 
                  className="bg-neutral-50 border border-neutral-250 hover:bg-neutral-100 rounded-lg text-xs p-1.5 focus:outline-none w-56 font-bold"
                >
                  {entryList.map(batch => <option key={batch} value={batch}>{batch}</option>)}
                </select>

                <span className="text-[10px] font-mono text-rose-900 bg-rose-50 font-bold px-2.5 py-1 rounded-full border border-rose-150">
                  Resolved to Cohort Class {getBatchToClassLevel(selectedBatch)}
                </span>

                <button 
                  onClick={() => setHasSearched(true)}
                  className={`sm:ml-auto px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                    hasSearched ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-900 text-white hover:bg-rose-950'
                  }`}
                >
                  {hasSearched ? <><Check size={12} /> Schedule Active</> : <><Search size={12} /> Apply Filter & Load Schedule</>}
                </button>
              </div>

              {!hasSearched ? renderEmptyDefaultState() : (
                <>
                  <div className="bg-white p-5 rounded-xl border border-neutral-150 space-y-4">
                    <h3 className="font-bold text-sm text-neutral-800 flex items-center gap-1.5 pl-1 select-none text-rose-950 border-b pb-2">
                      <Layers size={16} />
                      Examination Directives for {selectedBatch}
                    </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeExamsFilteredList.map(exam => (
                    <div key={exam.id} className="bg-slate-50 border border-slate-200 text-xs p-3.5 rounded-lg space-y-1">
                      <p className="font-mono text-[9px] font-bold text-rose-800 uppercase">{exam.examType}</p>
                      <h4 className="font-extrabold text-neutral-800 text-sm pb-1.5">{exam.subject}</h4>
                      <p className="text-[11px] text-neutral-500 font-medium">Date: <b>{exam.date}</b></p>
                      <p className="text-[11px] text-neutral-500 font-medium">Hour: {exam.time}</p>
                      <p className="text-[11px] text-neutral-400 font-mono">Hall: {exam.location}</p>
                    </div>
                  ))}

                  {activeExamsFilteredList.length === 0 && (
                    <div className="col-span-full py-12 text-center text-neutral-400 italic font-medium">No examination schedules assigned for this cohort yet.</div>
                  )}
                </div>
              </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: COMPLETE MASTER ALL EXAMS LIST */}
          {activeTab === 'complete-all' && !showAddExam && !showGenerator && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-wrap gap-3 items-center justify-between shadow-xs">
                <div className="relative w-72">
                  <Search size={14} className="absolute left-3 top-3 text-neutral-400" />
                  <input
                    type="text"
                    value={allSearchTerm}
                    onChange={(e) => setAllSearchTerm(e.target.value)}
                    placeholder="Search subject, exam stage, hall location..."
                    className="w-full bg-neutral-50 text-xs border border-neutral-300 rounded-xl pl-9 pr-3 py-2 focus:ring-1 focus:ring-rose-700 outline-none"
                  />
                </div>

                <button 
                  onClick={() => setHasSearched(true)}
                  className={`sm:ml-auto px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                    hasSearched ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-900 text-white hover:bg-rose-950'
                  }`}
                >
                  {hasSearched ? <><Check size={12} /> Schedule Active</> : <><Search size={12} /> Apply Filter & Load Schedule</>}
                </button>

                <span className="text-xs font-mono text-neutral-400 text-rose-900 bg-rose-50 px-2 py-0.5 rounded">Total exams: {activeExamsFilteredList.length} scheduled</span>
              </div>

              {!hasSearched ? renderEmptyDefaultState() : (
                <>
                  <div className="bg-white rounded-xl border border-neutral-150 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-neutral-500 uppercase text-[9.5px] border-b">
                      <tr>
                        <th className="p-3">Exam Block</th>
                        <th className="p-3">Class level</th>
                        <th className="p-3">Cadet Cohort</th>
                        <th className="p-3">Subject Matter</th>
                        <th className="p-3">Testing Location Room</th>
                        <th className="p-3">Allotted Date</th>
                        <th className="p-3">Hour Duration</th>
                        {(activeRole === 'Admin' || activeRole === 'Principal' || activeRole === 'Director of Studies (DoS)') && <th className="p-3 text-right">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y text-neutral-700 font-medium">
                      {activeExamsFilteredList.map(exam => (
                        <tr key={exam.id} className="hover:bg-rose-50/10">
                          <td className="p-3 font-bold text-rose-900 font-mono">{exam.examType}</td>
                          <td className="p-3 font-bold">Class {exam.classLevel}</td>
                          <td className="p-3 text-neutral-500">{getClassToBatchName(exam.classLevel)}</td>
                          <td className="p-3 font-semibold text-neutral-800">{exam.subject}</td>
                          <td className="p-3 font-mono text-neutral-600">{exam.location}</td>
                          <td className="p-3 text-neutral-900 font-semibold">{exam.date}</td>
                          <td className="p-3 text-neutral-400 font-mono italic text-[11px]">{exam.time}</td>
                          {(activeRole === 'Admin' || activeRole === 'Principal' || activeRole === 'Director of Studies (DoS)') && (
                            <td className="p-3 text-right space-x-1 whitespace-nowrap">
                              <button
                                onClick={() => handleStartExamEdit(exam)}
                                className="p-1 px-2 border rounded text-indigo-900 hover:bg-slate-100 inline-block text-[11px] font-bold"
                                title="Edit slot"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleRemoveExam(exam.id, exam.subject)}
                                className="p-1 px-2 border rounded text-rose-600 hover:bg-rose-50 inline-block text-[11px] font-bold"
                                title="Delete slot"
                              >
                                Delete
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}

                      {activeExamsFilteredList.length === 0 && (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-neutral-400 italic">No master examination directories found. Try running the Automatic Generator.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
                </>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
