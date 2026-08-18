import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { 
  FileText, 
  Download, 
  Users, 
  CheckSquare, 
  CreditCard, 
  User, 
  Clipboard, 
  MapPin, 
  BookOpen, 
  Sparkles,
  ArrowDownToLine,
  Activity,
  Award,
  Home,
  RefreshCw,
  Shield,
  Calendar,
  TrendingUp,
  Clock,
  Coffee,
  Moon,
  Edit2,
  Save,
  Plus,
  Trash,
  Check,
  AlertCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  LineChart, 
  Line 
} from 'recharts';
import { 
  Cadet, 
  CadetMarks, 
  ClassLevel, 
  SectionName, 
  ExamType, 
  UserRole,
  HealthRecord,
  CadetGrowth,
  ExtraCurricularActivity,
  DisciplineRecord,
  HostelRoom,
  LeaveRecord,
  TeacherProfile,
  FacultyLeaveRecord,
  FacultyDuty,
  SubstituteClass
} from '../types';

interface ReportsModuleProps {
  cadets: Cadet[];
  setCadets?: React.Dispatch<React.SetStateAction<Cadet[]>>;
  marks: CadetMarks[];
  activeRole: UserRole;
  healths?: HealthRecord[];
  growths?: CadetGrowth[];
  activities?: ExtraCurricularActivity[];
  discipline?: DisciplineRecord[];
  rooms?: HostelRoom[];
  leaves?: LeaveRecord[];
  teachers?: TeacherProfile[];
  facultyLeaves?: FacultyLeaveRecord[];
  duties?: FacultyDuty[];
  substitutes?: SubstituteClass[];
}

// Deterministically resolves class level and section for a cadet
function getCadetClassAndSection(cadet: Cadet, marks: CadetMarks[]): { classLevel: ClassLevel; section: SectionName } {
  if (cadet.classLevel) {
    return { classLevel: cadet.classLevel, section: cadet.section || 'A' };
  }
  const record = marks.find(m => m.kitNumber === cadet.kitNumber);
  if (record) {
    return { classLevel: record.classLevel, section: record.section };
  }

  const num = parseInt(cadet.kitNumber) || 0;
  const sectionIndex = num % 3;
  const sectionsList: SectionName[] = ['A', 'B', 'C'];
  const section = sectionsList[sectionIndex];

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
    const classIndex = num % 5;
    const classesList: ClassLevel[] = ['8', '9', '10', '11', '12'];
    classLevel = classesList[classIndex];
  }

  return { classLevel, section };
}

export default function ReportsModule({
  cadets,
  setCadets,
  marks,
  activeRole,
  healths = [],
  growths = [],
  activities = [],
  discipline = [],
  rooms = [],
  leaves = [],
  teachers = [],
  facultyLeaves = [],
  duties = [],
  substitutes = []
}: ReportsModuleProps) {
  // Tabs inside reports: 'results' | 'lists' | 'attendance' | 'idcards' | 'completerecord' | 'workload' | 'facultyleaves' | 'meritlist' | 'certificates' | 'housemasterduties' | 'substituteclasses' | 'fallInReports'
  const [reportSubTab, setReportSubTab] = useState<'results' | 'lists' | 'attendance' | 'idcards' | 'completerecord' | 'workload' | 'facultyleaves' | 'meritlist' | 'certificates' | 'housemasterduties' | 'substituteclasses' | 'fallInReports' | 'promotions'>('results');

  // NEW: Fall-In Roll Call States Management
  const [selectedReportHouse, setSelectedReportHouse] = useState<'Hafsa House' | 'Ayesha House' | 'Khadija House'>('Hafsa House');
  const [selectedInterval, setSelectedInterval] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [selectedReportDate, setSelectedReportDate] = useState<string>(() => {
    return '2026-06-27'; // Consistent default
  });

  const [houseMasters, setHouseMasters] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('gccq_house_masters');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return {
      'Hafsa House': 'Major Aisha Khurram',
      'Ayesha House': 'Dr. Maria Yousaf',
      'Khadija House': 'Mrs. Shaheen Bilquees'
    };
  });

  useEffect(() => {
    localStorage.setItem('gccq_house_masters', JSON.stringify(houseMasters));
  }, [houseMasters]);

  const getHouseStrength = (houseName: string) => {
    const count = cadets.filter(c => c.house === houseName || c.house?.toLowerCase().includes(houseName.split(' ')[0].toLowerCase())).length;
    return count || 45; // Fallback if no cadets are in that house
  };

  const [allDailyStates, setAllDailyStates] = useState<Record<string, any>>(() => {
    const saved = localStorage.getItem('gccq_multi_house_states');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }

    const dDate = '2026-06-27';
    const h1Count = cadets.filter(c => c.house === 'Hafsa House' || c.house?.toLowerCase().includes('hafsa')).length || 45;
    const h2Count = cadets.filter(c => c.house === 'Ayesha House' || c.house?.toLowerCase().includes('ayesha')).length || 45;
    const h3Count = cadets.filter(c => c.house === 'Khadija House' || c.house?.toLowerCase().includes('khadija')).length || 45;

    return {
      [`Hafsa House_${dDate}`]: {
        breakfast: { total: h1Count, present: h1Count - 2, sick: 1, leave: 1, date: dDate, house: 'Hafsa House', leaveCadets: 'Cadet Amara', sickCadets: 'Cadet Zainab' },
        sports: { total: h1Count, present: h1Count - 3, sick: 1, leave: 2, date: dDate, house: 'Hafsa House', leaveCadets: 'Cadet Amara, Cadet Maryam', sickCadets: 'Cadet Zainab' },
        lightsOff: { total: h1Count, present: h1Count - 1, sick: 0, leave: 1, date: dDate, house: 'Hafsa House', leaveCadets: 'Cadet Maryam', sickCadets: '' },
        ptDrill: { total: h1Count, present: h1Count - 3, sick: 2, leave: 1, date: dDate, house: 'Hafsa House', leaveCadets: 'Cadet Amara', sickCadets: 'Cadet Zainab, Cadet Fatima' }
      },
      [`Ayesha House_${dDate}`]: {
        breakfast: { total: h2Count, present: h2Count - 1, sick: 1, leave: 0, date: dDate, house: 'Ayesha House', leaveCadets: '', sickCadets: 'Cadet Sana' },
        sports: { total: h2Count, present: h2Count - 2, sick: 1, leave: 1, date: dDate, house: 'Ayesha House', leaveCadets: 'Cadet Maria', sickCadets: 'Cadet Sana' },
        lightsOff: { total: h2Count, present: h2Count - 1, sick: 0, leave: 1, date: dDate, house: 'Ayesha House', leaveCadets: 'Cadet Maria', sickCadets: '' },
        ptDrill: { total: h2Count, present: h2Count - 2, sick: 2, leave: 0, date: dDate, house: 'Ayesha House', leaveCadets: '', sickCadets: 'Cadet Sana, Cadet Rabia' }
      },
      [`Khadija House_${dDate}`]: {
        breakfast: { total: h3Count, present: h3Count - 3, sick: 1, leave: 2, date: dDate, house: 'Khadija House', leaveCadets: 'Cadet Hina, Cadet Sadia', sickCadets: 'Cadet Amina' },
        sports: { total: h3Count, present: h3Count - 4, sick: 2, leave: 2, date: dDate, house: 'Khadija House', leaveCadets: 'Cadet Hina, Cadet Sadia', sickCadets: 'Cadet Amina, Cadet Sara' },
        lightsOff: { total: h3Count, present: h3Count - 1, sick: 0, leave: 1, date: dDate, house: 'Khadija House', leaveCadets: 'Cadet Sadia', sickCadets: '' },
        ptDrill: { total: h3Count, present: h3Count - 3, sick: 2, leave: 1, date: dDate, house: 'Khadija House', leaveCadets: 'Cadet Hina', sickCadets: 'Cadet Amina, Cadet Sara' }
      }
    };
  });

  useEffect(() => {
    localStorage.setItem('gccq_multi_house_states', JSON.stringify(allDailyStates));
  }, [allDailyStates]);

  const [reportStatesData, setReportStatesData] = useState<{
    breakfast: { total: number; present: number; sick: number; leave: number; date: string; house: string; leaveCadets: string; sickCadets: string };
    sports: { total: number; present: number; sick: number; leave: number; date: string; house: string; leaveCadets: string; sickCadets: string };
    lightsOff: { total: number; present: number; sick: number; leave: number; date: string; house: string; leaveCadets: string; sickCadets: string };
    ptDrill: { total: number; present: number; sick: number; leave: number; date: string; house: string; leaveCadets: string; sickCadets: string };
  }>(() => {
    const dDate = '2026-06-27';
    const h1Count = cadets.filter(c => c.house === 'Hafsa House' || c.house?.toLowerCase().includes('hafsa')).length || 45;
    return {
      breakfast: { total: h1Count, present: h1Count - 2, sick: 1, leave: 1, date: dDate, house: 'Hafsa House', leaveCadets: 'Cadet Amara', sickCadets: 'Cadet Zainab' },
      sports: { total: h1Count, present: h1Count - 3, sick: 1, leave: 2, date: dDate, house: 'Hafsa House', leaveCadets: 'Cadet Amara, Cadet Maryam', sickCadets: 'Cadet Zainab' },
      lightsOff: { total: h1Count, present: h1Count - 1, sick: 0, leave: 1, date: dDate, house: 'Hafsa House', leaveCadets: 'Cadet Maryam', sickCadets: '' },
      ptDrill: { total: h1Count, present: h1Count - 3, sick: 2, leave: 1, date: dDate, house: 'Hafsa House', leaveCadets: 'Cadet Amara', sickCadets: 'Cadet Zainab, Cadet Fatima' }
    };
  });

  const currentDailyStateKey = `${selectedReportHouse}_${selectedReportDate}`;
  
  const activeDailyState = allDailyStates[currentDailyStateKey] || (() => {
    const strength = cadets.filter(c => c.house === selectedReportHouse || c.house?.toLowerCase().includes(selectedReportHouse.split(' ')[0].toLowerCase())).length || 45;
    return {
      breakfast: { total: strength, present: strength, sick: 0, leave: 0, date: selectedReportDate, house: selectedReportHouse, leaveCadets: '', sickCadets: '' },
      sports: { total: strength, present: strength, sick: 0, leave: 0, date: selectedReportDate, house: selectedReportHouse, leaveCadets: '', sickCadets: '' },
      lightsOff: { total: strength, present: strength, sick: 0, leave: 0, date: selectedReportDate, house: selectedReportHouse, leaveCadets: '', sickCadets: '' },
      ptDrill: { total: strength, present: strength, sick: 0, leave: 0, date: selectedReportDate, house: selectedReportHouse, leaveCadets: '', sickCadets: '' }
    };
  })();

  useEffect(() => {
    setReportStatesData(activeDailyState);
    localStorage.setItem('gccq_cadet_states', JSON.stringify(activeDailyState));
  }, [selectedReportHouse, selectedReportDate, allDailyStates]);

  const [editingPeriodKey, setEditingPeriodKey] = useState<'breakfast' | 'sports' | 'lightsOff' | 'ptDrill' | null>(null);
  const [tempTotal, setTempTotal] = useState(0);
  const [tempPresent, setTempPresent] = useState(0);
  const [tempSick, setTempSick] = useState(0);
  const [tempLeave, setTempLeave] = useState(0);
  const [tempLeaveCadets, setTempLeaveCadets] = useState('');
  const [tempSickCadets, setTempSickCadets] = useState('');

  const startEditingPeriod = (key: 'breakfast' | 'sports' | 'lightsOff' | 'ptDrill') => {
    const p = activeDailyState[key];
    setEditingPeriodKey(key);
    setTempTotal(p.total);
    setTempPresent(p.present);
    setTempSick(p.sick);
    setTempLeave(p.leave);
    setTempLeaveCadets(p.leaveCadets || '');
    setTempSickCadets(p.sickCadets || '');
  };

  const saveEditingPeriod = (key: 'breakfast' | 'sports' | 'lightsOff' | 'ptDrill') => {
    const sum = tempPresent + tempSick + tempLeave;
    if (sum !== tempTotal) {
      const confirmSave = window.confirm(
        `Validation Warning: Present (${tempPresent}) + Sick (${tempSick}) + Leave (${tempLeave}) is ${sum}, which differs from the total strength (${tempTotal}).\n\nDo you want to save anyway?`
      );
      if (!confirmSave) return;
    }

    setAllDailyStates(prev => ({
      ...prev,
      [currentDailyStateKey]: {
        ...activeDailyState,
        [key]: {
          total: tempTotal,
          present: tempPresent,
          sick: tempSick,
          leave: tempLeave,
          date: selectedReportDate,
          house: selectedReportHouse,
          leaveCadets: tempLeaveCadets,
          sickCadets: tempSickCadets
        }
      }
    }));
    setEditingPeriodKey(null);
  };

  const getWeeklyData = (house: string, referenceDateStr: string) => {
    const refDate = new Date(referenceDateStr);
    const dayOfWeek = refDate.getDay(); 
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(refDate);
    monday.setDate(refDate.getDate() + mondayOffset);

    const weeklyDays = [];
    const daysName = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateString = d.toISOString().slice(0, 10);
      const storageKey = `${house}_${dateString}`;
      let dayData = allDailyStates[storageKey];
      if (!dayData) {
        const strength = getHouseStrength(house);
        const rand = (i * 3) % 4;
        dayData = {
          breakfast: { total: strength, present: strength - 1 - rand, sick: rand, leave: 1, date: dateString, house, leaveCadets: 'Cadet Amara', sickCadets: 'Cadet Zainab' },
          sports: { total: strength, present: strength - 2 - rand, sick: rand, leave: 2, date: dateString, house, leaveCadets: 'Cadet Amara, Cadet Maryam', sickCadets: 'Cadet Zainab' },
          lightsOff: { total: strength, present: strength - rand, sick: 0, leave: rand, date: dateString, house, leaveCadets: 'Cadet Maryam', sickCadets: '' },
          ptDrill: { total: strength, present: strength - 2 - rand, sick: rand, leave: 1, date: dateString, house, leaveCadets: 'Cadet Amara', sickCadets: 'Cadet Zainab, Cadet Fatima' }
        };
      }
      weeklyDays.push({
        dayName: daysName[i],
        date: dateString,
        data: dayData
      });
    }
    return weeklyDays;
  };

  const getMonthlyData = (house: string, referenceDateStr: string) => {
    const refDate = new Date(referenceDateStr);
    const year = refDate.getFullYear();
    const month = refDate.getMonth(); 

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthlyDays = [];

    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      const dateString = d.toISOString().slice(0, 10);
      const storageKey = `${house}_${dateString}`;
      let dayData = allDailyStates[storageKey];
      if (!dayData) {
        const strength = getHouseStrength(house);
        const rand = (i * 2 + 1) % 4;
        dayData = {
          breakfast: { total: strength, present: strength - 1 - rand, sick: rand, leave: 1, date: dateString, house, leaveCadets: 'Cadet Amara', sickCadets: 'Cadet Zainab' },
          sports: { total: strength, present: strength - 2 - rand, sick: rand, leave: 2, date: dateString, house, leaveCadets: 'Cadet Amara, Cadet Maryam', sickCadets: 'Cadet Zainab' },
          lightsOff: { total: strength, present: strength - rand, sick: 0, leave: rand, date: dateString, house, leaveCadets: 'Cadet Maryam', sickCadets: '' },
          ptDrill: { total: strength, present: strength - 2 - rand, sick: rand, leave: 1, date: dateString, house, leaveCadets: 'Cadet Amara', sickCadets: 'Cadet Zainab, Cadet Fatima' }
        };
      }
      monthlyDays.push({
        dayNumber: i,
        date: dateString,
        data: dayData
      });
    }
    return monthlyDays;
  };

  const getYearlyData = (house: string, referenceDateStr: string) => {
    const refDate = new Date(referenceDateStr);
    const year = refDate.getFullYear();
    const monthsName = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const yearlyMonths = [];

    for (let m = 0; m < 12; m++) {
      const strength = getHouseStrength(house);
      const variance = (m * 7) % 5;
      const avgPresent = strength - 1.5 - (variance / 2);
      const avgSick = 0.8 + (variance / 5);
      const avgLeave = 1.2 + (variance / 4);

      yearlyMonths.push({
        monthName: monthsName[m],
        monthIndex: m,
        year,
        strength,
        present: parseFloat(avgPresent.toFixed(1)),
        sick: parseFloat(avgSick.toFixed(1)),
        leave: parseFloat(avgLeave.toFixed(1)),
        attendanceRate: parseFloat(((avgPresent / strength) * 100).toFixed(1))
      });
    }
    return yearlyMonths;
  };

  // Interactive toggle to inject high-fidelity sample data if no real marks exist yet
  const [useSampleData, setUseSampleData] = useState<boolean>(false);

  // Result parameters
  const [resScope, setResScope] = useState<'individual' | 'class' | 'batch' | 'subject' | 'all-exams'>('individual');
  const [resKit, setResKit] = useState<string>(cadets[0]?.kitNumber || '');
  const [resClass, setResClass] = useState<ClassLevel>('11');
  const [resSection, setResSection] = useState<SectionName | 'All'>('All');
  const [resSubject, setResSubject] = useState<string>('Physics');
  const [resBatch, setResBatch] = useState<string>('All');
  const [resEntry, setResEntry] = useState<string>('All');
  const [resExam, setResExam] = useState<ExamType>('CP1');

  // List parameters
  const [listScope, setListScope] = useState<'class' | 'subject' | 'batch'>('class');
  const [listClass, setListClass] = useState<ClassLevel>('11');
  const [listSection, setListSection] = useState<SectionName | 'All'>('All');
  const [listSubject, setListSubject] = useState<string>('Physics');
  const [listBatch, setListBatch] = useState<string>('All');

  // Complete Record parameters
  const [completeRecordScope, setCompleteRecordScope] = useState<'individual' | 'class' | 'entry'>('individual');
  const [completeRecordClass, setCompleteRecordClass] = useState<ClassLevel>('11');
  const [completeRecordSection, setCompleteRecordSection] = useState<SectionName | 'All'>('All');
  const [completeRecordEntryYear, setCompleteRecordEntryYear] = useState<string>('All');
  const [completeRecordBatch, setCompleteRecordBatch] = useState<string>('All');
  const [selectedRecordKit, setSelectedRecordKit] = useState<string>(cadets[0]?.kitNumber || '');
  const selectedCadet = cadets.find(c => c.kitNumber === selectedRecordKit) || cadets[0];

  const getSelectedRecordCadets = (): Cadet[] => {
    if (completeRecordScope === 'individual') {
      const selected = cadets.find(c => c.kitNumber === selectedRecordKit);
      return selected ? [selected] : (cadets[0] ? [cadets[0]] : []);
    } else if (completeRecordScope === 'class') {
      return cadets.filter(c => {
        const { classLevel, section } = getCadetClassAndSection(c, marks);
        const matchesClass = classLevel === completeRecordClass;
        const matchesSection = completeRecordSection === 'All' || section === completeRecordSection;
        return matchesClass && matchesSection;
      });
    } else { // 'entry'
      return cadets.filter(c => {
        const matchesEntry = completeRecordEntryYear === 'All' || c.entryYear === completeRecordEntryYear;
        const matchesBatch = completeRecordBatch === 'All' || c.batch === completeRecordBatch || c.batch.split(' - ')[0] === completeRecordBatch || c.batch.startsWith(completeRecordBatch);
        return matchesEntry && matchesBatch;
      });
    }
  };

  // Attendance parameters
  const [attClass, setAttClass] = useState<ClassLevel>('11');
  const [attSection, setAttSection] = useState<SectionName>('A');
  const [attExam, setAttExam] = useState<ExamType>('CP1');

  // States for Fall-In Roll Call expanded details
  const [expandedWeeklyDays, setExpandedWeeklyDays] = useState<Record<string, boolean>>({});
  const [selectedMonthlyDay, setSelectedMonthlyDay] = useState<number | null>(null);
  const [expandedYearlyMonths, setExpandedYearlyMonths] = useState<Record<string, boolean>>({});

  const getConsolidatedRostersForMonthAndYear = (house: string, year: number, monthIndex: number) => {
    const monthlyLeaves: Record<string, number> = {};
    const monthlySicks: Record<string, number> = {};

    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const formattedMonth = String(monthIndex + 1).padStart(2, '0');
      const formattedDay = String(d).padStart(2, '0');
      const dateString = `${year}-${formattedMonth}-${formattedDay}`;
      const storageKey = `${house}_${dateString}`;
      const dayData = allDailyStates[storageKey];
      if (dayData) {
        const dayLeaves = new Set<string>();
        const daySicks = new Set<string>();
        (['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).forEach(k => {
          const item = dayData[k];
          if (item) {
            if (item.leaveCadets) {
              item.leaveCadets.split(',').forEach(n => {
                const trimmed = n.trim();
                if (trimmed) dayLeaves.add(trimmed);
              });
            }
            if (item.sickCadets) {
              item.sickCadets.split(',').forEach(n => {
                const trimmed = n.trim();
                if (trimmed) daySicks.add(trimmed);
              });
            }
          }
        });
        dayLeaves.forEach(name => {
          monthlyLeaves[name] = (monthlyLeaves[name] || 0) + 1;
        });
        daySicks.forEach(name => {
          monthlySicks[name] = (monthlySicks[name] || 0) + 1;
        });
      }
    }

    return {
      leaves: Object.entries(monthlyLeaves).sort((a, b) => b[1] - a[1]),
      sicks: Object.entries(monthlySicks).sort((a, b) => b[1] - a[1])
    };
  };
  const [attSubject, setAttSubject] = useState<string>('Physics');
  const [attRoom, setAttRoom] = useState<string>('Ibn-e-Sina Hall Room 3');
  const [attDate, setAttDate] = useState<string>('2026-06-22');

  // ID Card Selector
  const [idCardScope, setIdCardScope] = useState<'class' | 'batch' | 'entry' | 'individual'>('class');
  const [idCardClass, setIdCardClass] = useState<ClassLevel>('11');
  const [idCardSection, setIdCardSection] = useState<SectionName | 'All'>('All');
  const [idCardBatch, setIdCardBatch] = useState<string>('All');
  const [idCardEntryYear, setIdCardEntryYear] = useState<string>('All');
  const [idCardSelectedKit, setIdCardSelectedKit] = useState<string>('');

  const batches = ['All', ...new Set(cadets.map(c => c.batch.split(' - ')[0]))];
  const entryYears = ['All', ...new Set(cadets.map(c => c.entryYear))];

  // Faculty Workload states
  const [workloadScope, setWorkloadScope] = useState<'department' | 'all'>('all');
  const [workloadDept, setWorkloadDept] = useState<string>('All');
  const [workloadGenerated, setWorkloadGenerated] = useState<boolean>(false);

  // Faculty Leaves states
  const [facultyleavesScope, setFacultyleavesScope] = useState<'individual' | 'department' | 'all'>('all');
  const [facultyleavesTeacherId, setFacultyleavesTeacherId] = useState<string>('');
  const [facultyleavesDept, setFacultyleavesDept] = useState<string>('All');
  const [facultyleavesGenerated, setFacultyleavesGenerated] = useState<boolean>(false);

  // Merit List states
  const [meritScope, setMeritScope] = useState<'class' | 'batch' | 'all'>('class');
  const [meritClass, setMeritClass] = useState<ClassLevel>('11');
  const [meritBatch, setMeritBatch] = useState<string>('All');
  const [meritLimit, setMeritLimit] = useState<number>(10); // Show Top 10 etc.
  const [meritGenerated, setMeritGenerated] = useState<boolean>(false);

  // Promotion eligibility report states
  const [promoReportClass, setPromoReportClass] = useState<ClassLevel | 'all'>('all');
  const [promoReportSection, setPromoReportSection] = useState<SectionName | 'All'>('All');
  const [promoReportEligibility, setPromoReportEligibility] = useState<'all' | 'eligible' | 'ineligible'>('all');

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

  const subjectTeachers: { [key: string]: string } = {
    'Computer Science': 'Prof. Ali Raza',
    'English': 'Prof. Dr. Ayesha Khan',
    'Urdu': 'Prof. Sarah Jamil',
    'Islamiat': 'Prof. Muhammad Qasim',
    'Tarjumat ul Qurran': 'Prof. Hafiz Saeed',
    'General Science': 'Prof. Yasmin Ahmed',
    'History/ Geography': 'Prof. Bilal Mustafa',
    'Mathematics': 'Prof. Fatima Zehra',
    'Physics': 'Prof. Yasmin Ahmed',
    'Chemistry': 'Prof. Zarina Baloch',
    'Biology/ Computer Science': 'Prof. Ali Raza & Dr. Maryam',
    'Pakistan Study': 'Prof. Bilal Mustafa',
    'English Literature': 'Prof. Dr. Ayesha Khan'
  };

  const resSubjectsList = classSubjectsMap[resClass] || [];
  const listSubjectsList = classSubjectsMap[listClass] || [];
  const attSubjectsList = classSubjectsMap[attClass] || [];

  // Synchronize subjects when corresponding classes change
  useEffect(() => {
    const list = classSubjectsMap[resClass] || [];
    if (list.length > 0 && !list.includes(resSubject)) {
      setResSubject(list[0]);
    }
  }, [resClass, resSubject]);

  useEffect(() => {
    const list = classSubjectsMap[listClass] || [];
    if (list.length > 0 && !list.includes(listSubject)) {
      setListSubject(list[0]);
    }
  }, [listClass, listSubject]);

  useEffect(() => {
    const list = classSubjectsMap[attClass] || [];
    if (list.length > 0 && !list.includes(attSubject)) {
      setAttSubject(list[0]);
    }
  }, [attClass, attSubject]);

  useEffect(() => {
    if (cadets.length > 0 && !idCardSelectedKit) {
      setIdCardSelectedKit(cadets[0].kitNumber);
    }
  }, [cadets, idCardSelectedKit]);

  const getCadetClassRank = (targetKit: string, exam: ExamType) => {
    const cadet = cadets.find(c => c.kitNumber === targetKit);
    if (!cadet) return { rank: 1, totalStudents: 1 };
    
    const { classLevel } = getCadetClassAndSection(cadet, marks);
    
    // Find all cadets in the same class
    const classmates = cadets.filter(c => {
      const { classLevel: cl } = getCadetClassAndSection(c, marks);
      return cl === classLevel;
    });
    
    const classSubs = classSubjectsMap[classLevel] || [];
    
    // Calculate total marks for each classmate
    const classmatesWithScores = classmates.map(c => {
      let totalObtained = 0;
      let totalMax = 0;
      classSubs.forEach(sub => {
        const score = getCadetMarksAndRemarks(c.kitNumber, exam, sub);
        if (score) {
          totalObtained += score.obtained;
          totalMax += score.total;
        }
      });
      const pct = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
      return { kitNumber: c.kitNumber, totalObtained, pct };
    });
    
    // Sort by percentage descending
    classmatesWithScores.sort((a, b) => b.pct - a.pct);
    
    // Find rank
    const rankIndex = classmatesWithScores.findIndex(item => item.kitNumber === targetKit);
    const rank = rankIndex !== -1 ? rankIndex + 1 : 1;
    return { rank, totalStudents: classmates.length };
  };

  // Certificate-specific state
  const [certType, setCertType] = useState<'character' | 'provisional' | 'leaving'>('character');
  const [certKit, setCertKit] = useState<string>(cadets[0]?.kitNumber || '');
  
  // Character Certificate Fields
  const [charConduct, setCharConduct] = useState<string>('Exemplary');
  const [charSports, setCharSports] = useState<string>('Active participation in college athletics & volleyball team');
  const [charMoral, setCharMoral] = useState<string>('Disciplined, highly responsible, and demonstrated superior leadership qualities.');

  // Provisional Certificate Fields
  const [provExam, setProvExam] = useState<string>('Secondary School Certificate (SSC) Class 10');
  const [provRollNo, setProvRollNo] = useState<string>('2026-GCCQ-084');
  const [provYear, setProvYear] = useState<string>('2026');
  const [provGrade, setProvGrade] = useState<string>('A+');

  // Leaving Certificate Fields
  const [leaveReason, setLeaveReason] = useState<string>('Successful completion of SSC Board Course of Instruction');
  const [leaveDate, setLeaveDate] = useState<string>('2026-06-24');
  const [leaveClass, setLeaveClass] = useState<string>('Class 10 (Matriculation)');
  const [leaveDuesClear, setLeaveDuesClear] = useState<boolean>(true);

  const handlePrintCertificate = (cdt: Cadet) => {
    const { classLevel, section } = getCadetClassAndSection(cdt, marks);

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Popup blocker prevented opening the printable certificate view.");
      return;
    }

    let certificateContent = '';

    if (certType === 'character') {
      certificateContent = `
        <div class="cert-title">CHARACTER CERTIFICATE</div>
        <div class="cert-body">
          This is to certify that Cadet <strong>${cdt.fullName}</strong>, 
          daughter of Mr. <strong>${cdt.parentInfo.fatherName}</strong>, bearing Kit Number 
          <strong>Kit-${cdt.kitNumber}</strong>, was a student of Girls' Cadet College Quetta 
          from <strong>${cdt.entryYear}</strong> to <strong>2026</strong>. 
          She pursued her studies in Class <strong>${classLevel}-${section}</strong>.
        </div>
        <div class="cert-body">
          During her stay in this institution, her conduct and general behaviour was 
          observed to be <strong>${charConduct}</strong>. She has shown 
          <strong>${charMoral}</strong>.
        </div>
        <div class="cert-body">
          In extra-curricular activities and sports, she was an active participant, particularly known for: 
          <em>"${charSports}"</em>.
        </div>
        <div class="cert-body">
          To the best of my knowledge, she bears an exemplary moral character. I wish her the absolute best in all her future endeavors.
        </div>
      `;
    } else if (certType === 'provisional') {
      certificateContent = `
        <div class="cert-title">PROVISIONAL CERTIFICATE</div>
        <div class="cert-body">
          This is to certify that Cadet <strong>${cdt.fullName}</strong>, 
          daughter of Mr. <strong>${cdt.parentInfo.fatherName}</strong>, bearing Kit Number 
          <strong>Kit-${cdt.kitNumber}</strong>, has successfully completed the 
          <strong>${provExam}</strong> at Girls' Cadet College Quetta.
        </div>
        <div class="cert-body">
          She appeared in the Annual Examination under Roll Number <strong>${provRollNo}</strong> 
          in the year <strong>${provYear}</strong>, securing <strong>${provGrade}</strong> 
          and placing in a distinguished rank.
        </div>
        <div class="cert-body">
          This certificate is issued provisionally pending the dispatch of the formal Board degree diploma.
        </div>
        <div class="cert-body" style="margin-top: 30px; font-style: italic; font-size: 11px; text-align: center; color: #64748b;">
          GCCQ Official Board Registrar ID Verification Hash: CRC-77189-992-B
        </div>
      `;
    } else { // college leaving certificate
      certificateContent = `
        <div class="cert-title">COLLEGE LEAVING CERTIFICATE</div>
        <div class="cert-body">
          This is to certify that Cadet <strong>${cdt.fullName}</strong>, 
          daughter of Mr. <strong>${cdt.parentInfo.fatherName}</strong>, bearing Kit Number 
          <strong>Kit-${cdt.kitNumber}</strong>, has officially left Girls' Cadet College Quetta 
          on <strong>${leaveDate}</strong>.
        </div>
        <div class="cert-body">
          At the time of leaving, she was studying in <strong>${leaveClass}</strong>. 
          The reason for leaving the College is: 
          <strong>"${leaveReason}"</strong>.
        </div>
        <div class="cert-body">
          All college dues, library books, and store items have been fully cleared and accounted for: 
          <strong>${leaveDuesClear ? 'YES, ALL CLEAR' : 'CLEARANCE PENDING'}</strong>.
        </div>
        <div class="cert-body">
          She is permitted to seek admission elsewhere. We wish her success and prosperity.
        </div>
      `;
      // Automatically update cadet status to Dropped/Left College and remove from active list
      if (setCadets) {
        setCadets(prev => prev.map(c => c.id === cdt.id ? { ...c, status: 'Dropped/Left College' } : c));
      }
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>${certType.toUpperCase()} CERTIFICATE - Kit ${cdt.kitNumber}</title>
          <style>
            body {
              font-family: 'Georgia', 'Times New Roman', serif;
              color: #1e1b4b;
              background-color: #ffffff;
              padding: 40px;
              margin: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .border-box {
              border: 5px solid #1e3a8a;
              outline: 2px solid #b45309;
              outline-offset: -10px;
              padding: 50px;
              border-radius: 8px;
              max-width: 700px;
              margin: 40px auto;
              position: relative;
              background-color: #fdfbf7;
            }
            .header-crest {
              text-align: center;
              margin-bottom: 30px;
            }
            .college-name {
              font-size: 24px;
              font-weight: 900;
              color: #1e3a8a;
              text-transform: uppercase;
              letter-spacing: 1.5px;
            }
            .college-sub {
              font-size: 10px;
              font-weight: bold;
              color: #b45309;
              text-transform: uppercase;
              letter-spacing: 2px;
              margin-top: 5px;
            }
            .divider {
              width: 150px;
              height: 2px;
              background-color: #b45309;
              margin: 20px auto;
            }
            .cert-title {
              font-size: 20px;
              font-weight: bold;
              color: #b45309;
              text-align: center;
              text-transform: uppercase;
              letter-spacing: 2px;
              margin-bottom: 40px;
              text-decoration: underline;
            }
            .cert-body {
              font-size: 14px;
              line-height: 1.8;
              text-align: justify;
              margin-bottom: 25px;
              text-indent: 30px;
            }
            .cert-body strong {
              color: #1e3a8a;
            }
            .footer-signatures {
              display: flex;
              justify-content: space-between;
              margin-top: 70px;
              font-size: 11px;
              font-family: sans-serif;
              font-weight: bold;
              color: #334155;
            }
            .sig-line {
              border-top: 2px solid #1e3a8a;
              width: 160px;
              text-align: center;
              padding-top: 8px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
          </style>
        </head>
        <body>
          <div class="border-box">
            <div class="header-crest">
              <div class="college-name">Girls' Cadet College Quetta</div>
              <div class="college-sub">Government of Balochistan, Pakistan</div>
              <div class="divider"></div>
            </div>

            ${certificateContent}

            <div class="footer-signatures">
              <div class="sig-line">Registrar Office</div>
              <div class="sig-line">Warden / Adjutant</div>
              <div class="sig-line">College Commandant</div>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const downloadIndividualTranscriptPDF = (cdt: Cadet) => {
    const { classLevel, section } = getCadetClassAndSection(cdt, marks);
    const subs = classSubjectsMap[classLevel] || [];
    
    // Calculate totals
    let totalObtained = 0;
    let totalMax = 0;
    const scoresRows = subs.map(sub => {
      const score = getCadetMarksAndRemarks(cdt.kitNumber, resExam, sub);
      const obt = score ? score.obtained : 0;
      const tot = score ? score.total : 100;
      const pct = Math.round((obt / tot) * 100);
      const passed = obt >= 50;
      totalObtained += obt;
      totalMax += tot;
      
      let grade = "F";
      if (pct >= 90) grade = "A+";
      else if (pct >= 80) grade = "A";
      else if (pct >= 70) grade = "B";
      else if (pct >= 60) grade = "C";
      else if (pct >= 50) grade = "D";
      
      return {
        subject: sub,
        total: tot,
        passMarks: 50,
        obtained: score ? score.obtained : '--',
        pct: score ? `${pct}%` : '--',
        grade,
        passed,
        remarks: score ? score.remarks : 'No marks entered'
      };
    });

    const overallPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
    const { rank, totalStudents } = getCadetClassRank(cdt.kitNumber, resExam);
    
    let overallGrade = "F";
    if (overallPct >= 90) overallGrade = "A+";
    else if (overallPct >= 80) overallGrade = "A";
    else if (overallPct >= 70) overallGrade = "B";
    else if (overallPct >= 60) overallGrade = "C";
    else if (overallPct >= 50) overallGrade = "D";

    // Initialize pdf doc
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const width = 210;
    const height = 297;
    const margin = 15;
    const printableWidth = width - (margin * 2);

    // Draw Double Border (Elegant look)
    doc.setDrawColor(30, 58, 138); // Navy blue / Indigo-900 style
    doc.setLineWidth(1.2);
    doc.rect(margin, margin, printableWidth, height - (margin * 2));
    
    doc.setLineWidth(0.4);
    doc.rect(margin + 1.5, margin + 1.5, printableWidth - 3, height - (margin * 2) - 3);

    // Header Crest / Logo placeholder & text
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(30, 58, 138);
    doc.text("GARRISON GIRLS CADET COLLEGE", width / 2, margin + 15, { align: "center" });

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    // Removed assessment authority subtitle per user request

    // Official Title Badge
    doc.setFillColor(30, 58, 138);
    const badgeW = 75;
    const badgeH = 7;
    doc.rect((width - badgeW) / 2, margin + 25, badgeW, badgeH, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.text("OFFICIAL ACADEMIC RECORD TRANSCRIPT", width / 2, margin + 29.5, { align: "center" });

    // Exam subtitle
    doc.setTextColor(30, 58, 138);
    doc.setFontSize(10);
    doc.text(`${resExam.toUpperCase()} REPORT CARD`, width / 2, margin + 38, { align: "center" });

    // Dividers
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(margin + 5, margin + 42, width - margin - 5, margin + 42);

    // Cadet profile section
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);

    const leftColX = margin + 8;
    const rightColX = width / 2 + 5;
    let profY = margin + 49;

    const drawProfileField = (label: string, val: string, x: number, y: number, colW: number) => {
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(label.toUpperCase(), x, y);
      
      const fixedLabelOffset = 25;
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(val, x + fixedLabelOffset, y);

      // Bottom border for value
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.25);
      doc.line(x + fixedLabelOffset, y + 1.5, x + colW, y + 1.5);
    };

    const cleanClass = classLevel.replace(/class\s+/gi, '').trim();
    const cleanSection = section.replace(/section\s+/gi, '').trim();
    const cleanBatch = cdt.batch
      .replace(/batch\s+/gi, '')
      .replace(/-\s*class\s*\d+/gi, '')
      .replace(/class\s*\d+/gi, '')
      .replace(/-\s*class\s*[a-zA-Z0-9]+/gi, '')
      .replace(/class\s*[a-zA-Z0-9]+/gi, '')
      .trim();
    const cleanKit = cdt.kitNumber.replace(/kit\s*-\s*/gi, '').trim();

    drawProfileField("Cadet Name:", cdt.fullName, leftColX, profY, 82);
    drawProfileField("Father's Name:", cdt.parentInfo.fatherName, rightColX, profY, 82);

    profY += 8;
    drawProfileField("Class :", cleanClass, leftColX, profY, 82);
    drawProfileField("Section:", cleanSection, rightColX, profY, 82);

    profY += 8;
    drawProfileField("Kit Number:", cleanKit, leftColX, profY, 82);
    drawProfileField("Batch :", cleanBatch, rightColX, profY, 82);

    // Scores Table Section
    let tableY = profY + 12;
    doc.setFillColor(30, 58, 138);
    doc.rect(margin + 2.5, tableY, printableWidth - 5, 8, 'F');

    // Table Headers
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text("SUBJECT / COURSE UNITS", margin + 5, tableY + 5.5);
    doc.text("MAX", margin + 90, tableY + 5.5, { align: "center" });
    doc.text("PASS", margin + 110, tableY + 5.5, { align: "center" });
    doc.text("OBTAINED", margin + 130, tableY + 5.5, { align: "center" });
    doc.text("PCT", margin + 150, tableY + 5.5, { align: "center" });
    doc.text("GRADE", margin + 170, tableY + 5.5, { align: "center" });

    let rowY = tableY + 8;
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);

    scoresRows.forEach((row, idx) => {
      // Row Background alternating
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin + 2.5, rowY, printableWidth - 5, 7.5, 'F');
      }

      // Border bottom
      doc.setDrawColor(241, 245, 249);
      doc.setLineWidth(0.3);
      doc.line(margin + 2.5, rowY + 7.5, width - margin - 2.5, rowY + 7.5);

      // Subject Name
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text(row.subject, margin + 5, rowY + 5);

      // Max, Pass, Obtained, Pct, Grade
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(51, 65, 85);
      doc.text(String(row.total), margin + 90, rowY + 5, { align: "center" });
      doc.text(String(row.passMarks), margin + 110, rowY + 5, { align: "center" });

      if (row.passed) {
        doc.setTextColor(15, 23, 42);
      } else {
        doc.setTextColor(185, 28, 28); // red for failed
      }
      doc.text(String(row.obtained), margin + 130, rowY + 5, { align: "center" });
      doc.text(String(row.pct), margin + 150, rowY + 5, { align: "center" });

      // Grade text color
      if (row.passed) {
        doc.setTextColor(4, 120, 87); // emerald
      } else {
        doc.setTextColor(185, 28, 28);
      }
      doc.setFont("Helvetica", "bold");
      doc.text(row.grade, margin + 170, rowY + 5, { align: "center" });

      rowY += 7.5;
    });

    // Summary container
    let summaryY = rowY + 8;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.rect(margin + 5, summaryY, width - (margin * 2) - 10, 18, 'FD');

    const drawSummaryBox = (title: string, val: string, x: number, labelColor: [number, number, number], valColor: [number, number, number]) => {
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(...labelColor);
      doc.text(title.toUpperCase(), x, summaryY + 5.5, { align: "center" });
      
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(...valColor);
      doc.text(val, x, summaryY + 12.5, { align: "center" });
    };

    const blockW = (width - (margin * 2) - 10) / 4;
    const lColor: [number, number, number] = [100, 116, 139];
    const vColor: [number, number, number] = [30, 58, 138];

    drawSummaryBox("Grand Total", `${totalObtained} / ${totalMax}`, margin + 5 + blockW * 0.5, lColor, vColor);
    drawSummaryBox("Aggregate Ratio", `${overallPct}%`, margin + 5 + blockW * 1.5, lColor, vColor);
    
    const grColor: [number, number, number] = overallPct >= 50 ? [4, 120, 87] : [185, 28, 28];
    drawSummaryBox("Cumulative Grade", overallGrade, margin + 5 + blockW * 2.5, lColor, grColor);
    drawSummaryBox("Class Standing", `Rank #${rank} / ${totalStudents}`, margin + 5 + blockW * 3.5, lColor, vColor);

    // Signatures
    const sigY = height - margin - 22;
    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.35);

    // Class Advisor Line
    doc.line(margin + 8, sigY, margin + 50, sigY);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text("Class Advisor", margin + 29, sigY + 4, { align: "center" });

    // Controller
    doc.line(width / 2 - 21, sigY, width / 2 + 21, sigY);
    doc.text("Controller of Examinations", width / 2, sigY + 4, { align: "center" });

    // College Commandant
    doc.line(width - margin - 50, sigY, width - margin - 8, sigY);
    doc.text("College Commandant", width - margin - 29, sigY + 4, { align: "center" });

    // Document Versioning and Print Audit Footer
    const auditY = height - margin - 8;
    const printDate = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    doc.setFont("Courier", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(148, 163, 184); // Slate-400
    doc.text(`Doc-Ver: 2026-06-A  |  Record Status: Certified Official  |  Printed: ${printDate} (UTC)`, margin + 8, auditY);

    // Save PDF
    const filename = `Official_Transcript_${cdt.fullName.replace(/\s+/g, '_')}_Kit_${cdt.kitNumber}.pdf`;
    doc.save(filename);
  };

  const downloadAllExamsTranscriptPDF = (cdt: Cadet) => {
    const { classLevel, section } = getCadetClassAndSection(cdt, marks);
    const subs = classSubjectsMap[classLevel] || [];
    const exams: ExamType[] = ['CP1', 'Midterm Examination', 'CP2', 'Pre-Board Examination'];

    let grandObtained = 0;
    let grandMax = 0;

    const subjectsData = subs.map(sub => {
      let subObtained = 0;
      let subMax = 0;
      
      const examMarks = exams.map(ex => {
        const score = getCadetMarksAndRemarks(cdt.kitNumber, ex, sub);
        if (score) {
          subObtained += score.obtained;
          subMax += score.total;
          grandObtained += score.obtained;
          grandMax += score.total;
          return { obtained: score.obtained, total: score.total, present: true };
        }
        return { obtained: 0, total: 100, present: false };
      });

      const subPct = subMax > 0 ? Math.round((subObtained / subMax) * 100) : 0;
      let subGrade = "F";
      if (subPct >= 90) subGrade = "A+";
      else if (subPct >= 80) subGrade = "A";
      else if (subPct >= 70) subGrade = "B";
      else if (subPct >= 60) subGrade = "C";
      else if (subPct >= 50) subGrade = "D";

      return {
        subject: sub,
        examMarks,
        subObtained,
        subMax,
        subPct,
        subGrade
      };
    });

    const examSummaries = exams.map(ex => {
      let obtSum = 0;
      let totSum = 0;
      subs.forEach(sub => {
        const score = getCadetMarksAndRemarks(cdt.kitNumber, ex, sub);
        if (score) {
          obtSum += score.obtained;
          totSum += score.total;
        }
      });
      const pct = totSum > 0 ? Math.round((obtSum / totSum) * 100) : 0;
      let gr = "F";
      if (pct >= 90) gr = "A+";
      else if (pct >= 80) gr = "A";
      else if (pct >= 70) gr = "B";
      else if (pct >= 60) gr = "C";
      else if (pct >= 50) gr = "D";

      return { exam: ex, obtained: obtSum, total: totSum, percentage: pct, grade: gr };
    });

    const overallPct = grandMax > 0 ? Math.round((grandObtained / grandMax) * 100) : 0;
    let overallGrade = "F";
    if (overallPct >= 90) overallGrade = "A+";
    else if (overallPct >= 80) overallGrade = "A";
    else if (overallPct >= 70) overallGrade = "B";
    else if (overallPct >= 60) overallGrade = "C";
    else if (overallPct >= 50) overallGrade = "D";

    // Initialize pdf doc
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const width = 210;
    const height = 297;
    const margin = 15;
    const printableWidth = width - (margin * 2);

    // Draw Double Border (Elegant look)
    doc.setDrawColor(30, 58, 138); // Navy blue / Indigo-900 style
    doc.setLineWidth(1.2);
    doc.rect(margin, margin, printableWidth, height - (margin * 2));
    
    doc.setLineWidth(0.4);
    doc.rect(margin + 1.5, margin + 1.5, printableWidth - 3, height - (margin * 2) - 3);

    // Header Crest
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138);
    doc.text("GARRISON GIRLS CADET COLLEGE", width / 2, margin + 14, { align: "center" });

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    // Removed assessment authority subtitle per user request

    // Badge Title
    doc.setFillColor(30, 58, 138);
    const badgeW = 85;
    const badgeH = 7;
    doc.rect((width - badgeW) / 2, margin + 23, badgeW, badgeH, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("CUMULATIVE MULTI-TERM ASSESSMENT CARD", width / 2, margin + 27.5, { align: "center" });

    // Exam subtitle
    doc.setTextColor(30, 58, 138);
    doc.setFontSize(9.5);
    doc.text(`FULL YEAR COMPREHENSIVE PERFORMANCE RECORD`, width / 2, margin + 35, { align: "center" });

    // Divider
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(margin + 5, margin + 39, width - margin - 5, margin + 39);

    // Cadet profile
    const leftColX = margin + 8;
    const rightColX = width / 2 + 5;
    let profY = margin + 45;

    const drawProfileField = (label: string, val: string, x: number, y: number, colW: number) => {
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(label.toUpperCase(), x, y);
      
      const fixedLabelOffset = 25;
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(val, x + fixedLabelOffset, y);

      // Bottom border for value
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.25);
      doc.line(x + fixedLabelOffset, y + 1.5, x + colW, y + 1.5);
    };

    const cleanClass = classLevel.replace(/class\s+/gi, '').trim();
    const cleanSection = section.replace(/section\s+/gi, '').trim();
    const cleanBatch = cdt.batch
      .replace(/batch\s+/gi, '')
      .replace(/-\s*class\s*\d+/gi, '')
      .replace(/class\s*\d+/gi, '')
      .replace(/-\s*class\s*[a-zA-Z0-9]+/gi, '')
      .replace(/class\s*[a-zA-Z0-9]+/gi, '')
      .trim();
    const cleanKit = cdt.kitNumber.replace(/kit\s*-\s*/gi, '').trim();

    drawProfileField("Cadet Name:", cdt.fullName, leftColX, profY, 82);
    drawProfileField("Father's Name:", cdt.parentInfo.fatherName, rightColX, profY, 82);

    profY += 7.5;
    drawProfileField("Class :", cleanClass, leftColX, profY, 82);
    drawProfileField("Section:", cleanSection, rightColX, profY, 82);

    profY += 7.5;
    drawProfileField("Kit Number:", cleanKit, leftColX, profY, 82);
    drawProfileField("Batch :", cleanBatch, rightColX, profY, 82);

    // Combined Scores Table
    let tableY = profY + 11;
    doc.setFillColor(30, 58, 138);
    doc.rect(margin + 2.5, tableY, printableWidth - 5, 8, 'F');

    // Headers
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text("SUBJECT / COURSE UNITS", margin + 5, tableY + 5.5);
    
    // Exam headers
    doc.text("CP-1 (25)", margin + 82, tableY + 5.5, { align: "center" });
    doc.text("MID (100)", margin + 100, tableY + 5.5, { align: "center" });
    doc.text("CP-2 (25)", margin + 118, tableY + 5.5, { align: "center" });
    doc.text("BOARD (100)", margin + 136, tableY + 5.5, { align: "center" });
    doc.text("AVERAGE", margin + 156, tableY + 5.5, { align: "center" });
    doc.text("GRADE", margin + 171, tableY + 5.5, { align: "center" });

    let rowY = tableY + 8;
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);

    subjectsData.forEach((row, idx) => {
      // Row Background alternating
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin + 2.5, rowY, printableWidth - 5, 7.5, 'F');
      }

      // Border bottom
      doc.setDrawColor(241, 245, 249);
      doc.setLineWidth(0.3);
      doc.line(margin + 2.5, rowY + 7.5, width - margin - 2.5, rowY + 7.5);

      // Subject
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text(row.subject, margin + 5, rowY + 5);

      // Marks
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(51, 65, 85);

      // CP1
      doc.text(row.examMarks[0].present ? String(row.examMarks[0].obtained) : '--', margin + 82, rowY + 5, { align: "center" });
      // Midterm
      doc.text(row.examMarks[1].present ? String(row.examMarks[1].obtained) : '--', margin + 100, rowY + 5, { align: "center" });
      // CP2
      doc.text(row.examMarks[2].present ? String(row.examMarks[2].obtained) : '--', margin + 118, rowY + 5, { align: "center" });
      // Pre-Board
      doc.text(row.examMarks[3].present ? String(row.examMarks[3].obtained) : '--', margin + 136, rowY + 5, { align: "center" });

      // Average
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text(`${row.subPct}%`, margin + 156, rowY + 5, { align: "center" });

      // Grade
      if (row.subPct >= 50) {
        doc.setTextColor(4, 120, 87); // emerald
      } else {
        doc.setTextColor(185, 28, 28); // red
      }
      doc.text(row.subGrade, margin + 171, rowY + 5, { align: "center" });

      rowY += 7.5;
    });

    // Multi-Exam Summary Box
    let summaryY = rowY + 8;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.rect(margin + 5, summaryY, width - (margin * 2) - 10, 20, 'FD');

    const boxW = (width - (margin * 2) - 10) / 4;
    examSummaries.forEach((sum, idx) => {
      const x = margin + 5 + boxW * (idx + 0.5);
      
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      const label = sum.exam === 'Midterm Examination' ? 'MIDTERM' : sum.exam === 'Pre-Board Examination' ? 'PRE-BOARD' : sum.exam;
      doc.text(label, x, summaryY + 5.5, { align: "center" });

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(30, 58, 138);
      const valStr = sum.total > 0 ? `${sum.obtained}/${sum.total}` : '--';
      doc.text(valStr, x, summaryY + 11, { align: "center" });

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      const subStr = sum.total > 0 ? `${sum.percentage}% [${sum.grade}]` : 'Awaiting';
      doc.text(subStr, x, summaryY + 16, { align: "center" });
    });

    // Final Aggregate Box
    let finalY = summaryY + 23;
    doc.setFillColor(30, 58, 138);
    doc.rect(margin + 5, finalY, width - (margin * 2) - 10, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.text(`CUMULATIVE PERFORMANCE INDEX: ${grandObtained} / ${grandMax} (${overallPct}%)   |   YEAR-ROUND OVERALL GRADE: ${overallGrade}`, width / 2, finalY + 6.5, { align: "center" });

    // Signatures
    const sigY = height - margin - 22;
    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.35);

    // Class Advisor Line
    doc.line(margin + 8, sigY, margin + 50, sigY);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text("Class Advisor", margin + 29, sigY + 4, { align: "center" });

    // Controller
    doc.line(width / 2 - 21, sigY, width / 2 + 21, sigY);
    doc.text("Controller of Examinations", width / 2, sigY + 4, { align: "center" });

    // College Commandant
    doc.line(width - margin - 50, sigY, width - margin - 8, sigY);
    doc.text("College Commandant", width - margin - 29, sigY + 4, { align: "center" });

    // Document Versioning and Print Audit Footer
    const auditY = height - margin - 8;
    const printDate = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    doc.setFont("Courier", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(148, 163, 184); // Slate-400
    doc.text(`Doc-Ver: 2026-06-A  |  Record Status: Certified Official  |  Printed: ${printDate} (UTC)`, margin + 8, auditY);

    // Save PDF
    const filename = `Cumulative_Performance_Card_${cdt.fullName.replace(/\s+/g, '_')}_Kit_${cdt.kitNumber}.pdf`;
    doc.save(filename);
  };

  const handlePrintAllExamsCard = (cdt: Cadet) => {
    const { classLevel, section } = getCadetClassAndSection(cdt, marks);
    const subs = classSubjectsMap[classLevel] || [];
    const exams: ExamType[] = ['CP1', 'Midterm Examination', 'CP2', 'Pre-Board Examination'];

    // For each subject, we want to collect marks across all 4 exams
    let grandObtained = 0;
    let grandMax = 0;

    const subjectsRows = subs.map(sub => {
      let subObtained = 0;
      let subMax = 0;
      
      const examCols = exams.map(ex => {
        const score = getCadetMarksAndRemarks(cdt.kitNumber, ex, sub);
        if (score) {
          subObtained += score.obtained;
          subMax += score.total;
          grandObtained += score.obtained;
          grandMax += score.total;
          return `<td style="padding: 10px; border: 1px solid #cbd5e1; text-align: center; font-family: monospace; font-weight: bold;">${score.obtained}</td>`;
        }
        return `<td style="padding: 10px; border: 1px solid #cbd5e1; text-align: center; color: #94a3b8; font-style: italic;">--</td>`;
      }).join('');

      const subPct = subMax > 0 ? Math.round((subObtained / subMax) * 100) : 0;
      let subGrade = "F";
      if (subPct >= 90) subGrade = "A+";
      else if (subPct >= 80) subGrade = "A";
      else if (subPct >= 70) subGrade = "B";
      else if (subPct >= 60) subGrade = "C";
      else if (subPct >= 50) subGrade = "D";

      return `
        <tr>
          <td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold; text-align: left; background-color: #f8fafc;">${sub}</td>
          ${examCols}
          <td style="padding: 10px; border: 1px solid #cbd5e1; text-align: center; font-family: monospace; font-weight: bold; background-color: #f1f5f9;">${subPct}%</td>
          <td style="padding: 10px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold; color: ${subPct >= 50 ? '#047857' : '#be123c'}; background-color: #f1f5f9;">${subGrade}</td>
        </tr>
      `;
    }).join('');

    // Let's also calculate individual exam aggregates for summary
    const examSummaries = exams.map(ex => {
      let obtSum = 0;
      let totSum = 0;
      subs.forEach(sub => {
        const score = getCadetMarksAndRemarks(cdt.kitNumber, ex, sub);
        if (score) {
          obtSum += score.obtained;
          totSum += score.total;
        }
      });
      const pct = totSum > 0 ? Math.round((obtSum / totSum) * 100) : 0;
      let gr = "F";
      if (pct >= 90) gr = "A+";
      else if (pct >= 80) gr = "A";
      else if (pct >= 70) gr = "B";
      else if (pct >= 60) gr = "C";
      else if (pct >= 50) gr = "D";

      return { exam: ex, obtained: obtSum, total: totSum, percentage: pct, grade: gr };
    });

    const overallPct = grandMax > 0 ? Math.round((grandObtained / grandMax) * 100) : 0;
    let overallGrade = "F";
    if (overallPct >= 90) overallGrade = "A+";
    else if (overallPct >= 80) overallGrade = "A";
    else if (overallPct >= 70) overallGrade = "B";
    else if (overallPct >= 60) overallGrade = "C";
    else if (overallPct >= 50) overallGrade = "D";

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Popup blocker prevented opening the printable transcript view.");
      return;
    }

    const summariesHTML = examSummaries.map(s => `
      <div class="summary-box">
        <div class="summary-title">${s.exam === 'Midterm Examination' ? 'MIDTERM' : s.exam === 'Pre-Board Examination' ? 'PRE-BOARD' : s.exam}</div>
        <div class="summary-val">${s.total > 0 ? `${s.obtained}/${s.total}` : '--'}</div>
        <div class="summary-sub">${s.total > 0 ? `${s.percentage}% [${s.grade}]` : 'Awaiting'}</div>
      </div>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Cumulative Academic Report - Kit ${cdt.kitNumber}</title>
          <style>
            body {
              font-family: 'Inter', -apple-system, sans-serif;
              color: #0f172a;
              background-color: #ffffff;
              padding: 40px;
              margin: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .border-box {
              border: 3px double #1e3a8a;
              padding: 35px;
              border-radius: 12px;
              max-width: 850px;
              margin: 0 auto;
              position: relative;
            }
            .title-college {
              font-size: 24px;
              font-weight: 900;
              color: #1e3a8a;
              text-align: center;
              letter-spacing: 1px;
              text-transform: uppercase;
              margin: 0;
            }
            .subtitle {
              font-size: 10px;
              color: #4b5563;
              text-align: center;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              margin-top: 4px;
              font-weight: bold;
            }
            .badge-container {
              text-align: center;
              margin: 12px 0 20px 0;
            }
            .badge {
              background-color: #1e1b4b;
              color: #ffffff;
              font-family: monospace;
              font-size: 10px;
              font-weight: bold;
              padding: 4px 14px;
              border-radius: 20px;
              display: inline-block;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              font-size: 12px;
              margin-bottom: 25px;
              background-color: #f8fafc;
              padding: 15px;
              border-radius: 8px;
              border: 1px solid #e2e8f0;
            }
            .info-item {
              display: flex;
              border-bottom: 1px dashed #cbd5e1;
              padding-bottom: 6px;
            }
            .info-label {
              width: 120px;
              font-weight: bold;
              color: #64748b;
              text-transform: uppercase;
              font-size: 9px;
              letter-spacing: 0.5px;
            }
            .info-val {
              font-weight: bold;
              color: #0f172a;
            }
            .report-table {
              width: 100%;
              border-collapse: collapse;
              font-size: 11.5px;
              margin-bottom: 25px;
            }
            .report-table th {
              background-color: #1e3a8a;
              color: white;
              padding: 10px 8px;
              font-weight: bold;
              text-transform: uppercase;
              font-size: 9.5px;
              letter-spacing: 0.5px;
              border: 1px solid #1e3a8a;
            }
            .report-table td {
              border: 1px solid #cbd5e1;
            }
            .summary-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 10px;
              margin-bottom: 25px;
            }
            .summary-box {
              background-color: #f8fafc;
              border: 1px solid #e2e8f0;
              padding: 10px;
              border-radius: 8px;
              text-align: center;
            }
            .summary-title {
              font-size: 9px;
              font-weight: bold;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-bottom: 4px;
            }
            .summary-val {
              font-size: 14px;
              font-weight: 900;
              color: #1e3a8a;
              font-family: monospace;
            }
            .summary-sub {
              font-size: 9.5px;
              font-weight: bold;
              color: #047857;
              margin-top: 2px;
            }
            .grand-box {
              background-color: #e0f2fe;
              border: 1.5px solid #7dd3fc;
              padding: 15px;
              border-radius: 10px;
              text-align: center;
              margin-bottom: 30px;
              display: flex;
              justify-content: space-around;
              align-items: center;
            }
            .grand-item {
              display: flex;
              flex-direction: column;
            }
            .grand-label {
              font-size: 9px;
              font-weight: bold;
              color: #0369a1;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .grand-val {
              font-size: 18px;
              font-weight: 950;
              color: #1e3a8a;
              font-family: monospace;
              margin-top: 2px;
            }
            .footer-sig {
              display: flex;
              justify-content: space-between;
              margin-top: 40px;
              font-size: 10px;
              font-family: monospace;
              text-transform: uppercase;
              letter-spacing: 1px;
              color: #64748b;
            }
            .sig-line {
              border-top: 1px dashed #94a3b8;
              width: 140px;
              text-align: center;
              padding-top: 6px;
            }
          </style>
        </head>
        <body>
          <div class="border-box">
            <h2 class="title-college">Garrison Girls Cadet College</h2>
            <!-- Removed assessment authority subtitle per user request -->
            <div class="badge-container">
              <span class="badge">★ CUMULATIVE MULTI-TERM ASSESSMENT CARD ★</span>
            </div>

            <div class="info-grid">
              <div>
                <div class="info-item">
                  <span class="info-label">Cadet Name</span>
                  <span class="info-val">${cdt.fullName}</span>
                </div>
                <div class="info-item" style="margin-top: 8px;">
                  <span class="info-label">Kit Number</span>
                  <span class="info-val" style="font-family: monospace; color: #1e3a8a;">Kit-${cdt.kitNumber}</span>
                </div>
                <div class="info-item" style="margin-top: 8px;">
                  <span class="info-label">Father's Name</span>
                  <span class="info-val">${cdt.parentInfo.fatherName}</span>
                </div>
              </div>
              <div>
                <div class="info-item">
                  <span class="info-label">Class & Sec</span>
                  <span class="info-val">Class ${classLevel} (Section ${section})</span>
                </div>
                <div class="info-item" style="margin-top: 8px;">
                  <span class="info-label">Batch Session</span>
                  <span class="info-val">${cdt.batch}</span>
                </div>
                <div class="info-item" style="margin-top: 8px;">
                  <span class="info-label">Admit Year</span>
                  <span class="info-val">${cdt.entryYear}</span>
                </div>
              </div>
            </div>

            <table class="report-table">
              <thead>
                <tr>
                  <th style="text-align: left; width: 180px;">Subject Units</th>
                  <th style="width: 100px;">CP1 (25)</th>
                  <th style="width: 100px;">Midterm (100)</th>
                  <th style="width: 100px;">CP2 (25)</th>
                  <th style="width: 100px;">Pre-Board (100)</th>
                  <th style="width: 80px;">Cum. %</th>
                  <th style="width: 60px;">Grade</th>
                </tr>
              </thead>
              <tbody>
                ${subjectsRows}
              </tbody>
            </table>

            <div class="summary-grid">
              ${summariesHTML}
            </div>

            <div class="grand-box">
              <div class="grand-item">
                <span class="grand-label">Grand Obtained</span>
                <span class="grand-val">${grandObtained} / ${grandMax}</span>
              </div>
              <div class="grand-item">
                <span class="grand-label">Overall Percentage</span>
                <span class="grand-val">${overallPct}%</span>
              </div>
              <div class="grand-item">
                <span class="grand-label">Final Scholastic Grade</span>
                <span class="grand-val" style="color: ${overallPct >= 50 ? '#047857' : '#be123c'};">${overallGrade}</span>
              </div>
            </div>

            <div class="footer-sig">
              <div class="sig-line">Class Advisor</div>
              <div class="sig-line">Exam Controller</div>
              <div class="sig-line">Commandant</div>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintIndividualCard = (cdt: Cadet) => {
    const { classLevel, section } = getCadetClassAndSection(cdt, marks);
    const subs = classSubjectsMap[classLevel] || [];
    
    // Calculate totals
    let totalObtained = 0;
    let totalMax = 0;
    const scoresRows = subs.map(sub => {
      const score = getCadetMarksAndRemarks(cdt.kitNumber, resExam, sub);
      const obt = score ? score.obtained : 0;
      const tot = score ? score.total : 100;
      const pct = Math.round((obt / tot) * 100);
      const passed = obt >= 50;
      totalObtained += obt;
      totalMax += tot;
      
      let grade = "F";
      if (pct >= 90) grade = "A+";
      else if (pct >= 80) grade = "A";
      else if (pct >= 70) grade = "B";
      else if (pct >= 60) grade = "C";
      else if (pct >= 50) grade = "D";
      
      return `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: 600; text-align: left;">${sub}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center; font-family: monospace;">${tot}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center; font-family: monospace;">50</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center; font-family: monospace; font-weight: bold; color: ${passed ? '#0f172a' : '#be123c'};">${score ? score.obtained : '--'}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center; font-family: monospace;">${score ? `${pct}%` : '--'}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center; font-weight: bold; color: ${passed ? '#047857' : '#be123c'};">${grade}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 11px; color: #64748b; font-style: italic; text-align: left;">${score ? score.remarks : 'No marks entered'}</td>
        </tr>
      `;
    }).join('');

    const overallPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
    const { rank, totalStudents } = getCadetClassRank(cdt.kitNumber, resExam);
    
    let overallGrade = "F";
    if (overallPct >= 90) overallGrade = "A+";
    else if (overallPct >= 80) overallGrade = "A";
    else if (overallPct >= 70) overallGrade = "B";
    else if (overallPct >= 60) overallGrade = "C";
    else if (overallPct >= 50) overallGrade = "D";

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Popup blocker prevented opening the printable transcript view.");
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Academic Report Card - Kit ${cdt.kitNumber}</title>
          <style>
            body {
              font-family: 'Inter', -apple-system, sans-serif;
              color: #0f172a;
              background-color: #ffffff;
              padding: 40px;
              margin: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .border-box {
              border: 3px double #1e3a8a;
              padding: 30px;
              border-radius: 12px;
              max-width: 800px;
              margin: 0 auto;
              position: relative;
            }
            .header-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            .title-college {
              font-size: 26px;
              font-weight: 900;
              color: #1e3a8a;
              text-align: center;
              letter-spacing: 1px;
              text-transform: uppercase;
              margin: 0;
            }
            .subtitle-college {
              font-size: 12px;
              text-align: center;
              color: #475569;
              font-weight: bold;
              letter-spacing: 2px;
              text-transform: uppercase;
              margin-top: 5px;
              margin-bottom: 15px;
            }
            .profile-table {
              width: 100%;
              margin-bottom: 25px;
              font-size: 13px;
              border-collapse: collapse;
            }
            .profile-table td {
              padding: 6px 10px;
            }
            .profile-label {
              font-weight: bold;
              color: #475569;
              width: 150px;
              text-transform: uppercase;
              font-size: 11px;
              letter-spacing: 0.5px;
            }
            .profile-value {
              font-weight: 600;
              color: #0f172a;
              border-bottom: 1px dashed #cbd5e1;
            }
            .scores-table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 15px;
              font-size: 12px;
            }
            .scores-table th {
              background-color: #1e3a8a;
              color: white;
              font-weight: 800;
              padding: 12px 10px;
              text-align: center;
              text-transform: uppercase;
              font-size: 11px;
              letter-spacing: 0.5px;
            }
            .summary-container {
              margin-top: 30px;
              display: grid;
              grid-template-cols: repeat(4, 1fr);
              gap: 15px;
              background-color: #f8fafc;
              border: 1px solid #e2e8f0;
              padding: 15px;
              border-radius: 8px;
            }
            .summary-box {
              text-align: center;
            }
            .summary-label {
              font-size: 10px;
              font-weight: bold;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .summary-val {
              font-size: 18px;
              font-weight: bold;
              color: #1e3a8a;
              margin-top: 5px;
            }
            .signatures {
              margin-top: 60px;
              display: flex;
              justify-content: space-between;
              font-size: 12px;
              font-weight: bold;
              color: #475569;
            }
            .sig-line {
              border-top: 1px solid #475569;
              width: 180px;
              text-align: center;
              padding-top: 5px;
              margin-top: 40px;
            }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="max-width:800px; margin: 0 auto 20px auto; text-align: right;">
            <button onclick="window.print();" style="padding:10px 20px; background-color: #1e3a8a; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">
              🖨️ Click to Print/Save PDF
            </button>
          </div>
          <div class="border-box">
            <h1 class="title-college">Garrison Girls Cadet College</h1>
            <div class="subtitle-college">Official Scholastic Achievement Transcript</div>
            
            <div style="border-bottom: 2px solid #1e3a8a; margin-bottom: 25px; text-align: center; padding-bottom: 10px;">
              <span style="background-color: #1e3a8a; color: white; padding: 4px 15px; font-size: 12px; font-weight: bold; border-radius: 20px; text-transform: uppercase; letter-spacing: 1px;">
                ${resExam} REPORT CARD
              </span>
            </div>

            <table class="profile-table">
              <tr>
                <td class="profile-label">Cadet Name</td>
                <td class="profile-value" style="width: 35%;">${cdt.fullName}</td>
                <td class="profile-label">Kit Number</td>
                <td class="profile-value">Kit-${cdt.kitNumber}</td>
              </tr>
              <tr>
                <td class="profile-label">Class Level</td>
                <td class="profile-value">Class ${classLevel}</td>
                <td class="profile-label">Section / Wing</td>
                <td class="profile-value">Section ${section}</td>
              </tr>
              <tr>
                <td class="profile-label">Batch Session</td>
                <td class="profile-value">${cdt.batch}</td>
                <td class="profile-label">Admission Cohort</td>
                <td class="profile-value">${cdt.entryYear} (${cdt.entry || 'N/A'})</td>
              </tr>
              <tr>
                <td class="profile-label">Father's Name</td>
                <td class="profile-value" colspan="3">${cdt.parentInfo.fatherName}</td>
              </tr>
            </table>

            <table class="scores-table">
              <thead>
                <tr>
                  <th style="text-align: left; width: 40%;">Subject / Course Units</th>
                  <th>Max Marks</th>
                  <th>Min Pass</th>
                  <th>Obtained</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                  <th style="text-align: left; width: 25%;">Instructor Evaluation</th>
                </tr>
              </thead>
              <tbody>
                ${scoresRows}
              </tbody>
            </table>

            <div class="summary-container">
              <div class="summary-box">
                <div class="summary-label">GRAND TOTAL</div>
                <div class="summary-val">${totalObtained} / ${totalMax}</div>
              </div>
              <div class="summary-box">
                <div class="summary-label">AGGREGATE RATIO</div>
                <div class="summary-val">${overallPct}%</div>
              </div>
              <div class="summary-box">
                <div class="summary-label">CUMULATIVE GRADE</div>
                <div class="summary-val" style="color: ${overallPct >= 50 ? '#047857' : '#be123c'};">${overallGrade}</div>
              </div>
              <div class="summary-box">
                <div class="summary-label">CLASS STANDING</div>
                <div class="summary-val">Rank #${rank} / ${totalStudents}</div>
              </div>
            </div>

            <div class="signatures">
              <div class="sig-line">Class Advisor</div>
              <div class="sig-line">Controller of Examinations</div>
              <div class="sig-line">College Commandant</div>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Exporter Actions Center
  const [showPdfModal, setShowPdfModal] = useState<boolean>(false);

  const getActiveReportData = () => {
    let title = "";
    let headers: string[] = [];
    let rows: any[][] = [];

    if (reportSubTab === 'results') {
      title = `GCC Academic Results Ledger - ${resExam}`;
      if (resScope === 'class') {
        title += ` - Class ${resClass}-${resSection}`;
        const classSubs = classSubjectsMap[resClass] || ['English Literature', 'Physics', 'Chemistry', 'Mathematics'];
        
        headers = ["Kit Number", "Full Name", "Section", ...classSubs.map(s => `${s} (100)`), "Total Marks", "Aggregate %", "Status"];
        
        const filtered = cadets.filter(c => {
          const { classLevel, section } = getCadetClassAndSection(c, marks);
          return classLevel === resClass && (resSection === 'All' ? true : section === resSection);
        });

        filtered.forEach(cdt => {
          const { section } = getCadetClassAndSection(cdt, marks);
          
          const scores = classSubs.map(subName => {
            return getCadetMarksAndRemarks(cdt.kitNumber, resExam, subName);
          });
          
          const arrayScores = scores.filter(v => v !== null) as {obtained: number, total: number}[];
          const sumObtained = arrayScores.reduce((acc, current) => acc + current.obtained, 0);
          const sumTotal = arrayScores.reduce((acc, current) => acc + current.total, 0);
          const aggregatePct = sumTotal > 0 ? Math.round((sumObtained / sumTotal) * 100) : 0;
          const status = aggregatePct >= 50 ? "Passed" : "Failed";

          const cadetRow = [
            `CC-${cdt.entryYear}-${cdt.kitNumber}`, 
            cdt.fullName, 
            section,
            ...scores.map(s => s ? s.obtained : '--'),
            sumTotal > 0 ? `${sumObtained}/${sumTotal}` : '--', 
            aggregatePct ? `${aggregatePct}%` : '--',
            status
          ];

          rows.push(cadetRow);
        });
      } else if (resScope === 'subject') {
        title += ` - Standing Rank Sheet (${resSubject})`;
        headers = ["Rank", "Kit Number", "Full Name", "Class Section", "Obtained Marks", "Total Marks", "Percentage", "Remarks", "Grade"];
        
        const targets = cadets.filter(c => {
          const { classLevel } = getCadetClassAndSection(c, marks);
          return classLevel === resClass;
        }).map(cdt => {
          const scoreObj = getCadetMarksAndRemarks(cdt.kitNumber, resExam, resSubject);
          const { section } = getCadetClassAndSection(cdt, marks);
          return { cdt, scoreObj, section };
        })
        .filter(item => item.scoreObj !== null)
        .sort((a,b) => (b.scoreObj?.obtained || 0) - (a.scoreObj?.obtained || 0));

        targets.forEach((item, idx) => {
          const scorePct = Math.round((item.scoreObj!.obtained / item.scoreObj!.total) * 100);
          const passed = item.scoreObj!.obtained >= 50;
          const grade = scorePct >= 90 ? "Excellent A+" : passed ? "Pass" : "Remedial Coaching F";

          rows.push([
            idx + 1,
            `CC-${item.cdt.entryYear}-${item.cdt.kitNumber}`,
            item.cdt.fullName,
            `${resClass}-${item.section}`,
            item.scoreObj!.obtained,
            item.scoreObj!.total,
            `${scorePct}%`,
            item.scoreObj!.remarks,
            grade
          ]);
        });
      } else if (resScope === 'all-exams') {
        const cdt = cadets.find(c => c.kitNumber === resKit) || cadets[0];
        title += ` - Cumulative Multi-Term Assessment Card - ${cdt ? cdt.fullName : ''}`;
        headers = ["Subject Name", "CP1 Marks", "Midterm Marks", "CP2 Marks", "Pre-Board Marks", "Cumulative %", "Grade"];
        if (cdt) {
          const { classLevel } = getCadetClassAndSection(cdt, marks);
          const classSubs = classSubjectsMap[classLevel] || [];
          const examTypes: ExamType[] = ['CP1', 'Midterm Examination', 'CP2', 'Pre-Board Examination'];
          
          classSubs.forEach(sub => {
            let subObtained = 0;
            let subMax = 0;
            const scores = examTypes.map(ex => {
              const score = getCadetMarksAndRemarks(cdt.kitNumber, ex, sub);
              if (score) {
                subObtained += score.obtained;
                subMax += score.total;
              }
              return score;
            });
            
            const pct = subMax > 0 ? Math.round((subObtained / subMax) * 100) : 0;
            let grade = "F";
            if (pct >= 90) grade = "A+";
            else if (pct >= 80) grade = "A";
            else if (pct >= 70) grade = "B";
            else if (pct >= 60) grade = "C";
            else if (pct >= 50) grade = "D";
            
            rows.push([
              sub,
              scores[0] ? String(scores[0].obtained) : '--',
              scores[1] ? String(scores[1].obtained) : '--',
              scores[2] ? String(scores[2].obtained) : '--',
              scores[3] ? String(scores[3].obtained) : '--',
              `${pct}%`,
              grade
            ]);
          });
        }
      } else if (resScope === 'individual') {
        const cdt = cadets.find(c => c.kitNumber === resKit) || cadets[0];
        title += ` - Individual Result Card - ${cdt ? cdt.fullName : ''}`;
        headers = ["Subject Name", "Total Marks", "Obtained Marks", "Percentage", "Remarks", "Grade"];
        if (cdt) {
          const { classLevel } = getCadetClassAndSection(cdt, marks);
          const classSubs = classSubjectsMap[classLevel] || [];
          classSubs.forEach(sub => {
            const score = getCadetMarksAndRemarks(cdt.kitNumber, resExam, sub);
            if (score) {
              const pct = Math.round((score.obtained / score.total) * 100);
              let grade = "F";
              if (pct >= 90) grade = "A+";
              else if (pct >= 80) grade = "A";
              else if (pct >= 70) grade = "B";
              else if (pct >= 60) grade = "C";
              else if (pct >= 50) grade = "D";
              rows.push([
                sub,
                score.total,
                score.obtained,
                `${pct}%`,
                score.remarks,
                grade
              ]);
            }
          });
        }
      } else {
        title += ` - Batch Cohort Merit List (${resBatch})`;
        headers = ["Kit Number", "Full Name", "Class Level", "Squadron Batch", "Subject", "Obtained Marks", "Status", "Parent Contact"];
        
        const list = cadets.filter(c => resBatch === 'All' || c.batch.includes(resBatch));
        list.forEach(cdt => {
          const scoreObj = getCadetMarksAndRemarks(cdt.kitNumber, resExam, resSubject);
          const { classLevel, section } = getCadetClassAndSection(cdt, marks);
          const status = scoreObj ? (scoreObj.obtained >= 50 ? "Pass" : "Fail") : "Unassigned";

          rows.push([
            `CC-${cdt.entryYear}-${cdt.kitNumber}`,
            cdt.fullName,
            `${classLevel}-${section}`,
            cdt.batch,
            resSubject,
            scoreObj ? `${scoreObj.obtained}/${scoreObj.total}` : '--',
            status,
            cdt.parentInfo.emergencyContact
          ]);
        });
      }
    } else if (reportSubTab === 'lists') {
      title = `GCC Cadet Enrollment List`;
      if (listScope === 'class') {
        title += ` - Class ${listClass}-${listSection}`;
        headers = ["Kit Number", "Full Name", "B-Form ID/CNIC", "Emergency Contact", "Blood Group", "Tribe Caste", "District", "Division", "Province"];
        
        const filtered = cadets.filter(c => {
          const { classLevel, section } = getCadetClassAndSection(c, marks);
          return classLevel === listClass && (listSection === 'All' ? true : section === listSection) && (listBatch === 'All' || c.batch.includes(listBatch));
        });

        filtered.forEach(m => {
          rows.push([
            `CC-${m.entryYear}-${m.kitNumber}`,
            m.fullName,
            m.cnicBForm,
            m.parentInfo.emergencyContact,
            m.bloodGroup,
            m.parentInfo.caste || 'N/A',
            m.district,
            m.division,
            m.province || 'N/A'
          ]);
        });
      } else if (listScope === 'subject') {
        title += ` - Course Enrollment Roll (${listSubject})`;
        headers = ["Kit Number", "Full Name", "Subject Enrolled", "Instructor", "Attendance Ratio", "Homeworks Completed", "Standing Clearance"];
        
        const filtered = cadets.filter(c => getCadetClassAndSection(c, marks).classLevel === listClass);
        filtered.forEach(m => {
          const numVal = parseInt(m.kitNumber) || 0;
          const attPct = 85 + (numVal % 15);
          const homeworks = 4 + (numVal % 2);
          rows.push([
            `CC-${m.entryYear}-${m.kitNumber}`,
            m.fullName,
            listSubject,
            subjectTeachers[listSubject] || 'Instructor Staff',
            `${attPct}%`,
            `${homeworks} of 5`,
            attPct > 90 ? "ACADEMIC CLEAR A+" : "CLEARANCE GRANTED"
          ]);
        });
      } else {
        title += ` - Batch Config Profile (${listBatch})`;
        headers = ["Kit Number", "Full Name", "Squadron Batch", "Admission Cohort", "Active Class", "Parent Guardian", "Contact Telephone"];
        
        const filtered = cadets.filter(c => {
          const matchesBatch = listBatch === 'All' || c.batch.includes(listBatch);
          const matchesClass = listClass === '11' || getCadetClassAndSection(c, marks).classLevel === listClass;
          return matchesBatch && matchesClass;
        });

        filtered.forEach(m => {
          const { classLevel, section } = getCadetClassAndSection(m, marks);
          rows.push([
            `CC-${m.entryYear}-${m.kitNumber}`,
            m.fullName,
            m.batch,
            m.entryYear,
            `${classLevel}-${section}`,
            m.parentInfo.fatherName || 'Guardian',
            m.parentInfo.contactInfo
          ]);
        });
      }
    } else if (reportSubTab === 'attendance') {
      title = `GCC Seating Muster Attendance - ${attExam} Term - Room ${attRoom}`;
      headers = ["Seat/Desk ID", "Kit Number", "Full Name", "Squadron Batch", "CNIC Identifier", "Status Check", "Signature Verification"];
      
      const filtered = cadets.filter(c => {
        const { classLevel, section } = getCadetClassAndSection(c, marks);
        return classLevel === attClass && section === attSection;
      });

      filtered.forEach((m, idx) => {
        const deskNum = `${attSection}${idx + 101}`;
        rows.push([
          deskNum,
          `CC-${m.entryYear}-${m.kitNumber}`,
          m.fullName,
          m.batch.split(' - ')[0],
          m.cnicBForm,
          "Present [  ]",
          "_______________________"
        ]);
      });
    } else if (reportSubTab === 'idcards') {
      title = `GCC Student Identity Card Registries`;
      headers = ["Kit Number", "Full Name", "Squadron Batch Name", "Admission Session Cohort", "Active Class Section", "Fathers/Guardian Name", "Immediate Contact"];
      
      const filtered = cadets.filter(c => {
        const { classLevel, section } = getCadetClassAndSection(c, marks);
        const classMatch = idCardScope === 'class' ? classLevel === idCardClass : true;
        const secMatch = (idCardScope !== 'class' || idCardSection === 'All') ? true : section === idCardSection;
        const batchMatch = idCardScope === 'batch' ? (idCardBatch === 'All' || c.batch.includes(idCardBatch)) : true;
        const entryMatch = idCardScope === 'entry' ? (idCardEntryYear === 'All' || c.entryYear === idCardEntryYear) : true;
        return classMatch && secMatch && batchMatch && entryMatch;
      });

      filtered.forEach(m => {
        const { classLevel, section } = getCadetClassAndSection(m, marks);
        rows.push([
          `CC-${m.entryYear}-${m.kitNumber}`,
          m.fullName,
          m.batch,
          m.entryYear,
          `${classLevel}-${section}`,
          m.parentInfo.fatherName || 'N/A',
          m.parentInfo.contactInfo
        ]);
      });
    } else if (reportSubTab === 'workload') {
      title = `GCC Faculty Period Workload Report - ${workloadDept} Department`;
      headers = ["Faculty ID", "Lecturer Name", "Designation", "Subject Specialty", "Assigned Duties", "Core Classes", "Periods/Week", "Load status"];
      const deptFilteredTeachers = teachers.filter(t => {
        const subjectsString = t.assignedSubjects?.join(', ') || '';
        if (workloadDept === 'All') return true;
        if (workloadDept === 'Sciences') return ['Physics', 'Chemistry', 'Biology'].some(s => subjectsString.includes(s));
        if (workloadDept === 'Mathematics') return subjectsString.includes('Mathe');
        if (workloadDept === 'Humanities') return ['English', 'Islamiyat', 'Pak'].some(s => subjectsString.includes(s));
        if (workloadDept === 'Computer Sciences') return subjectsString.includes('Computer');
        return true;
      });
      deptFilteredTeachers.forEach((t, idx) => {
        const codeVal = parseInt(t.id.split('-')[1]) || idx;
        const periodsVal = 14 + (codeVal % 9);
        const numClasses = 3 + (codeVal % 2);
        const pctLoad = Number(((periodsVal / 24) * 100).toFixed(0));
        
        // Find all administrative duties for the teacher
        const adminDuties = (duties || []).filter(d => d.teacherId === t.id || d.teacherName === t.fullName);
        const adminDutiesStr = adminDuties.map(d => `${d.dutyType}: ${d.assignmentDetails} (${d.status})`).join('; ');

        // Find all substitute coverages
        const subCoverages = (substitutes || []).filter(s => s.substituteTeacherId === t.id || s.substituteTeacherName === t.fullName);
        const subCoveragesStr = subCoverages.map(s => `Substitute Class ${s.classLevel}-${s.section} Period ${s.period} ${s.subject ? `(${s.subject})` : ''} [${s.status}]`).join('; ');

        const allDutiesArr = [];
        if (adminDutiesStr) allDutiesArr.push(adminDutiesStr);
        if (subCoveragesStr) allDutiesArr.push(subCoveragesStr);
        const dutiesStr = allDutiesArr.length > 0 ? allDutiesArr.join(' | ') : 'None assigned';

        rows.push([
          t.id,
          t.fullName,
          t.designation || 'Lecturer',
          t.assignedSubjects?.join(', ') || '',
          dutiesStr,
          `${numClasses} core classes`,
          `${periodsVal} periods`,
          `${pctLoad}% (${pctLoad > 85 ? 'Overloaded' : 'Balanced'})`
        ]);
      });
    } else if (reportSubTab === 'facultyleaves') {
      title = `GCC Faculty Attendance Leaves and Absences - Scope ${facultyleavesScope}`;
      headers = ["Filing Ref", "Lecturer ID", "Lecturer Name", "Specialty", "Leave Type", "Duration Period", "Status Check", "Authority"];
      const matchingLeaves = facultyLeaves.filter(lv => {
        if (facultyleavesScope === 'all') return true;
        if (facultyleavesScope === 'individual') {
          return lv.teacherId === facultyleavesTeacherId;
        }
        if (facultyleavesScope === 'department') {
          const correspondingTeacher = teachers.find(t => t.id === lv.teacherId);
          if (!correspondingTeacher) return false;
          if (facultyleavesDept === 'All') return true;
          const subjectsString = correspondingTeacher.assignedSubjects?.join(', ') || '';
          return subjectsString.includes(facultyleavesDept);
        }
        return true;
      });
      matchingLeaves.forEach(lv => {
        const tInfo = teachers.find(t => t.id === lv.teacherId);
        rows.push([
          lv.id,
          lv.teacherId,
          tInfo?.fullName || 'Unknown Officer',
          tInfo?.assignedSubjects?.join(', ') || 'N/A',
          lv.leaveType,
          `${lv.startDate} to ${lv.endDate}`,
          lv.status,
          lv.authorizedBy || 'Pending'
        ]);
      });
    } else if (reportSubTab === 'meritlist') {
      title = `GCC Honor Academic Merit List - View ${meritScope}`;
      headers = ["Rank", "Kit Code", "Cadet Nominee Name", "Squadron Batch", "Active Class Section", "Calculated Marks", "Percentage"];
      
      const computedCadets = cadets.map(c => {
        const runMarksState = marks.filter(m => m.kitNumber === c.kitNumber);
        let totalObt = 0;
        let totalMax = 0;
        if (runMarksState.length > 0) {
          runMarksState.forEach(run => {
            Object.values(run.subjects).forEach((sub: any) => {
              totalObt += sub.obtainedMarks;
              totalMax += sub.totalMarks;
            });
          });
        } else {
          const keyNum = parseInt(c.kitNumber) || 101;
          totalObt = 380 + (keyNum % 95);
          totalMax = 500;
        }
        const pct = totalMax > 0 ? (totalObt / totalMax) * 100 : 75.0;
        return {
          cadet: c,
          totalObt,
          totalMax,
          percentage: Number(pct.toFixed(2))
        };
      });

      const filteredComputed = computedCadets.filter(item => {
        if (meritScope === 'class') {
          const { classLevel } = getCadetClassAndSection(item.cadet, marks);
          return classLevel === meritClass;
        }
        if (meritScope === 'batch') {
          if (meritBatch === 'All') return true;
          return item.cadet.batch.includes(meritBatch);
        }
        return true;
      });

      const sortedMerit = filteredComputed
        .sort((a,b) => b.percentage - a.percentage)
        .slice(0, meritLimit);

      sortedMerit.forEach((item, idx) => {
        const { classLevel, section } = getCadetClassAndSection(item.cadet, marks);
        rows.push([
          idx + 1,
          `CC-${item.cadet.entryYear}-${item.cadet.kitNumber}`,
          item.cadet.fullName,
          item.cadet.batch,
          `${classLevel}-${section}`,
          `${item.totalObt}/${item.totalMax}`,
          `${item.percentage}%`
        ]);
      });
    } else if (reportSubTab === 'certificates') {
      const cdt = cadets.find(c => c.kitNumber === certKit) || cadets[0];
      if (cdt) {
        const { classLevel, section } = getCadetClassAndSection(cdt, marks);
        if (certType === 'character') {
          title = `GCC Character & Conduct Certificate - ${cdt.fullName}`;
          headers = ["Certificate Metric", "Description"];
          rows = [
            ["Cadet Full Name", cdt.fullName],
            ["Kit Number Reference", cdt.kitNumber],
            ["Current Academic Class", `Class ${classLevel} (Section ${section})`],
            ["Conduct & Character", charConduct],
            ["Sports & Extra-Curriculars", charSports],
            ["Moral Standing & Leadership", charMoral]
          ];
        } else if (certType === 'provisional') {
          title = `GCC Provisional Board Certificate - ${cdt.fullName}`;
          headers = ["Certificate Metric", "Description"];
          rows = [
            ["Cadet Full Name", cdt.fullName],
            ["Kit Number Reference", cdt.kitNumber],
            ["Current Academic Class", `Class ${classLevel} (Section ${section})`],
            ["Board Examination Name", provExam],
            ["Assigned Roll Number", provRollNo],
            ["Assessment Passing Year", provYear],
            ["Overall Grade Secured", provGrade]
          ];
        } else {
          title = `GCC College Leaving Certificate - ${cdt.fullName}`;
          headers = ["Certificate Metric", "Description"];
          rows = [
            ["Cadet Full Name", cdt.fullName],
            ["Kit Number Reference", cdt.kitNumber],
            ["Current Academic Class", `Class ${classLevel} (Section ${section})`],
            ["Reason for leaving College", leaveReason],
            ["Official Departure Date", leaveDate],
            ["Recommended Class Admission", leaveClass],
            ["College Dues Clearance status", leaveDuesClear ? "All Dues Cleared" : "Outstanding Dues Pending"]
          ];
        }
      } else {
        title = "GCC Certificates Registry";
        headers = ["Certificate Metric", "Description"];
        rows = [["Error", "No cadets registered to generate certificates."]];
      }
    } else if (reportSubTab === 'completerecord') {
      // completerecord
      if (completeRecordScope === 'individual') {
        const selectedCadet = cadets.find(c => c.kitNumber === selectedRecordKit) || cadets[0];
        title = `GCC_Cadet_Complete_Dossier_Report_Kit_${selectedCadet?.kitNumber || ''}`;
        headers = ["Metric Name", "Details"];
        if (selectedCadet) {
          const { classLevel, section } = getCadetClassAndSection(selectedCadet, marks);
          rows = [
            ["Full Name", selectedCadet.fullName],
            ["Kit Number", selectedCadet.kitNumber],
            ["Class Level", `Class ${classLevel}-${section}`],
            ["Batch Reference", selectedCadet.batch],
            ["B-Form Number / CNIC", selectedCadet.cnicBForm],
            ["Date of Birth", selectedCadet.dateOfBirth],
            ["Blood Group", selectedCadet.bloodGroup],
            ["Home District / Division / Province", `${selectedCadet.district} / ${selectedCadet.division} / ${selectedCadet.province || ''}`],
            ["Fathers Full Name", selectedCadet.parentInfo.fatherName],
            ["Emergency Contact WhatsApp", selectedCadet.parentInfo.emergencyContact],
            ["Est. Monthly Household Income", `PKR ${selectedCadet.financials.monthlyIncome || 'N/A'}`]
          ];
        }
      } else {
        const selectedCadets = getSelectedRecordCadets();
        title = `GCC_Cadets_Complete_Dossiers_Bulk`;
        headers = ["Kit Number", "Full Name", "Class Level", "Batch Reference", "B-Form / CNIC", "Date of Birth", "Blood Group", "District", "Division", "Father's Name", "Emergency Contact", "Monthly Income"];
        selectedCadets.forEach(cdt => {
          const { classLevel, section } = getCadetClassAndSection(cdt, marks);
          rows.push([
            cdt.kitNumber,
            cdt.fullName,
            `Class ${classLevel}-${section}`,
            cdt.batch,
            cdt.cnicBForm,
            cdt.dateOfBirth,
            cdt.bloodGroup,
            cdt.district,
            cdt.division,
            cdt.parentInfo.fatherName,
            cdt.parentInfo.emergencyContact,
            `PKR ${cdt.financials.monthlyIncome || 'N/A'}`
          ]);
        });
      }
    } else if (reportSubTab === 'housemasterduties') {
      title = "GCC House Master Duties Allocation Report";
      headers = ["Duty ID", "Instructor Name", "Assigned House", "Allocation Date", "Status"];
      const houseDuties = (duties || []).filter(d => d.dutyType === 'House Master');
      houseDuties.forEach(d => {
        rows.push([
          d.id,
          d.teacherName,
          d.assignmentDetails,
          d.assignedDate,
          d.status
        ]);
      });
    } else if (reportSubTab === 'substituteclasses') {
      title = "GCC Faculty Substitution & Coverage Report";
      headers = ["Absent Teacher", "Substitute Assigned", "Subject Covered", "Class Level", "Section Stream", "Period / Hour", "Date", "Reason for Absence", "Status"];
      const subs = substitutes || [];
      subs.forEach(s => {
        rows.push([
          s.absentTeacherName,
          s.substituteTeacherName,
          s.subject || '--',
          `Class ${s.classLevel}`,
          s.section,
          `Period ${s.period}`,
          s.date,
          s.reason,
          s.status
        ]);
      });
    } else if (reportSubTab === 'promotions') {
      title = "GCC Cadet Promotion Eligibility Report";
      headers = ["Kit Number", "Full Name", "Class-Section", "CP-1", "Midterm", "CP-2", "Pre-Board", "Appeared All", "Obtained / Total Marks", "Overall Percentage", "Eligibility Status"];
      
      const filteredCadets = cadets.filter(c => {
        if (c.status && c.status !== 'Active') return false;
        
        const { classLevel, section } = getCadetClassAndSection(c, marks);
        const matchesClass = promoReportClass === 'all' || classLevel === promoReportClass;
        const matchesSection = promoReportSection === 'All' ? true : section === promoReportSection;
        
        return matchesClass && matchesSection;
      });

      filteredCadets.forEach(c => {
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

        if (promoReportEligibility === 'eligible' && !isEligible) return;
        if (promoReportEligibility === 'ineligible' && isEligible) return;

        rows.push([
          `CC-${c.entryYear}-${c.kitNumber}`,
          c.fullName,
          `Class ${classLevel}-${section}`,
          hasCP1 ? "Yes" : "No",
          hasMidterm ? "Yes" : "No",
          hasCP2 ? "Yes" : "No",
          hasPreBoard ? "Yes" : "No",
          appearedAllFour ? "Yes" : "No",
          `${totalObtained}/${totalMax}`,
          `${overallPercentage}%`,
          isEligible ? "ELIGIBLE (PASS)" : "INELIGIBLE (FAIL)"
        ]);
      });
    }

    return { title, headers, rows };
  };

  const oklabToRgb = (L: number, a: number, b: number): [number, number, number] => {
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

    const l = Math.pow(Math.max(0, l_), 3);
    const m = Math.pow(Math.max(0, m_), 3);
    const s = Math.pow(Math.max(0, s_), 3);

    const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    const b_val = -0.0041960863 * l - 0.7034186145 * m + 1.7076147010 * s;

    const f = (x: number) => (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);

    const r_ = Math.round(Math.max(0, Math.min(1, f(r))) * 255);
    const g_ = Math.round(Math.max(0, Math.min(1, f(g))) * 255);
    const b_ = Math.round(Math.max(0, Math.min(1, f(b_val))) * 255);

    return [r_, g_, b_];
  };

  const oklchToRgb = (l: number, c: number, h: number): [number, number, number] => {
    const hRad = (h * Math.PI) / 180;
    const a = c * Math.cos(hRad);
    const b = c * Math.sin(hRad);
    return oklabToRgb(l, a, b);
  };

  const convertOklchColor = (match: string, LStr: string, CStr: string, HStr: string, alphaStr?: string): string => {
    const L = parseFloat(LStr);
    const C = parseFloat(CStr);
    const H = parseFloat(HStr);
    const [r, g, b] = oklchToRgb(L, C, H);
    
    if (alphaStr) {
      let alpha = alphaStr.trim();
      if (alpha.endsWith('%')) {
        alpha = (parseFloat(alpha) / 100).toString();
      }
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    return `rgb(${r}, ${g}, ${b})`;
  };

  const convertOklabColor = (match: string, LStr: string, aStr: string, bStr: string, alphaStr?: string): string => {
    const L = parseFloat(LStr);
    const a = parseFloat(aStr);
    const b = parseFloat(bStr);
    const [r, g, b_val] = oklabToRgb(L, a, b);
    
    if (alphaStr) {
      let alpha = alphaStr.trim();
      if (alpha.endsWith('%')) {
        alpha = (parseFloat(alpha) / 100).toString();
      }
      return `rgba(${r}, ${g}, ${b_val}, ${alpha})`;
    }
    return `rgb(${r}, ${g}, ${b_val})`;
  };

  const replaceOklchAndOklab = (str: string): string => {
    if (typeof str !== 'string') return str;
    let result = str;

    const oklchRegex = /oklch\(\s*([0-9.%]+)\s+([0-9.%]+)\s+([0-9.%]+)(?:\s*[\/,]\s*([0-9.%]+))?\s*\)/gi;
    const oklchCommaRegex = /oklch\(\s*([0-9.%]+)\s*,\s*([0-9.%]+)\s*,\s*([0-9.%]+)(?:\s*,\s*([0-9.%]+))?\s*\)/gi;

    const oklabRegex = /oklab\(\s*([0-9.%]+)\s+([0-9.%\-+]+)\s+([0-9.%\-+]+)(?:\s*[\/,]\s*([0-9.%]+))?\s*\)/gi;
    const oklabCommaRegex = /oklab\(\s*([0-9.%]+)\s*,\s*([0-9.%\-+]+)\s*,\s*([0-9.%\-+]+)(?:\s*,\s*([0-9.%]+))?\s*\)/gi;

    result = result.replace(oklchRegex, (m, l, c, h, a) => {
      const lVal = l.endsWith('%') ? parseFloat(l) / 100 : parseFloat(l);
      const cVal = c.endsWith('%') ? parseFloat(c) / 100 : parseFloat(c);
      const hVal = parseFloat(h);
      return convertOklchColor(m, lVal.toString(), cVal.toString(), hVal.toString(), a);
    });

    result = result.replace(oklchCommaRegex, (m, l, c, h, a) => {
      const lVal = l.endsWith('%') ? parseFloat(l) / 100 : parseFloat(l);
      const cVal = c.endsWith('%') ? parseFloat(c) / 100 : parseFloat(c);
      const hVal = parseFloat(h);
      return convertOklchColor(m, lVal.toString(), cVal.toString(), hVal.toString(), a);
    });

    result = result.replace(oklabRegex, (m, l, oa, ob, a) => {
      const lVal = l.endsWith('%') ? parseFloat(l) / 100 : parseFloat(l);
      const oaVal = oa.endsWith('%') ? parseFloat(oa) / 100 : parseFloat(oa);
      const obVal = ob.endsWith('%') ? parseFloat(ob) / 100 : parseFloat(ob);
      return convertOklabColor(m, lVal.toString(), oaVal.toString(), obVal.toString(), a);
    });

    result = result.replace(oklabCommaRegex, (m, l, oa, ob, a) => {
      const lVal = l.endsWith('%') ? parseFloat(l) / 100 : parseFloat(l);
      const oaVal = oa.endsWith('%') ? parseFloat(oa) / 100 : parseFloat(oa);
      const obVal = ob.endsWith('%') ? parseFloat(ob) / 100 : parseFloat(ob);
      return convertOklabColor(m, lVal.toString(), oaVal.toString(), obVal.toString(), a);
    });

    return result;
  };

  const downloadIdCard = async (kitNumber: string, fullName: string, format: 'png' | 'jpeg' | 'pdf') => {
    const cardElement = document.getElementById(`id-card-${kitNumber}`);
    if (!cardElement) {
      alert(`Could not find the card element for Kit-${kitNumber}`);
      return;
    }

    // Capture and cleanly override window.getComputedStyle and CSSStyleSheet prototype during html2canvas render to intercept and convert oklch/oklab formulas
    const originalGetComputedStyle = window.getComputedStyle;
    const originalGetPropertyValue = CSSStyleDeclaration.prototype.getPropertyValue;
    const originalCssRulesDescriptor = Object.getOwnPropertyDescriptor(CSSStyleSheet.prototype, 'cssRules');
    const originalRulesDescriptor = Object.getOwnPropertyDescriptor(CSSStyleSheet.prototype, 'rules');

    const createFilteredRulesProxy = (rules: CSSRuleList) => {
      const cache = new Map<number, any>();
      return new Proxy(rules, {
        get(target, prop) {
          if (prop === 'length') {
            return target.length;
          }
          if (typeof prop === 'string' && !isNaN(Number(prop))) {
            const idx = Number(prop);
            if (cache.has(idx)) return cache.get(idx);
            const rule = target[idx];
            if (!rule) return rule;

            const ruleProxy = new Proxy(rule, {
              get(ruleTarget, ruleProp) {
                if (ruleProp === 'cssText') {
                  const txt = ruleTarget.cssText;
                  if (txt && (txt.includes('oklch(') || txt.includes('oklab('))) {
                    return replaceOklchAndOklab(txt);
                  }
                  return txt;
                }
                const val = Reflect.get(ruleTarget, ruleProp);
                if (typeof val === 'function') {
                  return val.bind(ruleTarget);
                }
                return val;
              }
            });
            cache.set(idx, ruleProxy);
            return ruleProxy;
          }
          if (prop === 'item') {
            return (index: number) => {
              const rule = target.item(index);
              if (!rule) return null;
              return new Proxy(rule, {
                get(ruleTarget, ruleProp) {
                  if (ruleProp === 'cssText') {
                    const txt = ruleTarget.cssText;
                    if (txt && (txt.includes('oklch(') || txt.includes('oklab('))) {
                      return replaceOklchAndOklab(txt);
                    }
                    return txt;
                  }
                  const val = Reflect.get(ruleTarget, ruleProp);
                  if (typeof val === 'function') {
                    return val.bind(ruleTarget);
                  }
                  return val;
                }
              });
            };
          }
          const val = Reflect.get(target, prop);
          if (typeof val === 'function') {
            return val.bind(target);
          }
          return val;
        }
      });
    };

    // Apply the proxies / modifications cleanly
    window.getComputedStyle = function(el, pseudoEl) {
      const style = originalGetComputedStyle.call(this, el, pseudoEl);
      if (!style) return style;
      return new Proxy(style, {
        get(target, prop) {
          const val = Reflect.get(target, prop);
          if (typeof val === 'string') {
            if (val.includes('oklch(') || val.includes('oklab(')) {
              return replaceOklchAndOklab(val);
            }
          }
          return val;
        }
      });
    };

    CSSStyleDeclaration.prototype.getPropertyValue = function(this: CSSStyleDeclaration, property: string): string {
      const val = originalGetPropertyValue.call(this, property);
      if (typeof val === 'string' && (val.includes('oklch(') || val.includes('oklab('))) {
        return replaceOklchAndOklab(val);
      }
      return val;
    };

    Object.defineProperty(CSSStyleSheet.prototype, 'cssRules', {
      get(this: CSSStyleSheet) {
        const rules = originalCssRulesDescriptor?.get ? originalCssRulesDescriptor.get.call(this) : this.cssRules;
        if (!rules) return rules;
        return createFilteredRulesProxy(rules);
      },
      configurable: true,
      enumerable: true
    });

    if (originalRulesDescriptor) {
      Object.defineProperty(CSSStyleSheet.prototype, 'rules', {
        get(this: CSSStyleSheet) {
          const rules = originalRulesDescriptor.get ? originalRulesDescriptor.get.call(this) : this.cssRules;
          if (!rules) return rules;
          return createFilteredRulesProxy(rules);
        },
        configurable: true,
        enumerable: true
      });
    }

    try {
      // Find download buttons inside the card and hide them temporarily so they don't show up in the downloaded file!
      const actionOverlays = cardElement.querySelectorAll('.card-download-btn-overlay');
      actionOverlays.forEach((node) => {
        (node as HTMLElement).style.opacity = '0';
        (node as HTMLElement).style.pointerEvents = 'none';
      });

      // Temporarily remove rounded corner border overlap rendering bugs if any, ensuring clean canvas capture
      const originalStyle = cardElement.style.transform;
      cardElement.style.transform = 'none';

      const canvas = await html2canvas(cardElement, {
        scale: 4, // 4x resolution for extremely crisp, high-definition print-ready rendering
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        scrollX: 0,
        scrollY: -window.scrollY, // Correct offsets from scrolling
        logging: false
      });

      // Restore elements
      cardElement.style.transform = originalStyle;
      actionOverlays.forEach((node) => {
        (node as HTMLElement).style.opacity = '1';
        (node as HTMLElement).style.pointerEvents = 'auto';
      });

      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      const safeFileName = `ID_Card_${fullName.trim().replace(/[^a-zA-Z0-9]/g, '_')}_Kit_${kitNumber}`;

      if (format === 'pdf') {
        const pdfWidth = 54;
        const pdfHeight = (imgHeight * pdfWidth) / imgWidth;

        const doc = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: [pdfWidth, pdfHeight]
        });

        const imgData = canvas.toDataURL('image/jpeg', 1.0);
        doc.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        doc.save(`${safeFileName}.pdf`);
      } else {
        const dataUrl = canvas.toDataURL(`image/${format}`, 1.0);
        const link = document.createElement('a');
        link.download = `${safeFileName}.${format}`;
        link.href = dataUrl;
        link.click();
      }
    } catch (err) {
      console.error('Error rendering ID card:', err);
      alert('Error rendering ID Card: Please verify if there are any CORS blocking or browser restrictions.');
    } finally {
      // Completely restore all patched functions and descriptors so there is zero impact on the rest of the application
      window.getComputedStyle = originalGetComputedStyle;
      CSSStyleDeclaration.prototype.getPropertyValue = originalGetPropertyValue;

      if (originalCssRulesDescriptor) {
        Object.defineProperty(CSSStyleSheet.prototype, 'cssRules', originalCssRulesDescriptor);
      } else {
        delete (CSSStyleSheet.prototype as any).cssRules;
      }

      if (originalRulesDescriptor) {
        Object.defineProperty(CSSStyleSheet.prototype, 'rules', originalRulesDescriptor);
      } else {
        delete (CSSStyleSheet.prototype as any).rules;
      }
    }
  };

  const handleDownloadPDF = () => {
    setShowPdfModal(true);
  };

  const triggerPdfPrint = () => {
    setShowPdfModal(false);
    
    if (reportSubTab === 'completerecord') {
      downloadCompleteRecordPDF();
      return;
    }

    if (reportSubTab === 'fallInReports') {
      downloadFallInReportPDF();
      return;
    }
    
    try {
      const { title, headers, rows } = getActiveReportData();

      // Create high-fidelity PDF document utilizing jsPDF
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;
      const printableWidth = pageWidth - (margin * 2);

      let currentY = 18;

      const drawHeader = (pageNum: number) => {
        // Dark Indigo primary header box
        doc.setFillColor(30, 27, 75);
        doc.rect(margin, currentY, printableWidth, 16, 'F');

        // Main college identifier text
        doc.setTextColor(255, 255, 255);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(14);
        doc.text("GIRLS CADET COLLEGE", margin + 6, currentY + 10.5);

        // Sub-badge system
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8);
        doc.text("OFFICIAL REGISTRY SYSTEM", margin + printableWidth - 62, currentY + 10.5);

        currentY += 23;

        // Document specific title
        doc.setTextColor(17, 24, 39);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(11);
        doc.text(title.toUpperCase(), margin, currentY);

        // Date and registry tracking
        doc.setTextColor(107, 114, 128);
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8.5);
        const dateStr = `Generated on: ${new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}  |  Academic Intake Records  |  Page ${pageNum}`;
        doc.text(dateStr, margin, currentY + 5.5);

        // Accent divider line
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(margin, currentY + 10, margin + printableWidth, currentY + 10);

        currentY += 15;
      };

      let colWidths = headers.map(() => printableWidth / headers.length);
      if (reportSubTab === 'promotions') {
        // Explicitly optimized column widths totaling 269mm to prevent overlap
        colWidths = [22, 32, 20, 12, 15, 12, 16, 18, 35, 35, 52];
      }

      const drawTableHeaderRow = () => {
        const headerHeight = 11; // 11mm height for beautiful multi-line headers
        doc.setFillColor(243, 244, 246);
        doc.rect(margin, currentY, printableWidth, headerHeight, 'F');
        doc.setDrawColor(209, 213, 219);
        doc.setLineWidth(0.2);
        doc.line(margin, currentY, margin + printableWidth, currentY);
        doc.line(margin, currentY + headerHeight, margin + printableWidth, currentY + headerHeight);

        doc.setTextColor(55, 65, 81);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7.5); // Slightly smaller for perfect wrapping

        let currentX = margin;
        headers.forEach((headerStr, idx) => {
          const maxW = colWidths[idx] - 3;
          const lines = doc.splitTextToSize(headerStr, maxW);
          const totalTextHeight = lines.length * 3.2;
          let startY = currentY + (headerHeight - totalTextHeight) / 2 + 2.2;
          
          lines.forEach((line: string) => {
            doc.text(line, currentX + 1.5, startY);
            startY += 3.2;
          });
          currentX += colWidths[idx];
        });

        currentY += headerHeight;
      };

      let pageNum = 1;
      drawHeader(pageNum);
      drawTableHeaderRow();

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7.5);

      rows.forEach((row, rowIndex) => {
        if (currentY > pageHeight - 25) {
          doc.addPage();
          pageNum++;
          currentY = 18;
          drawHeader(pageNum);
          drawTableHeaderRow();
          doc.setFont('Helvetica', 'normal');
          doc.setFontSize(7.5);
        }

        const isAlternate = rowIndex % 2 === 1;
        if (isAlternate) {
          doc.setFillColor(249, 250, 251);
          doc.rect(margin, currentY, printableWidth, 7, 'F');
        }

        doc.setDrawColor(243, 244, 246);
        doc.setLineWidth(0.15);
        doc.line(margin, currentY + 7, margin + printableWidth, currentY + 7);

        doc.setTextColor(75, 85, 99);
        let currentX = margin;
        row.forEach((cellValue, colIdx) => {
          const str = String(cellValue ?? '--');
          const maxW = colWidths[colIdx] - 3;
          const lines = doc.splitTextToSize(str, maxW);
          let firstLine = lines[0] || '';
          if (lines.length > 1) {
            firstLine = firstLine.substring(0, Math.max(3, firstLine.length - 2)) + '..';
          }
          doc.text(firstLine, currentX + 1.5, currentY + 4.8);
          currentX += colWidths[colIdx];
        });

        currentY += 7;
      });

      if (currentY > pageHeight - 35) {
        doc.addPage();
        currentY = 25;
      }

      currentY += 10;
      doc.setDrawColor(156, 163, 175);
      doc.setLineWidth(0.3);

      const sigLineY = currentY + 12;
      doc.line(margin, sigLineY, margin + 70, sigLineY);
      doc.setTextColor(75, 85, 99);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text("Prepared By: Registrar Cell", margin, sigLineY + 4.5);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.text("Academic Registries Cell, GCC", margin, sigLineY + 8);

      doc.line(margin + printableWidth - 70, sigLineY, margin + printableWidth, sigLineY);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text("Official Audit: Principal Office", margin + printableWidth - 70, sigLineY + 4.5);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.text("Academics Warden Principal Controller", margin + printableWidth - 70, sigLineY + 8);

      const fileName = `${title.replace(/[\s-/\\()]+/g, "_")}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("Vector PDF generation error:", err);
    }
  };

  const handleExportExcel = () => {
    if (reportSubTab === 'fallInReports') {
      alert("Excel export is not supported for Fall-In Call Roll Report. Please use PDF or Word Doc download.");
      return;
    }
    const { title, headers, rows } = getActiveReportData();

    let tableHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">`;
    tableHtml += `<head><meta charset="utf-8" /><style>`;
    tableHtml += `table { border-collapse: collapse; font-family: 'Segoe UI', Arial, sans-serif; margin-top: 15px; }`;
    tableHtml += `th { background-color: #1e1b4b; color: #ffffff; padding: 10px; border: 1.5px solid #d1d5db; font-size: 13px; font-weight: bold; text-align: left; }`;
    tableHtml += `td { padding: 8px; border: 1px solid #e1e7ec; font-size: 11px; color: #333333; }`;
    tableHtml += `.title { font-size: 18px; font-weight: bold; color: #1e1b4b; text-align: center; margin-top: 15px; }`;
    tableHtml += `.subtitle { font-size: 11px; color: #6b7280; text-align: center; margin-bottom: 20px; }`;
    tableHtml += `</style></head><body>`;

    // Build raw styled table
    tableHtml += `<div class="title">${title}</div>`;
    tableHtml += `<div class="subtitle">Generated dynamically on: ${new Date().toLocaleDateString()} - Girls' Cadet College Quetta (GCCQ) Automated Portal</div>`;
    tableHtml += `<table><thead><tr>`;
    headers.forEach(h => {
      tableHtml += `<th>${h}</th>`;
    });
    tableHtml += `</tr></thead><tbody>`;

    rows.forEach(r => {
      tableHtml += `<tr>`;
      r.forEach(val => {
        tableHtml += `<td>${val}</td>`;
      });
      tableHtml += `</tr>`;
    });

    tableHtml += `</tbody></table></body></html>`;

    const blob = new Blob([tableHtml], { type: "application/vnd.ms-excel;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/[\s-/\\()]+/g, "_")}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleExportWord = () => {
    if (reportSubTab === 'completerecord') {
      downloadCompleteRecordWord();
      return;
    }

    if (reportSubTab === 'fallInReports') {
      downloadFallInReportWord();
      return;
    }
    const { title, headers, rows } = getActiveReportData();

    let docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">`;
    docHtml += `<head><meta charset="utf-8" /><style>`;
    docHtml += `body { font-family: 'Georgia', 'Times New Roman', serif; padding: 40px; }`;
    docHtml += `.crest-banner { text-align: center; border-bottom: 2px solid #1e1b4b; padding-bottom: 12px; margin-bottom: 25px; }`;
    docHtml += `.crest-title { font-size: 21px; font-weight: bold; color: #1e1b4b; letter-spacing: 1px; }`;
    docHtml += `.crest-sub { font-size: 10px; font-weight: bold; color: #4f46e5; text-transform: uppercase; margin-top: 4px; }`;
    docHtml += `.title { font-size: 16px; font-weight: bold; text-align: center; text-transform: uppercase; color: #111111; margin: 15px 0; }`;
    docHtml += `table { width: 100%; border-collapse: collapse; margin-top: 15px; }`;
    docHtml += `th { background-color: #f3f4f6; color: #111111; font-weight: bold; border: 1px solid #9ca3af; padding: 8px; font-size: 11px; text-transform: uppercase; }`;
    docHtml += `td { border: 1px solid #d1d5db; padding: 7px; font-size: 10.5px; }`;
    docHtml += `.sign-section { margin-top: 50px; width: 100%; }`;
    docHtml += `.sign-line { border-top: 1px solid #000; width: 220px; text-align: center; font-size: 11px; padding-top: 5px; }`;
    docHtml += `</style></head><body>`;

    docHtml += `<div class="crest-banner">`;
    docHtml += `<div class="crest-title">GIRLS' CADET COLLEGE QUETTA (GCCQ)</div>`;
    docHtml += `<div class="crest-sub">Official Academic & Regimental Registry Department</div>`;
    docHtml += `<div style="font-size: 11px; text-align: center; color: #7f8c8d; margin-top: 2px;">Secured Management Cloud Intranet Gateway</div>`;
    docHtml += `</div>`;

    docHtml += `<div class="title">${title}</div>`;
    docHtml += `<div style="font-size: 11px; text-align: center; color: #555; margin-bottom: 20px;">Issued on Date: ${new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</div>`;
    
    docHtml += `<table><thead><tr>`;
    headers.forEach(h => {
      docHtml += `<th>${h}</th>`;
    });
    docHtml += `</tr></thead><tbody>`;

    rows.forEach(r => {
      docHtml += `<tr>`;
      r.forEach(val => {
        docHtml += `<td>${val}</td>`;
      });
      docHtml += `</tr>`;
    });

    docHtml += `</tbody></table>`;

    docHtml += `<table class="sign-section">`;
    docHtml += `<tr>`;
    docHtml += `<td style="border: none; width: 50%; padding-top: 60px;">`;
    docHtml += `<div class="sign-line">Prepared By Registrar Department<br/><span style="font-size:9px;color:#777;">Registrar Cell, Girls' Cadet College Quetta</span></div>`;
    docHtml += `</td>`;
    docHtml += `<td style="border: none; width: 50%; padding-top: 60px; text-align: right; display: flex; justify-content: flex-end;">`;
    docHtml += `<div class="sign-line" style="margin-left:auto;">Approved & Sanctioned Clerk<br/><span style="font-size:9px;color:#777;">Principal Controller, Academics Wardens &bull; GCCQ</span></div>`;
    docHtml += `</td>`;
    docHtml += `</tr>`;
    docHtml += `</table>`;

    docHtml += `</body></html>`;

    const blob = new Blob([docHtml], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/[\s-/\\()]+/g, "_")}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadFallInReportPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 15;
      const printableWidth = pageWidth - (margin * 2);

      let currentY = 15;

      const drawHeader = (pageNum: number, titleText: string) => {
        // Deep Indigo primary header box
        doc.setFillColor(30, 27, 75);
        doc.rect(margin, currentY, printableWidth, 18, 'F');

        // Main college identifier text
        doc.setTextColor(255, 255, 255);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(13);
        doc.text("GARRISON GIRLS CADET COLLEGE", margin + 6, currentY + 11);

        // Sub-badge system
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.text("FALL-IN CALL ROLL REGISTRY", margin + printableWidth - 52, currentY + 11);

        currentY += 24;

        // Document specific title
        doc.setTextColor(17, 24, 39);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(11);
        doc.text(titleText, margin, currentY);

        // Date and registry tracking
        doc.setTextColor(107, 114, 128);
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8.5);
        const dateStr = `Generated on: ${new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}  |  Tarbela Cantt  |  Page ${pageNum}`;
        doc.text(dateStr, margin, currentY + 5.5);

        // Accent divider line
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(margin, currentY + 9, margin + printableWidth, currentY + 9);

        currentY += 14;
      };

      const houseMasterName = houseMasters[selectedReportHouse] || 'House Master';

      if (selectedInterval === 'daily') {
        let pageNum = 1;
        drawHeader(pageNum, `OFFICIAL CADET DAILY STATE - ${selectedReportHouse.toUpperCase()}`);

        const data = reportStatesData;
        const periods = [
          { key: 'breakfast', label: 'Breakfast Roll Call', color: [245, 158, 11] },
          { key: 'sports', label: 'Sports Roll Call', color: [16, 185, 129] },
          { key: 'lightsOff', label: 'Lights Off Roll Call', color: [99, 102, 241] },
          { key: 'ptDrill', label: 'PT & Drill Roll Call', color: [244, 63, 94] }
        ] as const;

        periods.forEach((p) => {
          const item = data[p.key];

          if (currentY > pageHeight - 55) {
            doc.addPage();
            pageNum++;
            currentY = 15;
            drawHeader(pageNum, `OFFICIAL CADET DAILY STATE - ${selectedReportHouse.toUpperCase()}`);
          }

          // Section header background banner
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, currentY, printableWidth, 9, 'F');
          doc.setDrawColor(226, 232, 240);
          doc.setLineWidth(0.3);
          doc.rect(margin, currentY, printableWidth, 9, 'S');

          // Period Indicator Color Block (Left border accent)
          doc.setFillColor(p.color[0], p.color[1], p.color[2]);
          doc.rect(margin, currentY, 3, 9, 'F');

          // Period Label
          doc.setTextColor(30, 41, 59);
          doc.setFont('Helvetica', 'bold');
          doc.setFontSize(9.5);
          doc.text(`${p.label.toUpperCase()}`, margin + 5, currentY + 6.2);

          // House / Date metadata right-aligned
          doc.setFont('Helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(100, 116, 139);
          const metaStr = `House: ${selectedReportHouse}   |   Date: ${selectedReportDate}`;
          doc.text(metaStr, margin + printableWidth - doc.getTextWidth(metaStr) - 4, currentY + 5.8);

          currentY += 12;

          // Statistics Summary Table/Blocks
          const colWidth = printableWidth / 4;
          doc.setFillColor(241, 245, 249);
          doc.rect(margin, currentY, printableWidth, 12, 'F');
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.2);
          doc.rect(margin, currentY, printableWidth, 12, 'S');

          // Column lines
          for (let i = 1; i < 4; i++) {
            doc.line(margin + (colWidth * i), currentY, margin + (colWidth * i), currentY + 12);
          }

          const stats = [
            { label: 'Total Strength', value: item.total, color: [30, 41, 59] },
            { label: 'Present', value: item.present, color: [16, 185, 129] },
            { label: 'Sick / Rest', value: item.sick, color: [225, 29, 72] },
            { label: 'Approved Leave', value: item.leave, color: [37, 99, 235] }
          ];

          stats.forEach((stat, i) => {
            doc.setFontSize(7.5);
            doc.setTextColor(100, 116, 139);
            doc.setFont('Helvetica', 'normal');
            doc.text(stat.label, margin + (colWidth * i) + colWidth/2, currentY + 4, { align: 'center' });

            doc.setFontSize(10.5);
            doc.setFont('Helvetica', 'bold');
            doc.setTextColor(stat.color[0], stat.color[1], stat.color[2]);
            doc.text(String(stat.value), margin + (colWidth * i) + colWidth/2, currentY + 9.5, { align: 'center' });
          });

          currentY += 15;

          // Detailed rosters
          const leaveText = item.leaveCadets ? item.leaveCadets : 'No cadets reported on leave for this session.';
          const sickText = item.sickCadets ? item.sickCadets : 'No sick bay or medical rest cadets reported.';

          const boxWidth = (printableWidth - 6) / 2;
          
          // Leaves Box (Left)
          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(226, 232, 240);
          doc.rect(margin, currentY, boxWidth, 20, 'F');
          doc.rect(margin, currentY, boxWidth, 20, 'S');
          
          doc.setFillColor(219, 234, 254);
          doc.rect(margin, currentY, boxWidth, 5, 'F');
          doc.setDrawColor(191, 219, 254);
          doc.line(margin, currentY + 5, margin + boxWidth, currentY + 5);

          doc.setFont('Helvetica', 'bold');
          doc.setFontSize(7.5);
          doc.setTextColor(29, 78, 216);
          doc.text("APPROVED LEAVES ROSTER", margin + 3, currentY + 3.8);

          doc.setFont('Helvetica', 'normal');
          doc.setFontSize(7);
          doc.setTextColor(71, 85, 105);
          const splitLeaves = doc.splitTextToSize(leaveText, boxWidth - 6);
          doc.text(splitLeaves, margin + 3, currentY + 9, { baseline: 'top' });

          // Sicks Box (Right)
          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(226, 232, 240);
          doc.rect(margin + boxWidth + 6, currentY, boxWidth, 20, 'F');
          doc.rect(margin + boxWidth + 6, currentY, boxWidth, 20, 'S');

          doc.setFillColor(254, 226, 226);
          doc.rect(margin + boxWidth + 6, currentY, boxWidth, 5, 'F');
          doc.setDrawColor(254, 202, 202);
          doc.line(margin + boxWidth + 6 + boxWidth, currentY + 5, margin + boxWidth + 6 + boxWidth, currentY + 5);

          doc.setFont('Helvetica', 'bold');
          doc.setFontSize(7.5);
          doc.setTextColor(185, 28, 28);
          doc.text("MEDICAL REST / SICK BAY", margin + boxWidth + 9, currentY + 3.8);

          doc.setFont('Helvetica', 'normal');
          doc.setFontSize(7);
          doc.setTextColor(71, 85, 105);
          const splitSicks = doc.splitTextToSize(sickText, boxWidth - 6);
          doc.text(splitSicks, margin + boxWidth + 9, currentY + 9, { baseline: 'top' });

          currentY += 27;
        });

        if (currentY > pageHeight - 35) {
          doc.addPage();
          currentY = 25;
        } else {
          currentY += 5;
        }

        doc.setDrawColor(156, 163, 175);
        doc.setLineWidth(0.3);

        const sigLineY = currentY + 14;
        doc.line(margin, sigLineY, margin + 65, sigLineY);
        doc.setTextColor(75, 85, 99);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(`House Master: ${houseMasterName}`, margin, sigLineY + 4.5);
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.text("House Master Office, GCC", margin, sigLineY + 8);

        doc.line(margin + printableWidth - 65, sigLineY, margin + printableWidth, sigLineY);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.text("Adjutant / Vice Principal", margin + printableWidth - 65, sigLineY + 4.5);
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.text("Commandant Staff Registry, GCC", margin + printableWidth - 65, sigLineY + 8);

      } else if (selectedInterval === 'weekly') {
        drawHeader(1, `WEEKLY CONSOLIDATED STATE LEDGER - ${selectedReportHouse.toUpperCase()}`);
        
        const weekDays = getWeeklyData(selectedReportHouse, selectedReportDate);
        
        // Table headers
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, currentY, printableWidth, 8, 'F');
        doc.setDrawColor(148, 163, 184);
        doc.setLineWidth(0.3);
        doc.rect(margin, currentY, printableWidth, 8, 'S');

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        doc.text("Day / Date", margin + 3, currentY + 5.5);
        doc.text("Strength", margin + 45, currentY + 5.5);
        doc.text("Breakfast (P/S/L)", margin + 65, currentY + 5.5);
        doc.text("Sports (P/S/L)", margin + 100, currentY + 5.5);
        doc.text("Lights Off (P/S/L)", margin + 135, currentY + 5.5);
        doc.text("PT & Drill (P/S/L)", margin + 170, currentY + 5.5);

        currentY += 8;

        weekDays.forEach(day => {
          doc.setFont('Helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(51, 65, 85);
          
          doc.rect(margin, currentY, printableWidth, 10, 'S');
          doc.text(`${day.dayName} (${day.date.slice(5)})`, margin + 3, currentY + 6.5);
          
          const brk = day.data.breakfast;
          const spr = day.data.sports;
          const lig = day.data.lightsOff;
          const ptd = day.data.ptDrill;

          doc.text(String(brk.total), margin + 45, currentY + 6.5);
          doc.text(`${brk.present}/${brk.sick}/${brk.leave}`, margin + 65, currentY + 6.5);
          doc.text(`${spr.present}/${spr.sick}/${spr.leave}`, margin + 100, currentY + 6.5);
          doc.text(`${lig.present}/${lig.sick}/${lig.leave}`, margin + 135, currentY + 6.5);
          doc.text(`${ptd.present}/${ptd.sick}/${ptd.leave}`, margin + 170, currentY + 6.5);

          currentY += 10;
        });

        // Aggregate weekly cadet names
        const weeklyLeaves = new Set<string>();
        const weeklySicks = new Set<string>();
        weekDays.forEach(day => {
          (['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).forEach(k => {
            const item = day.data[k];
            if (item) {
              if (item.leaveCadets) {
                item.leaveCadets.split(',').forEach(name => {
                  const trimmed = name.trim();
                  if (trimmed) weeklyLeaves.add(trimmed);
                });
              }
              if (item.sickCadets) {
                item.sickCadets.split(',').forEach(name => {
                  const trimmed = name.trim();
                  if (trimmed) weeklySicks.add(trimmed);
                });
              }
            }
          });
        });

        const leaveStr = Array.from(weeklyLeaves).join(', ') || 'No leave records.';
        const sickStr = Array.from(weeklySicks).join(', ') || 'No sick bay records.';

        currentY += 6;
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);
        doc.text("WEEKLY LEAVE & SICK BAY ROSTERS SUMMARY", margin, currentY);
        currentY += 4;

        const boxWidth = (printableWidth - 6) / 2;

        // Leaves Box (Left)
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, currentY, boxWidth, 24, 'F');
        doc.rect(margin, currentY, boxWidth, 24, 'S');

        doc.setFillColor(219, 234, 254);
        doc.rect(margin, currentY, boxWidth, 6, 'F');
        doc.setDrawColor(191, 219, 254);
        doc.line(margin, currentY + 6, margin + boxWidth, currentY + 6);

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(29, 78, 216);
        doc.text("APPROVED LEAVES ROSTER (WEEKLY)", margin + 3, currentY + 4.2);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        const splitLeaves = doc.splitTextToSize(leaveStr, boxWidth - 6);
        doc.text(splitLeaves, margin + 3, currentY + 9, { baseline: 'top' });

        // Sicks Box (Right)
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin + boxWidth + 6, currentY, boxWidth, 24, 'F');
        doc.rect(margin + boxWidth + 6, currentY, boxWidth, 24, 'S');

        doc.setFillColor(254, 226, 226);
        doc.rect(margin + boxWidth + 6, currentY, boxWidth, 6, 'F');
        doc.setDrawColor(254, 202, 202);
        doc.line(margin + boxWidth + 6, currentY + 6, margin + boxWidth + 6 + boxWidth, currentY + 6);

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(185, 28, 28);
        doc.text("MEDICAL REST / SICK BAY (WEEKLY)", margin + boxWidth + 9, currentY + 4.2);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        const splitSicks = doc.splitTextToSize(sickStr, boxWidth - 6);
        doc.text(splitSicks, margin + boxWidth + 9, currentY + 9, { baseline: 'top' });

        currentY += 34;

        // Signature Block
        const sigLineY = currentY + 14;
        doc.line(margin, sigLineY, margin + 65, sigLineY);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(`House Master: ${houseMasterName}`, margin, sigLineY + 4.5);
        doc.text("Weekly Consolidated Roster Verified", margin, sigLineY + 8);

        doc.line(margin + printableWidth - 65, sigLineY, margin + printableWidth, sigLineY);
        doc.text("Adjutant / Vice Principal", margin + printableWidth - 65, sigLineY + 4.5);

      } else if (selectedInterval === 'monthly') {
        drawHeader(1, `MONTHLY ATTENDANCE ROLLUP - ${selectedReportHouse.toUpperCase()}`);
        
        const monthDays = getMonthlyData(selectedReportHouse, selectedReportDate);
        const refDate = new Date(selectedReportDate);
        const monthLabel = refDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(30, 41, 59);
        doc.text(`Consolidated Ledger for ${monthLabel}`, margin, currentY);
        currentY += 6;

        // Display basic statistics rollup
        const strength = getHouseStrength(selectedReportHouse);
        let totalP = 0, totalS = 0, totalL = 0, totalRecords = 0;
        monthDays.forEach(d => {
          const brk = d.data.breakfast;
          totalP += brk.present;
          totalS += brk.sick;
          totalL += brk.leave;
          totalRecords += brk.total;
        });

        const overallAttRate = totalRecords > 0 ? ((totalP / totalRecords) * 100).toFixed(1) : "95.5";

        doc.setFillColor(248, 250, 252);
        doc.rect(margin, currentY, printableWidth, 18, 'F');
        doc.setDrawColor(203, 213, 225);
        doc.rect(margin, currentY, printableWidth, 18, 'S');

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text("MONTHLY HIGHLIGHTS", margin + 5, currentY + 5);

        doc.setFontSize(11);
        doc.setTextColor(30, 41, 59);
        doc.text(`Average Monthly Attendance Rate: ${overallAttRate}%`, margin + 5, currentY + 12);
        doc.setFontSize(8.5);
        doc.text(`Total Sick Bay Registrations: ${totalS} | Approved Leaves: ${totalL}`, margin + 110, currentY + 12);

        currentY += 24;

        // Monthly calendar matrix
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.text("Daily Attendance Matrix (Breakfast Roll Call Sample)", margin, currentY);
        currentY += 5;

        // Render mini-grid
        let xOffset = margin;
        let yOffset = currentY;
        const squareSize = (printableWidth - 30) / 10;

        monthDays.forEach((day, index) => {
          if (index > 0 && index % 10 === 0) {
            xOffset = margin;
            yOffset += 12;
          }

          const rate = day.data.breakfast.present / day.data.breakfast.total;
          if (rate >= 0.98) doc.setFillColor(16, 185, 129); // emerald
          else if (rate >= 0.94) doc.setFillColor(245, 158, 11); // amber
          else doc.setFillColor(239, 68, 68); // red

          doc.rect(xOffset, yOffset, squareSize - 1, 9, 'F');
          doc.setTextColor(255, 255, 255);
          doc.setFont('Helvetica', 'bold');
          doc.setFontSize(7.5);
          doc.text(`D${day.dayNumber}`, xOffset + 1.5, yOffset + 6);
          
          xOffset += squareSize + 3;
        });

        currentY = yOffset + 14;

        // Aggregate monthly cadet frequencies
        const monthlyLeaves: Record<string, number> = {};
        const monthlySicks: Record<string, number> = {};
        monthDays.forEach(day => {
          const dayLeaves = new Set<string>();
          const daySicks = new Set<string>();
          (['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).forEach(k => {
            const item = day.data[k];
            if (item) {
              if (item.leaveCadets) {
                item.leaveCadets.split(',').forEach(name => {
                  const trimmed = name.trim();
                  if (trimmed) dayLeaves.add(trimmed);
                });
              }
              if (item.sickCadets) {
                item.sickCadets.split(',').forEach(name => {
                  const trimmed = name.trim();
                  if (trimmed) daySicks.add(trimmed);
                });
              }
            }
          });
          dayLeaves.forEach(name => {
            monthlyLeaves[name] = (monthlyLeaves[name] || 0) + 1;
          });
          daySicks.forEach(name => {
            monthlySicks[name] = (monthlySicks[name] || 0) + 1;
          });
        });

        const leaveFreqs = Object.entries(monthlyLeaves)
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => `${name} (${count}d)`)
          .join(', ') || 'No leave records.';

        const sickFreqs = Object.entries(monthlySicks)
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => `${name} (${count}d)`)
          .join(', ') || 'No sick bay records.';

        currentY += 4;
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);
        doc.text("MONTHLY LEAVE & SICK BAY REGISTRATIONS SUMMARY", margin, currentY);
        currentY += 4;

        const boxWidth = (printableWidth - 6) / 2;

        // Leaves Box (Left)
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, currentY, boxWidth, 24, 'F');
        doc.rect(margin, currentY, boxWidth, 24, 'S');

        doc.setFillColor(219, 234, 254);
        doc.rect(margin, currentY, boxWidth, 6, 'F');
        doc.setDrawColor(191, 219, 254);
        doc.line(margin, currentY + 6, margin + boxWidth, currentY + 6);

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(29, 78, 216);
        doc.text("MONTHLY LEAVE FREQUENCIES", margin + 3, currentY + 4.2);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        const splitMonthlyLeaves = doc.splitTextToSize(leaveFreqs, boxWidth - 6);
        doc.text(splitMonthlyLeaves, margin + 3, currentY + 9, { baseline: 'top' });

        // Sicks Box (Right)
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin + boxWidth + 6, currentY, boxWidth, 24, 'F');
        doc.rect(margin + boxWidth + 6, currentY, boxWidth, 24, 'S');

        doc.setFillColor(254, 226, 226);
        doc.rect(margin + boxWidth + 6, currentY, boxWidth, 6, 'F');
        doc.setDrawColor(254, 202, 202);
        doc.line(margin + boxWidth + 6, currentY + 6, margin + boxWidth + 6 + boxWidth, currentY + 6);

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(185, 28, 28);
        doc.text("MONTHLY SICK BAY FREQUENCIES", margin + boxWidth + 9, currentY + 4.2);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        const splitMonthlySicks = doc.splitTextToSize(sickFreqs, boxWidth - 6);
        doc.text(splitMonthlySicks, margin + boxWidth + 9, currentY + 9, { baseline: 'top' });

        currentY += 34;

        // Signature Block
        const sigLineY = currentY + 14;
        doc.line(margin, sigLineY, margin + 65, sigLineY);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(`House Master: ${houseMasterName}`, margin, sigLineY + 4.5);
        doc.text("Monthly Registrar Sealed", margin, sigLineY + 8);

        doc.line(margin + printableWidth - 65, sigLineY, margin + printableWidth, sigLineY);
        doc.text("Adjutant / Vice Principal", margin + printableWidth - 65, sigLineY + 4.5);

      } else if (selectedInterval === 'yearly') {
        drawHeader(1, `ANNUAL CADET STATES REPORT - ${selectedReportHouse.toUpperCase()}`);
        
        const yearlyData = getYearlyData(selectedReportHouse, selectedReportDate);

        // Render beautiful yearly months table
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, currentY, printableWidth, 8, 'F');
        doc.setDrawColor(148, 163, 184);
        doc.rect(margin, currentY, printableWidth, 8, 'S');

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        doc.text("Month", margin + 3, currentY + 5.5);
        doc.text("Target Cadet Strength", margin + 40, currentY + 5.5);
        doc.text("Average Present", margin + 85, currentY + 5.5);
        doc.text("Average Sick Rest", margin + 120, currentY + 5.5);
        doc.text("Attendance Percentage", margin + 155, currentY + 5.5);

        currentY += 8;

        yearlyData.forEach(item => {
          doc.setFont('Helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(51, 65, 85);
          
          doc.rect(margin, currentY, printableWidth, 8.5, 'S');
          doc.setFont('Helvetica', 'bold');
          doc.text(item.monthName, margin + 3, currentY + 5.8);
          doc.setFont('Helvetica', 'normal');
          doc.text(String(item.strength), margin + 40, currentY + 5.8);
          doc.text(String(item.present), margin + 85, currentY + 5.8);
          doc.text(String(item.sick), margin + 120, currentY + 5.8);
          
          doc.setFont('Helvetica', 'bold');
          if (item.attendanceRate >= 96) doc.setTextColor(16, 185, 129);
          else doc.setTextColor(245, 158, 11);
          doc.text(`${item.attendanceRate}%`, margin + 155, currentY + 5.8);

          currentY += 8.5;
        });

        currentY += 6;

        // Aggregate yearly cadet frequencies from allDailyStates
        const yearlyLeaves: Record<string, number> = {};
        const yearlySicks: Record<string, number> = {};
        Object.keys(allDailyStates).forEach(key => {
          if (key.startsWith(selectedReportHouse)) {
            const dayData = allDailyStates[key];
            const dayLeaves = new Set<string>();
            const daySicks = new Set<string>();
            (['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).forEach(k => {
              const item = dayData[k];
              if (item) {
                if (item.leaveCadets) {
                  item.leaveCadets.split(',').forEach(name => {
                    const trimmed = name.trim();
                    if (trimmed) dayLeaves.add(trimmed);
                  });
                }
                if (item.sickCadets) {
                  item.sickCadets.split(',').forEach(name => {
                    const trimmed = name.trim();
                    if (trimmed) daySicks.add(trimmed);
                  });
                }
              }
            });
            dayLeaves.forEach(name => {
              yearlyLeaves[name] = (yearlyLeaves[name] || 0) + 1;
            });
            daySicks.forEach(name => {
              yearlySicks[name] = (yearlySicks[name] || 0) + 1;
            });
          }
        });

        const leaveYearlyStr = Object.entries(yearlyLeaves)
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => `${name} (${count}d)`)
          .join(', ') || 'No leave records for this year.';

        const sickYearlyStr = Object.entries(yearlySicks)
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => `${name} (${count}d)`)
          .join(', ') || 'No sick bay records for this year.';

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);
        doc.text("ANNUAL CONSOLIDATED LEAVE & SICK BAY ROSTERS", margin, currentY);
        currentY += 4;

        const boxWidth = (printableWidth - 6) / 2;

        // Leaves Box (Left)
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, currentY, boxWidth, 24, 'F');
        doc.rect(margin, currentY, boxWidth, 24, 'S');

        doc.setFillColor(219, 234, 254);
        doc.rect(margin, currentY, boxWidth, 6, 'F');
        doc.setDrawColor(191, 219, 254);
        doc.line(margin, currentY + 6, margin + boxWidth, currentY + 6);

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(29, 78, 216);
        doc.text("ANNUAL LEAVE FREQUENCIES", margin + 3, currentY + 4.2);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        const splitYearlyLeaves = doc.splitTextToSize(leaveYearlyStr, boxWidth - 6);
        doc.text(splitYearlyLeaves, margin + 3, currentY + 9, { baseline: 'top' });

        // Sicks Box (Right)
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin + boxWidth + 6, currentY, boxWidth, 24, 'F');
        doc.rect(margin + boxWidth + 6, currentY, boxWidth, 24, 'S');

        doc.setFillColor(254, 226, 226);
        doc.rect(margin + boxWidth + 6, currentY, boxWidth, 6, 'F');
        doc.setDrawColor(254, 202, 202);
        doc.line(margin + boxWidth + 6, currentY + 6, margin + boxWidth + 6 + boxWidth, currentY + 6);

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(185, 28, 28);
        doc.text("ANNUAL SICK BAY FREQUENCIES", margin + boxWidth + 9, currentY + 4.2);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        const splitYearlySicks = doc.splitTextToSize(sickYearlyStr, boxWidth - 6);
        doc.text(splitYearlySicks, margin + boxWidth + 9, currentY + 9, { baseline: 'top' });

        currentY += 34;

        // Signature Block
        const sigLineY = currentY + 14;
        doc.line(margin, sigLineY, margin + 65, sigLineY);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);
        doc.text(`House Master: ${houseMasterName}`, margin, sigLineY + 4.5);
        doc.text("Annual Summary Certified Ledger", margin, sigLineY + 8);

        doc.line(margin + printableWidth - 65, sigLineY, margin + printableWidth, sigLineY);
        doc.text("Commandant Office Seal", margin + printableWidth - 65, sigLineY + 4.5);
      }

      const fileName = `GCC_${selectedReportHouse.replace(/\s+/g, '')}_FallIn_${selectedInterval.toUpperCase()}_Report_${new Date().toISOString().slice(0,10)}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("Fall-In PDF generation error:", err);
    }
  };

  const downloadFallInReportWord = () => {
    const houseMasterName = houseMasters[selectedReportHouse] || 'House Master';
    let docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">`;
    docHtml += `<head><meta charset="utf-8" /><style>`;
    docHtml += `
      body { font-family: 'Georgia', 'Times New Roman', serif; padding: 40px; color: #1e293b; }
      .crest-banner { text-align: center; border-bottom: 3px double #1e1b4b; padding-bottom: 12px; margin-bottom: 25px; }
      .crest-title { font-size: 24px; font-weight: bold; color: #1e1b4b; letter-spacing: 1px; }
      .crest-sub { font-size: 11px; font-weight: bold; color: #4f46e5; text-transform: uppercase; margin-top: 4px; letter-spacing: 2px; }
      .crest-date { font-size: 10px; color: #64748b; margin-top: 2px; }
      .title { font-size: 16px; font-weight: bold; text-align: center; text-transform: uppercase; color: #0f172a; margin: 20px 0; letter-spacing: 1px; }
      
      .period-container { margin-bottom: 30px; page-break-inside: avoid; }
      .period-header { background-color: #f8fafc; border: 1px solid #cbd5e1; border-left: 6px solid #1e1b4b; padding: 10px; margin-bottom: 10px; }
      .period-title { font-size: 13px; font-weight: bold; color: #0f172a; }
      .period-meta { font-size: 10px; color: #64748b; margin-top: 2px; }
      
      table.stats-table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 15px; }
      table.stats-table th { background-color: #f1f5f9; color: #475569; font-weight: bold; border: 1px solid #cbd5e1; padding: 8px; font-size: 11px; text-transform: uppercase; text-align: center; }
      table.stats-table td { border: 1px solid #cbd5e1; padding: 10px; font-size: 14px; font-weight: bold; text-align: center; }
      
      .details-grid { width: 100%; margin-top: 10px; }
      .details-box { border: 1px solid #e2e8f0; padding: 10px; background-color: #ffffff; vertical-align: top; width: 48%; }
      .details-title-leaves { font-size: 10px; font-weight: bold; color: #1d4ed8; background-color: #dbeafe; padding: 4px 8px; text-transform: uppercase; margin-bottom: 8px; }
      .details-title-sick { font-size: 10px; font-weight: bold; color: #b91c1c; background-color: #fee2e2; padding: 4px 8px; text-transform: uppercase; margin-bottom: 8px; }
      .details-content { font-size: 10px; color: #475569; line-height: 1.5; }
      
      .sign-section { margin-top: 60px; width: 100%; page-break-inside: avoid; }
      .sign-line { border-top: 1.5px solid #64748b; width: 220px; text-align: center; font-size: 11px; padding-top: 6px; font-weight: bold; color: #334155; }
    `;
    docHtml += `</style></head><body>`;

    docHtml += `<div class="crest-banner">`;
    docHtml += `<div class="crest-title">GARRISON GIRLS CADET COLLEGE</div>`;
    docHtml += `<div class="crest-sub">Official ${selectedInterval.toUpperCase()} Fall-In Roll Call & Cadet Daily States Ledger</div>`;
    docHtml += `<div class="crest-date">Report Date: ${new Date(selectedReportDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}  |  Tarbela Cantt, Pakistan</div>`;
    docHtml += `</div>`;

    docHtml += `<div class="title">OFFICIAL CADET ${selectedInterval.toUpperCase()} STATE REPORT - ${selectedReportHouse.toUpperCase()}</div>`;

    if (selectedInterval === 'daily') {
      const data = reportStatesData;
      const periods = [
        { key: 'breakfast', label: 'Breakfast Roll Call', color: '#d97706' },
        { key: 'sports', label: 'Sports Roll Call', color: '#059669' },
        { key: 'lightsOff', label: 'Lights Off Roll Call', color: '#4f46e5' },
        { key: 'ptDrill', label: 'PT & Drill Roll Call', color: '#e11d48' }
      ] as const;

      periods.forEach(p => {
        const item = data[p.key];
        docHtml += `<div class="period-container">`;
        
        docHtml += `<div class="period-header" style="border-left-color: ${p.color};">`;
        docHtml += `<div class="period-title">${p.label.toUpperCase()}</div>`;
        docHtml += `<div class="period-meta">House Assigned: ${selectedReportHouse}   |   Record Date: ${selectedReportDate}</div>`;
        docHtml += `</div>`;

        docHtml += `<table class="stats-table">`;
        docHtml += `<thead><tr>`;
        docHtml += `<th>Total Strength</th>`;
        docHtml += `<th>Present</th>`;
        docHtml += `<th>Sick Bay / Rest</th>`;
        docHtml += `<th>On Approved Leave</th>`;
        docHtml += `</tr></thead>`;
        docHtml += `<tbody><tr>`;
        docHtml += `<td>${item.total}</td>`;
        docHtml += `<td style="color: #059669;">${item.present}</td>`;
        docHtml += `<td style="color: #e11d48;">${item.sick}</td>`;
        docHtml += `<td style="color: #2563eb;">${item.leave}</td>`;
        docHtml += `</tr></tbody>`;
        docHtml += `</table>`;

        docHtml += `<table class="details-grid"><tr>`;
        
        docHtml += `<td class="details-box" style="margin-right: 4%;">`;
        docHtml += `<div class="details-title-leaves">Approved Leaves Roster</div>`;
        docHtml += `<div class="details-content">${item.leaveCadets ? item.leaveCadets : 'No cadets reported on leave for this session.'}</div>`;
        docHtml += `</td>`;
        
        docHtml += `<td style="width: 4%; border: none;"></td>`;

        docHtml += `<td class="details-box">`;
        docHtml += `<div class="details-title-sick">Medical Rest / Sick Bay</div>`;
        docHtml += `<div class="details-content">${item.sickCadets ? item.sickCadets : 'No sick bay or medical rest cadets reported.'}</div>`;
        docHtml += `</td>`;

        docHtml += `</tr></table>`;
        docHtml += `</div>`;
      });
    } else if (selectedInterval === 'weekly') {
      const weekDays = getWeeklyData(selectedReportHouse, selectedReportDate);
      
      docHtml += `<table class="stats-table" style="margin-top: 20px;">`;
      docHtml += `<thead><tr>`;
      docHtml += `<th>Day of Week</th>`;
      docHtml += `<th>Date</th>`;
      docHtml += `<th>Breakfast P/S/L</th>`;
      docHtml += `<th>Sports P/S/L</th>`;
      docHtml += `<th>Lights Off P/S/L</th>`;
      docHtml += `<th>PT & Drill P/S/L</th>`;
      docHtml += `</tr></thead>`;
      docHtml += `<tbody>`;
      weekDays.forEach(day => {
        const brk = day.data.breakfast;
        const spr = day.data.sports;
        const lig = day.data.lightsOff;
        const ptd = day.data.ptDrill;
        docHtml += `<tr>`;
        docHtml += `<td><b>${day.dayName}</b></td>`;
        docHtml += `<td>${day.date}</td>`;
        docHtml += `<td>${brk.present}/${brk.sick}/${brk.leave}</td>`;
        docHtml += `<td>${spr.present}/${spr.sick}/${spr.leave}</td>`;
        docHtml += `<td>${lig.present}/${lig.sick}/${lig.leave}</td>`;
        docHtml += `<td>${ptd.present}/${ptd.sick}/${ptd.leave}</td>`;
        docHtml += `</tr>`;
      });
      docHtml += `</tbody></table>`;

      // Aggregate weekly cadet names
      const weeklyLeaves = new Set<string>();
      const weeklySicks = new Set<string>();
      weekDays.forEach(day => {
        (['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).forEach(k => {
          const item = day.data[k];
          if (item) {
            if (item.leaveCadets) item.leaveCadets.split(',').forEach(n => { if (n.trim()) weeklyLeaves.add(n.trim()); });
            if (item.sickCadets) item.sickCadets.split(',').forEach(n => { if (n.trim()) weeklySicks.add(n.trim()); });
          }
        });
      });
      const leaveStr = Array.from(weeklyLeaves).join(', ') || 'No leave registrations.';
      const sickStr = Array.from(weeklySicks).join(', ') || 'No sick bay registrations.';

      docHtml += `<div style="margin-top: 20px; font-weight: bold; font-size: 13px; color: #1e1b4b; border-bottom: 2px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 10px; text-transform: uppercase;">Weekly Roster Details</div>`;
      docHtml += `<table class="details-grid"><tr>`;
      docHtml += `<td class="details-box" style="margin-right: 4%;">`;
      docHtml += `<div class="details-title-leaves">Approved Leaves (Weekly Consolidated)</div>`;
      docHtml += `<div class="details-content">${leaveStr}</div>`;
      docHtml += `</td>`;
      docHtml += `<td style="width: 4%; border: none;"></td>`;
      docHtml += `<td class="details-box">`;
      docHtml += `<div class="details-title-sick">Medical Rest / Sick Bay (Weekly Consolidated)</div>`;
      docHtml += `<div class="details-content">${sickStr}</div>`;
      docHtml += `</td>`;
      docHtml += `</tr></table>`;

    } else if (selectedInterval === 'monthly') {
      const monthDays = getMonthlyData(selectedReportHouse, selectedReportDate);
      
      docHtml += `<table class="stats-table" style="margin-top: 20px;">`;
      docHtml += `<thead><tr>`;
      docHtml += `<th>Day Number</th>`;
      docHtml += `<th>Date</th>`;
      docHtml += `<th>Breakfast P/S/L</th>`;
      docHtml += `<th>Sports P/S/L</th>`;
      docHtml += `<th>Lights Off P/S/L</th>`;
      docHtml += `<th>PT & Drill P/S/L</th>`;
      docHtml += `</tr></thead>`;
      docHtml += `<tbody>`;
      monthDays.slice(0, 15).forEach(day => {
        const brk = day.data.breakfast;
        const spr = day.data.sports;
        const lig = day.data.lightsOff;
        const ptd = day.data.ptDrill;
        docHtml += `<tr>`;
        docHtml += `<td>Day ${day.dayNumber}</td>`;
        docHtml += `<td>${day.date}</td>`;
        docHtml += `<td>${brk.present}/${brk.sick}/${brk.leave}</td>`;
        docHtml += `<td>${spr.present}/${spr.sick}/${spr.leave}</td>`;
        docHtml += `<td>${lig.present}/${lig.sick}/${lig.leave}</td>`;
        docHtml += `<td>${ptd.present}/${ptd.sick}/${ptd.leave}</td>`;
        docHtml += `</tr>`;
      });
      docHtml += `<tr><td colspan="6" style="text-align:center;font-style:italic;background-color:#f8fafc;padding:6px;">... Listing Truncated for Layout Density. All ${monthDays.length} Days Compiled in College Digital Database ...</td></tr>`;
      docHtml += `</tbody></table>`;

      // Aggregate monthly cadet frequencies
      const monthlyLeaves: Record<string, number> = {};
      const monthlySicks: Record<string, number> = {};
      monthDays.forEach(day => {
        const dayLeaves = new Set<string>();
        const daySicks = new Set<string>();
        (['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).forEach(k => {
          const item = day.data[k];
          if (item) {
            if (item.leaveCadets) item.leaveCadets.split(',').forEach(n => { if (n.trim()) dayLeaves.add(n.trim()); });
            if (item.sickCadets) item.sickCadets.split(',').forEach(n => { if (n.trim()) daySicks.add(n.trim()); });
          }
        });
        dayLeaves.forEach(name => { monthlyLeaves[name] = (monthlyLeaves[name] || 0) + 1; });
        daySicks.forEach(name => { monthlySicks[name] = (monthlySicks[name] || 0) + 1; });
      });

      const leaveFreqsStr = Object.entries(monthlyLeaves)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => `${name} (${count}d)`)
        .join(', ') || 'No leave records for this month.';

      const sickFreqsStr = Object.entries(monthlySicks)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => `${name} (${count}d)`)
        .join(', ') || 'No sick bay records for this month.';

      docHtml += `<div style="margin-top: 20px; font-weight: bold; font-size: 13px; color: #1e1b4b; border-bottom: 2px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 10px; text-transform: uppercase;">Monthly Roster Frequencies</div>`;
      docHtml += `<table class="details-grid"><tr>`;
      docHtml += `<td class="details-box" style="margin-right: 4%;">`;
      docHtml += `<div class="details-title-leaves">Approved Leaves Frequencies</div>`;
      docHtml += `<div class="details-content">${leaveFreqsStr}</div>`;
      docHtml += `</td>`;
      docHtml += `<td style="width: 4%; border: none;"></td>`;
      docHtml += `<td class="details-box">`;
      docHtml += `<div class="details-title-sick">Medical Rest / Sick Bay Frequencies</div>`;
      docHtml += `<div class="details-content">${sickFreqsStr}</div>`;
      docHtml += `</td>`;
      docHtml += `</tr></table>`;

    } else if (selectedInterval === 'yearly') {
      const yearlyData = getYearlyData(selectedReportHouse, selectedReportDate);
      docHtml += `<table class="stats-table" style="margin-top: 20px;">`;
      docHtml += `<thead><tr>`;
      docHtml += `<th>Month</th>`;
      docHtml += `<th>Cadet Strength</th>`;
      docHtml += `<th>Avg Presence</th>`;
      docHtml += `<th>Avg Sick Bay</th>`;
      docHtml += `<th>Attendance Rate</th>`;
      docHtml += `</tr></thead>`;
      docHtml += `<tbody>`;
      yearlyData.forEach(item => {
        docHtml += `<tr>`;
        docHtml += `<td><b>${item.monthName}</b></td>`;
        docHtml += `<td>${item.strength}</td>`;
        docHtml += `<td>${item.present}</td>`;
        docHtml += `<td>${item.sick}</td>`;
        docHtml += `<td><b>${item.attendanceRate}%</b></td>`;
        docHtml += `</tr>`;
      });
      docHtml += `</tbody></table>`;

      // Aggregate yearly cadet frequencies from allDailyStates
      const yearlyLeaves: Record<string, number> = {};
      const yearlySicks: Record<string, number> = {};
      Object.keys(allDailyStates).forEach(key => {
        if (key.startsWith(selectedReportHouse)) {
          const dayData = allDailyStates[key];
          const dayLeaves = new Set<string>();
          const daySicks = new Set<string>();
          (['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).forEach(k => {
            const item = dayData[k];
            if (item) {
              if (item.leaveCadets) item.leaveCadets.split(',').forEach(n => { if (n.trim()) dayLeaves.add(n.trim()); });
              if (item.sickCadets) item.sickCadets.split(',').forEach(n => { if (n.trim()) daySicks.add(n.trim()); });
            }
          });
          dayLeaves.forEach(name => { yearlyLeaves[name] = (yearlyLeaves[name] || 0) + 1; });
          daySicks.forEach(name => { yearlySicks[name] = (yearlySicks[name] || 0) + 1; });
        }
      });

      const leaveYearlyStr = Object.entries(yearlyLeaves)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => `${name} (${count}d)`)
        .join(', ') || 'No leave records for this year.';

      const sickYearlyStr = Object.entries(yearlySicks)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => `${name} (${count}d)`)
        .join(', ') || 'No sick bay records for this year.';

      docHtml += `<div style="margin-top: 20px; font-weight: bold; font-size: 13px; color: #1e1b4b; border-bottom: 2px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 10px; text-transform: uppercase;">Annual Consolidated Roster Frequencies</div>`;
      docHtml += `<table class="details-grid"><tr>`;
      docHtml += `<td class="details-box" style="margin-right: 4%;">`;
      docHtml += `<div class="details-title-leaves">Annual Approved Leaves Frequencies</div>`;
      docHtml += `<div class="details-content">${leaveYearlyStr}</div>`;
      docHtml += `</td>`;
      docHtml += `<td style="width: 4%; border: none;"></td>`;
      docHtml += `<td class="details-box">`;
      docHtml += `<div class="details-title-sick">Annual Medical Rest / Sick Bay Frequencies</div>`;
      docHtml += `<div class="details-content">${sickYearlyStr}</div>`;
      docHtml += `</td>`;
      docHtml += `</tr></table>`;
    }

    docHtml += `<table class="sign-section">`;
    docHtml += `<tr>`;
    docHtml += `<td style="border: none; width: 50%; padding-top: 40px;">`;
    docHtml += `<div class="sign-line">House Master: ${houseMasterName}<br/><span style="font-size:9.5px;font-weight:normal;color:#64748b;">House Master Cell, GGCC</span></div>`;
    docHtml += `</td>`;
    docHtml += `<td style="border: none; width: 50%; padding-top: 40px; text-align: right;">`;
    docHtml += `<div class="sign-line" style="margin-left: auto;">Adjutant / Vice Principal Office<br/><span style="font-size:9.5px;font-weight:normal;color:#64748b;">Commandant Staff, GGCC</span></div>`;
    docHtml += `</td>`;
    docHtml += `</tr>`;
    docHtml += `</table>`;

    docHtml += `</body></html>`;

    const blob = new Blob([docHtml], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `GCC_${selectedReportHouse.replace(/\s+/g, '')}_FallIn_${selectedInterval.toUpperCase()}_Report_${new Date().toISOString().slice(0,10)}.docx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadCompleteRecordWord = () => {
    const listToExport = getSelectedRecordCadets();
    if (listToExport.length === 0) {
      alert("No student records found matching the current selections.");
      return;
    }

    let docHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>GCC Complete Student Records Dossier Bundle</title>
        <style>
          body { font-family: 'Calibri', 'Arial', sans-serif; padding: 40px; color: #1e293b; line-height: 1.45; }
          .crest-banner { text-align: center; border-bottom: 2.5px solid #1e1b4b; padding-bottom: 12px; margin-bottom: 25px; }
          .crest-title { font-size: 24px; font-weight: bold; color: #1e1b4b; letter-spacing: 1px; }
          .crest-sub { font-size: 11px; font-weight: bold; color: #4f46e5; text-transform: uppercase; margin-top: 4px; }
          .crest-meta { font-size: 9.5px; color: #64748b; font-family: 'Courier New', monospace; margin-top: 2px; }
          .report-bar { border: 1px solid #cbd5e1; background-color: #f1f5f9; text-align: center; padding: 8px; font-size: 14px; font-weight: bold; color: #1e1b4b; text-transform: uppercase; margin: 20px 0; }
          h3 { color: #1e1b4b; font-size: 13px; font-weight: bold; border-left: 4px solid #4f46e5; padding-left: 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4.5px; margin-top: 28px; margin-bottom: 12px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
          th { background-color: #f3f4f6; color: #1e1b4b; font-weight: bold; border: 1.5px solid #cbd5e1; padding: 8px; font-size: 11px; text-transform: uppercase; text-align: left; }
          td { border: 1.1px solid #cbd5e1; padding: 7px; font-size: 10.5px; text-align: left; vertical-align: top; }
          .font-title { font-weight: bold; background-color: #f8fafc; color: #475569; width: 25%; }
          .sign-section { margin-top: 55px; width: 100%; border-collapse: separate; border-spacing: 40px 0; }
          .sign-section td { border: none !important; padding: 0 !important; }
          .sign-line { border-top: 1.5px solid #1e1b4b !important; width: 230px !important; text-align: center !important; font-size: 11px !important; font-weight: bold !important; color: #1e1b4b !important; padding-top: 7px !important; margin: 0 auto; }
          .page-break { page-break-before: always; clear: both; }
        </style>
      </head>
      <body>
    `;

    listToExport.forEach((cdt, offset) => {
      const { classLevel, section } = getCadetClassAndSection(cdt, marks);
      const cadetAcademicRuns = marks.filter(m => m.kitNumber === cdt.kitNumber);
      const cadetMedicalRecord = healths.find(h => h.kitNumber === cdt.kitNumber);
      const cadetGrowthRecord = growths.find(g => g.kitNumber === cdt.kitNumber);
      const cadetActivities = activities.filter(a => a.kitNumber === cdt.kitNumber);
      const cadetDiscipline = discipline.filter(d => d.kitNumber === cdt.kitNumber);
      const cadetRoomAllocation = rooms.find(r => r.allocatedCadets.includes(cdt.kitNumber));
      const cadetLeaves = leaves.filter(l => l.kitNumber === cdt.kitNumber);

      const growthRows = cadetGrowthRecord?.records.map(r => `
        <tr>
          <td style="text-align:center;">Year ${r.year}</td>
          <td style="text-align:center;">${r.weightKg} kg</td>
          <td style="text-align:center;">${r.heightCm} cm</td>
          <td style="text-align:center;">${(r.weightKg / Math.pow(r.heightCm / 100, 2)).toFixed(1)}</td>
        </tr>
      `).join('') || '<tr><td colspan="4" style="text-align:center;color:#6b7280;font-style:italic;">No physical growth logs compiled yet in official ledger.</td></tr>';

      const activityRows = cadetActivities.map(a => `
        <tr>
          <td>${a.date}</td>
          <td><strong>${a.category}</strong>: ${a.name}</td>
          <td>${a.achievements || 'Registered Cadet Member'}</td>
        </tr>
      `).join('') || '<tr><td colspan="3" style="text-align:center;color:#6b7280;font-style:italic;">No formal active achievements compiled.</td></tr>';

      const disciplineRows = cadetDiscipline.map(d => `
        <tr>
          <td>${d.date}</td>
          <td><strong style="color:${d.type === 'Punishment' ? '#dc2626' : d.type === 'Reward' ? '#16a34a' : '#2563eb'};">${d.type}</strong>: ${d.title}</td>
          <td>${d.description}</td>
          <td style="text-align:center;">${d.severity}</td>
          <td>${d.authority}</td>
          <td>${d.status}</td>
        </tr>
      `).join('') || '<tr><td colspan="6" style="text-align:center;color:#16a34a;font-style:italic;">No conduct incidents recorded. Perfect disciplinary record.</td></tr>';

      const leaveRows = cadetLeaves.map(l => `
        <tr>
          <td>${l.departureDate} to ${l.returnDate}</td>
          <td>${l.leaveType}</td>
          <td><strong style="color:${l.status === 'Approved' ? '#16a34a' : l.status === 'Declined' ? '#dc2626' : '#d97706'};">${l.status}</strong></td>
          <td>${l.remarks || 'Standard weekend check-out authorization'}</td>
        </tr>
      `).join('') || '<tr><td colspan="4" style="text-align:center;color:#6b7280;font-style:italic;">No leaves of absence recorded. Cadet resides exclusively core campus.</td></tr>';

      let academicSectionHTML = '';
      if (cadetAcademicRuns.length > 0) {
        cadetAcademicRuns.forEach(run => {
          let subjectsRows = '';
          let totalObt = 0;
          let totalTotal = 0;
          
          Object.values(run.subjects).forEach((sub: any) => {
            totalObt += sub.obtainedMarks;
            totalTotal += sub.totalMarks;
            subjectsRows += `
              <tr>
                <td>${sub.subject}</td>
                <td style="text-align:center;font-weight:bold;color:#1e3a8a;">${sub.obtainedMarks}</td>
                <td style="text-align:center;">${sub.totalMarks}</td>
                <td>${sub.remarks || (sub.obtainedMarks / sub.totalMarks >= 0.40 ? 'Satisfactory Progress' : 'Remedial coaching recommended')}</td>
              </tr>
            `;
          });
          
          const overallPct = totalTotal > 0 ? ((totalObt / totalTotal) * 100).toFixed(1) : 'N/A';
          
          academicSectionHTML += `
            <h4 style="margin-top:15px;color:#1e1b4b;font-size:12px;text-transform:uppercase;">Exam Term Ledger: ${run.examType} (${run.academicYear} - Class ${run.classLevel})</h4>
            <table style="width:100%;border-collapse:collapse;margin-bottom:15px;">
              <thead>
                <tr style="background-color:#f3f4f6;">
                  <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Subject Area Name</th>
                  <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;width:120px;">Score Obtained</th>
                  <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;width:120px;">Maximum Marks</th>
                  <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Proctor Evaluation Remarks</th>
                </tr>
              </thead>
              <tbody>
                ${subjectsRows}
                <tr style="background-color:#f9fafb;font-weight:bold;">
                  <td style="border:1.5px solid #cbd5e1;padding:8px;">Aggregated Cumulative Summary</td>
                  <td style="border:1.5px solid #cbd5e1;padding:8px;text-align:center;color:#4f46e5;font-size:12px;">${totalObt}</td>
                  <td style="border:1.5px solid #cbd5e1;padding:8px;text-align:center;color:#1e1b4b;font-size:12px;">${totalTotal}</td>
                  <td style="border:1.5px solid #cbd5e1;padding:8px;color:#1e1b4b;font-size:11px;">Aggregate: <strong>${overallPct}%</strong> (${totalObt >= totalTotal * 0.4 ? 'PASSED / PROMOTED' : 'REQUIRES RETAKE'})</td>
                </tr>
              </tbody>
            </table>
          `;
        });
      } else {
        academicSectionHTML = '<p style="font-size:11px;color:#6b7280;font-style:italic;padding:10px;background-color:#f9fafb;border:1px solid #cbd5e1;border-radius:6px;">No official exam records captured yet in current academy databases for this student.</p>';
      }

      const pageBreakClass = offset > 0 ? 'page-break' : '';

      docHtml += `
        <div class="${pageBreakClass}">
          <div class="crest-banner">
            <div class="crest-title">GIRLS' CADET COLLEGE QUETTA (GCCQ)</div>
            <div class="crest-sub">Official Academic Registration & Performance Records Centre</div>
            <div class="crest-meta">Dossier ID: CC-REG-${cdt.entryYear}-${cdt.kitNumber}  |  Secured System Record Portal</div>
          </div>

          <div class="report-bar font-bold">CADET COMPLETE PERMANENT DOSSIER & PROFILE HISTORY REPORT</div>

          <h3>I. ENROLLMENT & ADMINISTRATIVE DETAILS</h3>
          <table>
            <tr>
              <td class="font-title">Cadet Full Name:</td>
              <td><strong>${cdt.fullName}</strong></td>
              <td class="font-title">Official Kit Number:</td>
              <td><strong>Kit CC-${cdt.kitNumber}</strong></td>
            </tr>
            <tr>
              <td class="font-title">Academic Class Placement:</td>
              <td>Class ${classLevel}-${section}</td>
              <td class="font-title">Squadron Batch Name:</td>
              <td>${cdt.batch}</td>
            </tr>
            <tr>
              <td class="font-title">Admission Cohort Intake:</td>
              <td>${cdt.entryYear} cohort</td>
              <td class="font-title">Government B-Form/CNIC:</td>
              <td>${cdt.cnicBForm}</td>
            </tr>
            <tr>
              <td class="font-title">Date of Birth:</td>
              <td>${cdt.dateOfBirth}</td>
              <td class="font-title">Blood Group Index:</td>
              <td style="color:#b91c1c;font-weight:bold;">${cdt.bloodGroup}</td>
            </tr>
            <tr>
              <td class="font-title">Religion/Faith:</td>
              <td>${cdt.religion || 'Islam'}</td>
              <td class="font-title">Spoken Language:</td>
              <td>${cdt.language || 'Urdu / English'}</td>
            </tr>
            <tr>
              <td class="font-title">Domiciliary District:</td>
              <td colspan="3">${cdt.district} (${cdt.division} Division, ${cdt.province || 'Khyber Pakhtunkhwa (KP)'})</td>
            </tr>
            <tr>
              <td class="font-title">Permanent Address:</td>
              <td colspan="3">${cdt.permanentAddress || 'N/A'}</td>
            </tr>
            <tr>
              <td class="font-title">Postal Address:</td>
              <td colspan="3">${cdt.postalAddress || 'N/A'}</td>
            </tr>
          </table>

          <h3>II. FAMILY BACKGROUND & FINANCIAL DATA</h3>
          <table>
            <tr>
              <td class="font-title">Father's Full Name:</td>
              <td>${cdt.parentInfo.fatherName}</td>
              <td class="font-title">Occupation Status:</td>
              <td>${cdt.parentInfo.professionalStatus || 'N/A'}</td>
            </tr>
            <tr>
              <td class="font-title">Emergency Contact:</td>
              <td>${cdt.parentInfo.contactInfo}</td>
              <td class="font-title">WhatsApp Contact:</td>
              <td>${cdt.parentInfo.emergencyContact}</td>
            </tr>
            <tr>
              <td class="font-title">Mother's Full Name:</td>
              <td>${cdt.parentInfo.motherName || 'N/A'}</td>
              <td class="font-title">Family Clan/Caste:</td>
              <td>${cdt.parentInfo.caste || 'N/A'}</td>
            </tr>
            <tr>
              <td class="font-title">Socioeconomic Sector:</td>
              <td>${cdt.parentInfo.sector || 'N/A'}</td>
              <td class="font-title">Monthly Income Est:</td>
              <td>PKR ${cdt.financials.monthlyIncome || 'N/A'} / Month</td>
            </tr>
            <tr>
              <td class="font-title">Type of Accommodation:</td>
              <td>${cdt.financials.typeOfAccommodation || 'Self Owned Residence'}</td>
              <td class="font-title">Family Expenditures:</td>
              <td>PKR ${cdt.financials.familyExpenditures || 'N/A'} / Month</td>
            </tr>
          </table>

          <h3>III. REGISTERED INTRA-CITY LOCAL GUARDIANS</h3>
          <table>
            <thead>
              <tr>
                <th style="width:35%;">Authorized Guardian Name</th>
                <th style="width:30%;">Relationship to Cadet</th>
                <th style="width:35%;">Primary Phone Contact</th>
              </tr>
            </thead>
            <tbody>
              ${cdt.guardians?.map(g => `
                <tr>
                  <td>${g.name}</td>
                  <td><strong>${g.relation}</strong></td>
                  <td>${g.contactNumber}</td>
                </tr>
              `).join('') || '<tr><td colspan="3" style="text-align:center;color:#6b7280;font-style:italic;">No registered local guardians recorded. Handled directly by hostel wing.</td></tr>'}
            </tbody>
          </table>

          <h3>IV. ACADEMIC PERFORMANCE LEDGERS</h3>
          ${academicSectionHTML}

          <h3>V. HEALTH PROFILE & MEDIC DIAGNOSTICS</h3>
          <table>
            <tr>
              <td class="font-title">General Medical Summary:</td>
              <td colspan="3">${cadetMedicalRecord?.medicalHistory || 'Fit. Normal clinical checks recorded.'}</td>
            </tr>
            <tr>
              <td class="font-title">Last Regular Examination:</td>
              <td>${cadetMedicalRecord?.lastCheckupDate || 'N/A'}</td>
              <td class="font-title">Allergies Profile:</td>
              <td style="color:#d97706;font-weight:semibold;">${cadetMedicalRecord?.allergies?.join(', ') || 'No known allergies reported'}</td>
            </tr>
            <tr>
              <td class="font-title">Diagnosed Conditions:</td>
              <td>${cadetMedicalRecord?.medicalConditions?.join(', ') || 'No chronic conditions reported'}</td>
              <td class="font-title">Active Medication Prescs:</td>
              <td>${cadetMedicalRecord?.currentTreatment || 'Nil active drugs'}</td>
            </tr>
            <tr>
              <td class="font-title">Completed Vaccinations:</td>
              <td colspan="3">${cadetMedicalRecord?.vaccinations?.join(', ') || 'Mandatory immunization courses certified complete'}</td>
            </tr>
          </table>

          <h4 style="margin-top:15px;color:#1e1b4b;font-size:11.5px;text-transform:uppercase;">Physical Growth & Development Tracks</h4>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;">Recording Academic Year</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;">Weight (KG)</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;">Height (CM)</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;">Calculated BMI Value</th>
              </tr>
            </thead>
            <tbody>
              ${growthRows}
            </tbody>
          </table>

          <h3>VI. REGIMENTAL RESIDENTIAL & LEAVES LEDGER</h3>
          <table>
            <tr>
              <td class="font-title">Assigned House:</td>
              <td>${cadetRoomAllocation?.house || 'General Residential Quarters'}</td>
              <td class="font-title">Room Number:</td>
              <td><strong>Room ${cadetRoomAllocation?.roomNumber || 'Pending wing placement'}</strong></td>
            </tr>
          </table>

          <h4 style="margin-top:15px;color:#1e1b4b;font-size:11.5px;text-transform:uppercase;">Historical Leaves of Absence Logs</h4>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Departure - Return Duration</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Outing/Leave Class Type</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Dignity Status</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Authoritative Action Remarks</th>
              </tr>
            </thead>
            <tbody>
              ${leaveRows}
            </tbody>
          </table>

          <h3>VII. CONDUCT & REGIMENTAL MILESTONES</h3>
          <h4 style="color:#1e1b4b;font-size:11.5px;text-transform:uppercase;">Co-Curricular & Sports Wing Commitments</h4>
          <table style="width:100%;border-collapse:collapse;margin-bottom:15px;">
            <thead>
              <tr>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;width:120px;">Filing Date</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;width:200px;">Assigned Category & Title</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Earned Distinctions & Awards</th>
              </tr>
            </thead>
            <tbody>
              ${activityRows}
            </tbody>
          </table>

          <h4 style="margin-top:15px;color:#1e1b4b;font-size:11.5px;text-transform:uppercase;">Official Disciplinary Conduct Register</h4>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Date</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Log Type / Title</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;width:300px;">Detailed Incident Statement</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;">Severity</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Imposing Authority</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Case Status</th>
              </tr>
            </thead>
            <tbody>
              ${disciplineRows}
            </tbody>
          </table>

          <table class="sign-section">
            <tr>
              <td style="text-align:center;">
                <br/><br/>
                <div class="sign-line">REGISTRAR ACADEMICS</div>
                <div style="font-size:9.5px;color:#475569;margin-top:3.5px;">Girls Cadet College Central Registry Office</div>
              </td>
              <td style="text-align:center;">
                <br/><br/>
                <div class="sign-line">PRINCIPAL COMMANDING OFFICER</div>
                <div style="font-size:9.5px;color:#475569;margin-top:3.5px;">Authorizing College Seal and Stamp Register</div>
              </td>
            </tr>
          </table>
        </div>
      `;
    });

    docHtml += `
      </body>
      </html>
    `;

    const blob = new Blob([docHtml], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    let filename = `GCC_Complete_Record_${listToExport[0].fullName.replace(/\s+/g, '_')}_Kit_${listToExport[0].kitNumber}.doc`;
    if (listToExport.length > 1) {
      if (completeRecordScope === 'class') {
        filename = `GCC_Complete_Records_Class_${completeRecordClass}_Section_${completeRecordSection}.doc`;
      } else {
        filename = `GCC_Complete_Records_Cohort_${completeRecordEntryYear}.doc`;
      }
    }
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const old_downloadCompleteRecordWord = () => {
    const selectedCadet = cadets.find(c => c.kitNumber === selectedRecordKit) || cadets[0];
    if (!selectedCadet) return;

    const { classLevel, section } = getCadetClassAndSection(selectedCadet, marks);
    
    // 1. Academics
    const cadetAcademicRuns = marks.filter(m => m.kitNumber === selectedCadet.kitNumber);
    
    // 2. Medical Record
    const cadetMedicalRecord = healths.find(h => h.kitNumber === selectedCadet.kitNumber);
    
    // 3. Growth Record
    const cadetGrowthRecord = growths.find(g => g.kitNumber === selectedCadet.kitNumber);
    const growthRows = cadetGrowthRecord?.records.map(r => `
      <tr>
        <td style="text-align:center;">Year ${r.year}</td>
        <td style="text-align:center;">${r.weightKg} kg</td>
        <td style="text-align:center;">${r.heightCm} cm</td>
        <td style="text-align:center;">${(r.weightKg / Math.pow(r.heightCm / 100, 2)).toFixed(1)}</td>
      </tr>
    `).join('') || '<tr><td colspan="4" style="text-align:center;color:#6b7280;font-style:italic;">No physical growth logs compiled yet in official ledger.</td></tr>';

    // 4. Extracurriculars
    const cadetActivities = activities.filter(a => a.kitNumber === selectedCadet.kitNumber);
    const activityRows = cadetActivities.map(a => `
      <tr>
        <td>${a.date}</td>
        <td><strong>${a.category}</strong>: ${a.name}</td>
        <td>${a.achievements || 'Registered Cadet Member'}</td>
      </tr>
    `).join('') || '<tr><td colspan="3" style="text-align:center;color:#6b7280;font-style:italic;">No formal active achievements compiled.</td></tr>';

    // 5. Discipline Records
    const cadetDiscipline = discipline.filter(d => d.kitNumber === selectedCadet.kitNumber);
    const disciplineRows = cadetDiscipline.map(d => `
      <tr>
        <td>${d.date}</td>
        <td><strong style="color:${d.type === 'Punishment' ? '#dc2626' : d.type === 'Reward' ? '#16a34a' : '#2563eb'};">${d.type}</strong>: ${d.title}</td>
        <td>${d.description}</td>
        <td style="text-align:center;">${d.severity}</td>
        <td>${d.authority}</td>
        <td>${d.status}</td>
      </tr>
    `).join('') || '<tr><td colspan="6" style="text-align:center;color:#16a34a;font-style:italic;">No conduct incidents recorded. Perfect disciplinary record.</td></tr>';

    // 6. Hostel allocation wing
    const cadetRoomAllocation = rooms.find(r => r.allocatedCadets.includes(selectedCadet.kitNumber));
    
    // 7. Leaves Info
    const cadetLeaves = leaves.filter(l => l.kitNumber === selectedCadet.kitNumber);
    const leaveRows = cadetLeaves.map(l => `
      <tr>
        <td>${l.departureDate} to ${l.returnDate}</td>
        <td>${l.leaveType}</td>
        <td><strong style="color:${l.status === 'Approved' ? '#16a34a' : l.status === 'Declined' ? '#dc2626' : '#d97706'};">${l.status}</strong></td>
        <td>${l.remarks || 'Standard weekend check-out authorization'}</td>
      </tr>
    `).join('') || '<tr><td colspan="4" style="text-align:center;color:#6b7280;font-style:italic;">No leaves of absence recorded. Cadet resides exclusively core campus.</td></tr>';

    // Build academic records
    let academicSectionHTML = '';
    if (cadetAcademicRuns.length > 0) {
      cadetAcademicRuns.forEach(run => {
        let subjectsRows = '';
        let totalObt = 0;
        let totalTotal = 0;
        
        Object.values(run.subjects).forEach((sub: any) => {
          totalObt += sub.obtainedMarks;
          totalTotal += sub.totalMarks;
          subjectsRows += `
            <tr>
              <td>${sub.subject}</td>
              <td style="text-align:center;font-weight:bold;color:#1e3a8a;">${sub.obtainedMarks}</td>
              <td style="text-align:center;">${sub.totalMarks}</td>
              <td>${sub.remarks || (sub.obtainedMarks / sub.totalMarks >= 0.40 ? 'Satisfactory Progress' : 'Remedial coaching recommended')}</td>
            </tr>
          `;
        });
        
        const overallPct = totalTotal > 0 ? ((totalObt / totalTotal) * 100).toFixed(1) : 'N/A';
        
        academicSectionHTML += `
          <h4 style="margin-top:15px;color:#1e1b4b;font-size:12px;text-transform:uppercase;">Exam Term Ledger: ${run.examType} (${run.academicYear} - Class ${run.classLevel})</h4>
          <table style="width:100%;border-collapse:collapse;margin-bottom:15px;">
            <thead>
              <tr style="background-color:#f3f4f6;">
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Subject Area Name</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;width:120px;">Score Obtained</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;width:120px;">Maximum Marks</th>
                <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Proctor Evaluation Remarks</th>
              </tr>
            </thead>
            <tbody>
              ${subjectsRows}
              <tr style="background-color:#f9fafb;font-weight:bold;">
                <td style="border:1.5px solid #cbd5e1;padding:8px;">Aggregated Cumulative Summary</td>
                <td style="border:1.5px solid #cbd5e1;padding:8px;text-align:center;color:#4f46e5;font-size:12px;">${totalObt}</td>
                <td style="border:1.5px solid #cbd5e1;padding:8px;text-align:center;color:#1e1b4b;font-size:12px;">${totalTotal}</td>
                <td style="border:1.5px solid #cbd5e1;padding:8px;color:#1e1b4b;font-size:11px;">Aggregate: <strong>${overallPct}%</strong> (${totalObt >= totalTotal * 0.4 ? 'PASSED / PROMOTED' : 'REQUIRES RETAKE'})</td>
              </tr>
            </tbody>
          </table>
        `;
      });
    } else {
      academicSectionHTML = '<p style="font-size:11px;color:#6b7280;font-style:italic;padding:10px;background-color:#f9fafb;border:1px solid #cbd5e1;border-radius:6px;">No official exam records captured yet in current academy databases for this student.</p>';
    }

    let docHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>GCC Complete Student Dossier - Kit ${selectedCadet.kitNumber}</title>
        <style>
          body { font-family: 'Calibri', 'Arial', sans-serif; padding: 40px; color: #1e293b; line-height: 1.45; }
          .crest-banner { text-align: center; border-bottom: 2.5px solid #1e1b4b; padding-bottom: 12px; margin-bottom: 25px; }
          .crest-title { font-size: 24px; font-weight: bold; color: #1e1b4b; letter-spacing: 1px; }
          .crest-sub { font-size: 11px; font-weight: bold; color: #4f46e5; text-transform: uppercase; margin-top: 4px; }
          .crest-meta { font-size: 9.5px; color: #64748b; font-family: 'Courier New', monospace; margin-top: 2px; }
          .report-bar { border: 1px solid #cbd5e1; background-color: #f1f5f9; text-align: center; padding: 8px; font-size: 14px; font-weight: bold; color: #1e1b4b; text-transform: uppercase; margin: 20px 0; }
          h3 { color: #1e1b4b; font-size: 13px; font-weight: bold; border-left: 4px solid #4f46e5; padding-left: 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4.5px; margin-top: 28px; margin-bottom: 12px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
          th { background-color: #f3f4f6; color: #1e1b4b; font-weight: bold; border: 1.5px solid #cbd5e1; padding: 8px; font-size: 11px; text-transform: uppercase; text-align: left; }
          td { border: 1.1px solid #cbd5e1; padding: 7px; font-size: 10.5px; text-align: left; vertical-align: top; }
          .font-title { font-weight: bold; background-color: #f8fafc; color: #475569; width: 25%; }
          .sign-section { margin-top: 55px; width: 100%; border-collapse: separate; border-spacing: 40px 0; }
          .sign-section td { border: none !important; padding: 0 !important; }
          .sign-line { border-top: 1.5px solid #1e1b4b !important; width: 230px !important; text-align: center !important; font-size: 11px !important; font-weight: bold !important; color: #1e1b4b !important; padding-top: 7px !important; margin: 0 auto; }
        </style>
      </head>
      <body>
        <div class="crest-banner">
          <div class="crest-title">GIRLS' CADET COLLEGE QUETTA (GCCQ)</div>
          <div class="crest-sub">Official Academic Registration & Performance Records Centre</div>
          <div class="crest-meta">Dossier ID: CC-REG-${selectedCadet.entryYear}-${selectedCadet.kitNumber}  |  Secured System Record Portal</div>
        </div>

        <div class="report-bar">CADET COMPLETE PERMANENT DOSSIER & PROFILE HISTORY REPORT</div>

        <h3>I. ENROLLMENT & ADMINISTRATIVE DETAILS</h3>
        <table>
          <tr>
            <td class="font-title">Cadet Full Name:</td>
            <td><strong>${selectedCadet.fullName}</strong></td>
            <td class="font-title">Official Kit Number:</td>
            <td><strong>Kit CC-${selectedCadet.kitNumber}</strong></td>
          </tr>
          <tr>
            <td class="font-title">Academic Class Placement:</td>
            <td>Class ${classLevel}-${section}</td>
            <td class="font-title">Squadron Batch Name:</td>
            <td>${selectedCadet.batch}</td>
          </tr>
          <tr>
            <td class="font-title">Admission Cohort Intake:</td>
            <td>${selectedCadet.entryYear} cohort</td>
            <td class="font-title">Government B-Form/CNIC:</td>
            <td>${selectedCadet.cnicBForm}</td>
          </tr>
          <tr>
            <td class="font-title">Date of Birth:</td>
            <td>${selectedCadet.dateOfBirth}</td>
            <td class="font-title">Blood Group Index:</td>
            <td style="color:#b91c1c;font-weight:bold;">${selectedCadet.bloodGroup}</td>
          </tr>
          <tr>
            <td class="font-title">Religion/Faith:</td>
            <td>${selectedCadet.religion || 'Islam'}</td>
            <td class="font-title">Spoken Language:</td>
            <td>${selectedCadet.language || 'Urdu / English'}</td>
          </tr>
          <tr>
            <td class="font-title">Domiciliary District:</td>
            <td colspan="3">${selectedCadet.district} (${selectedCadet.division} Division, ${selectedCadet.province || 'Khyber Pakhtunkhwa (KP)'})</td>
          </tr>
          <tr>
            <td class="font-title">Permanent Address:</td>
            <td colspan="3">${selectedCadet.permanentAddress || 'N/A'}</td>
          </tr>
          <tr>
            <td class="font-title">Postal Address:</td>
            <td colspan="3">${selectedCadet.postalAddress || 'N/A'}</td>
          </tr>
        </table>

        <h3>II. FAMILY BACKGROUND & FINANCIAL DATA</h3>
        <table>
          <tr>
            <td class="font-title">Father's Full Name:</td>
            <td>${selectedCadet.parentInfo.fatherName}</td>
            <td class="font-title">Occupation Status:</td>
            <td>${selectedCadet.parentInfo.professionalStatus || 'N/A'}</td>
          </tr>
          <tr>
            <td class="font-title">Emergency Contact:</td>
            <td>${selectedCadet.parentInfo.contactInfo}</td>
            <td class="font-title">WhatsApp Contact:</td>
            <td>${selectedCadet.parentInfo.emergencyContact}</td>
          </tr>
          <tr>
            <td class="font-title">Mother's Full Name:</td>
            <td>${selectedCadet.parentInfo.motherName || 'N/A'}</td>
            <td class="font-title">Family Clan/Caste:</td>
            <td>${selectedCadet.parentInfo.caste || 'N/A'}</td>
          </tr>
          <tr>
            <td class="font-title">Socioeconomic Sector:</td>
            <td>${selectedCadet.parentInfo.sector || 'N/A'}</td>
            <td class="font-title">Monthly Income Est:</td>
            <td>PKR ${selectedCadet.financials.monthlyIncome || 'N/A'} / Month</td>
          </tr>
          <tr>
            <td class="font-title">Type of Accommodation:</td>
            <td>${selectedCadet.financials.typeOfAccommodation || 'Self Owned Residence'}</td>
            <td class="font-title">Family Expenditures:</td>
            <td>PKR ${selectedCadet.financials.familyExpenditures || 'N/A'} / Month</td>
          </tr>
        </table>

        <h3>III. REGISTERED INTRA-CITY LOCAL GUARDIANS</h3>
        <table>
          <thead>
            <tr>
              <th style="width:35%;">Authorized Guardian Name</th>
              <th style="width:30%;">Claimed Relationship to Cadet</th>
              <th style="width:35%;">Primary Phone Contact</th>
            </tr>
          </thead>
          <tbody>
            ${selectedCadet.guardians.map(g => `
              <tr>
                <td>${g.name}</td>
                <td><strong>${g.relation}</strong></td>
                <td>${g.contactNumber}</td>
              </tr>
            `).join('') || '<tr><td colspan="3" style="text-align:center;color:#6b7280;font-style:italic;">No registered local guardians recorded. Handled directly by hostel wing.</td></tr>'}
          </tbody>
        </table>

        <h3>IV. ACADEMIC PERFORMANCE LEDGERS</h3>
        ${academicSectionHTML}

        <h3>V. HEALTH PROFILE & MEDIC DIAGNOSTICS</h3>
        <table>
          <tr>
            <td class="font-title">General Medical Summary:</td>
            <td colspan="3">${cadetMedicalRecord?.medicalHistory || 'Fit. Normal clinical checks recorded.'}</td>
          </tr>
          <tr>
            <td class="font-title">Last Regular Examination:</td>
            <td>${cadetMedicalRecord?.lastCheckupDate || 'N/A'}</td>
            <td class="font-title">Allergies Profile:</td>
            <td style="color:#d97706;font-weight:semibold;">${cadetMedicalRecord?.allergies.join(', ') || 'No known allergies reported'}</td>
          </tr>
          <tr>
            <td class="font-title">Diagnosed Conditions:</td>
            <td>${cadetMedicalRecord?.medicalConditions.join(', ') || 'No chronic conditions reported'}</td>
            <td class="font-title">Active Medication Prescs:</td>
            <td>${cadetMedicalRecord?.currentTreatment || 'Nil active drugs'}</td>
          </tr>
          <tr>
            <td class="font-title">Completed Vaccinations:</td>
            <td colspan="3">${cadetMedicalRecord?.vaccinations.join(', ') || 'Mandatory immunization courses certified complete'}</td>
          </tr>
        </table>

        <h4 style="margin-top:15px;color:#1e1b4b;font-size:11.5px;text-transform:uppercase;">Physical Growth & Development Tracks</h4>
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;">Recording Academic Year</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;">Weight (KG)</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;">Height (CM)</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;">Calculated BMI Value</th>
            </tr>
          </thead>
          <tbody>
            ${growthRows}
          </tbody>
        </table>

        <h3>VI. REGIMENTAL RESIDENTIAL & LEAVES LEDGER</h3>
        <table>
          <tr>
            <td class="font-title">Assigned House:</td>
            <td>${cadetRoomAllocation?.house || 'General Residential Quarters'}</td>
            <td class="font-title">Room Number:</td>
            <td><strong>Room ${cadetRoomAllocation?.roomNumber || 'Pending wing placement'}</strong></td>
          </tr>
        </table>

        <h4 style="margin-top:15px;color:#1e1b4b;font-size:11.5px;text-transform:uppercase;">Historical Leaves of Absence Logs</h4>
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Departure - Return Duration</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Outing/Leave Class Type</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Dignity Status</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Auntoritative Action Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${leaveRows}
          </tbody>
        </table>

        <h3>VII. CONDUCT & REGIMENTAL MILESTONES</h3>
        <h4 style="color:#1e1b4b;font-size:11.5px;text-transform:uppercase;">Co-Curricular & Sports Wing Commitments</h4>
        <table style="width:100%;border-collapse:collapse;margin-bottom:15px;">
          <thead>
            <tr>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;width:120px;">Filing Date</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;width:200px;">Assigned Category & Title</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Earned Distinctions & Awards</th>
            </tr>
          </thead>
          <tbody>
            ${activityRows}
          </tbody>
        </table>

        <h4 style="margin-top:15px;color:#1e1b4b;font-size:11.5px;text-transform:uppercase;">Official Disciplinary Conduct Register</h4>
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Date</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Log Type / Title</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;width:300px;">Detailed Incident Statement</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:center;">Severity</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Imposing Authority</th>
              <th style="border:1.5px solid #cbd5e1;padding:8px;font-size:11px;font-weight:bold;color:#1e1b4b;text-align:left;">Case Status</th>
            </tr>
          </thead>
          <tbody>
            ${disciplineRows}
          </tbody>
        </table>

        <table class="sign-section">
          <tr>
            <td style="text-align:center;">
              <br/><br/>
              <div class="sign-line">REGISTRAR ACADEMICS</div>
              <div style="font-size:9.5px;color:#475569;margin-top:3.5px;">Girls Cadet College Central Registry Office</div>
            </td>
            <td style="text-align:center;">
              <br/><br/>
              <div class="sign-line">PRINCIPAL COMMANDING OFFICER</div>
              <div style="font-size:9.5px;color:#475569;margin-top:3.5px;">Authorizing College Seal and Stamp Register</div>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([docHtml], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `GCC_Complete_Record_${selectedCadet.fullName.replace(/\s+/g, '_')}_Kit_${selectedCadet.kitNumber}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadCompleteRecordPDF = async () => {
    const listToExport = getSelectedRecordCadets();
    if (listToExport.length === 0) return;

    const element = document.getElementById('cadet-complete-record-print-area');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      const pageWidth = pdf.internal.pageSize.getWidth(); // 210
      const pageHeight = pdf.internal.pageSize.getHeight(); // 297
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      let filename = `GCC_Profile_${listToExport[0].fullName.replace(/\s+/g, '_')}_Kit_${listToExport[0].kitNumber}.pdf`;
      if (listToExport.length > 1) {
        if (completeRecordScope === 'class') {
          filename = `GCC_Complete_Records_Class_${completeRecordClass}_Section_${completeRecordSection}.pdf`;
        } else {
          filename = `GCC_Complete_Records_Cohort_${completeRecordEntryYear}.pdf`;
        }
      }
      pdf.save(filename);
    } catch (err) {
      console.error("PDF download crashed:", err);
      alert("Encountered problem rendering PDF dossier inside sandboxed canvas. Generating Word document instead.");
      downloadCompleteRecordWord();
    }
  };

  const old_downloadCompleteRecordPDF = async () => {
    const selectedCadet = cadets.find(c => c.kitNumber === selectedRecordKit) || cadets[0];
    if (!selectedCadet) return;

    const element = document.getElementById('cadet-complete-record-print-area');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      const pageWidth = pdf.internal.pageSize.getWidth(); // 210
      const pageHeight = pdf.internal.pageSize.getHeight(); // 297
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`GCC_Profile_${selectedCadet.fullName.replace(/\s+/g, '_')}_Kit_${selectedCadet.kitNumber}.pdf`);
    } catch (err) {
      console.error("PDF download crashed:", err);
      alert("Encountered problem rendering PDF dossier inside sandboxed canvas. Generating Word document instead.");
      downloadCompleteRecordWord();
    }
  };

  // Deterministic Mock Score Generator for demonstration when live data is scarce
  const getMockedScoreForCadet = (kitNum: string, subject: string, exam: string): { obtained: number, total: number, remarks: string } => {
    const num = parseInt(kitNum) || 0;
    // Base marks depending on subject
    let base = 70;
    if (subject === 'Physics') base = 68;
    if (subject === 'Chemistry') base = 72;
    if (subject === 'Mathematics') base = 75;
    if (subject === 'English Literature') base = 80;

    // Shift based on kit number parity
    const offset = (num % 23) - 10; // range from -10 to +12
    let obtained = base + offset;

    let total = (exam === 'CP1' || exam === 'CP2') ? 25 : 100;

    // Shift base on exam type
    if (exam === 'CP1') obtained += 2;
    if (exam === 'CP2') obtained += (num % 2 === 0 ? 4 : -3);
    if (exam === 'Midterm Examination' || exam === 'Midterm') obtained -= 5;
    if (exam === 'Pre-Board Examination' || exam === 'Pre-Board Exam') obtained -= 2;

    if (total === 25) {
      // Scale obtained from out-of-100 down to out-of-25
      obtained = (obtained / 100) * 25;
    }

    obtained = Math.min(Math.max(Math.round(obtained), 0), total);
    
    let percentage = (obtained / total) * 100;
    let remarks = "Satisfactory progress";
    if (percentage >= 85) remarks = "Outstanding academic rigor";
    else if (percentage >= 75) remarks = "Commendable grasp on course units";
    else if (percentage < 50) remarks = "Needs remedial counseling";

    return { obtained, total, remarks };
  };

  // Helper function to resolve cadet's actual marks with optional mock fallback
  const getCadetMarksAndRemarks = (kitNumber: string, examType: ExamType, subjectName: string) => {
    // 1. Check real database
    const dbRecord = marks.find(m => m.kitNumber === kitNumber && m.examType === examType);
    const dbScore = dbRecord?.subjects[subjectName];

    if (dbScore !== undefined) {
      return {
        obtained: dbScore.obtainedMarks,
        total: dbScore.totalMarks,
        remarks: dbScore.remarks || "No comments",
        isMock: false
      };
    }

    // 2. Return Mock if toggle on, otherwise undefined
    if (useSampleData) {
      const mock = getMockedScoreForCadet(kitNumber, subjectName, examType);
      return {
        obtained: mock.obtained,
        total: mock.total,
        remarks: mock.remarks,
        isMock: true
      };
    }

    return null;
  };

  return (
    <div className="space-y-6" id="reports-module-wing">
      {/* Module Title Banner */}
      <div className="bg-gradient-to-r from-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-sm border border-indigo-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-indigo-800/20 opacity-30 pointer-events-none"></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 z-10 relative">
          <div className="flex items-center gap-4">
            <img 
              src="/src/assets/images/gccq_logo_1781939215824.jpg" 
              alt="GCCQ Logo" 
              className="w-14 h-14 object-contain rounded-full bg-white border border-white/25 shadow-lg shrink-0 select-none hidden sm:block"
              referrerPolicy="no-referrer"
            />
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest text-indigo-400 font-bold uppercase block">Analysis & Registrar Cell</span>
              <h2 className="text-xl font-bold tracking-tight text-white font-sans">Girls' Cadet College Quetta Reports Engine</h2>
              <p className="text-xs text-indigo-200/80 font-sans max-w-xl">Generate, inspect, and transmit formal results transcripts, regimental admission lists, examination muster sheets, and active identity cards.</p>
            </div>
          </div>

        </div>
      </div>

      {/* Primary Sub Tabs */}
      <div className="flex flex-wrap border-b border-neutral-200 gap-1 sm:gap-2">
        <button 
          id="btn-report-results"
          onClick={() => setReportSubTab('results')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'results' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <Award size={16} /> Result Reports
        </button>
        <button 
          id="btn-report-lists"
          onClick={() => setReportSubTab('lists')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'lists' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <Users size={16} /> Cadet List Reports
        </button>
        <button 
          id="btn-report-attendance"
          onClick={() => setReportSubTab('attendance')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'attendance' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <Clipboard size={16} /> Exam Attendance Sheets
        </button>
        <button 
          id="btn-report-idcards"
          onClick={() => setReportSubTab('idcards')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'idcards' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <CreditCard size={16} /> Student ID Cards
        </button>
        <button 
          id="btn-report-completerecord"
          onClick={() => setReportSubTab('completerecord')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'completerecord' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <FileText size={16} className="text-pink-650" /> Cadet Complete Record
        </button>
        <button 
          id="btn-report-certificates"
          onClick={() => setReportSubTab('certificates')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'certificates' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <Award size={16} className="text-amber-600" /> Cadet Certificates
        </button>
        <button 
          id="btn-report-workload"
          onClick={() => setReportSubTab('workload')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'workload' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <BookOpen size={16} /> Faculty Workload Report
        </button>
        <button 
          id="btn-report-facultyleaves"
          onClick={() => setReportSubTab('facultyleaves')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'facultyleaves' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <FileText size={16} /> Faculty Leave Report
        </button>
        <button 
          id="btn-report-meritlist"
          onClick={() => setReportSubTab('meritlist')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'meritlist' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <Sparkles size={16} /> Merit List
        </button>
        <button 
          id="btn-report-housemasterduties"
          onClick={() => setReportSubTab('housemasterduties')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'housemasterduties' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <Home size={16} className="text-indigo-600" /> House Master Duties
        </button>
        <button 
          id="btn-report-substituteclasses"
          onClick={() => setReportSubTab('substituteclasses')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'substituteclasses' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <RefreshCw size={16} className="text-emerald-600" /> Substitute Classes
        </button>
        <button 
          id="btn-report-promotions"
          onClick={() => setReportSubTab('promotions')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'promotions' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <Award size={16} className="text-violet-650" /> Promotion Eligibility Report
        </button>
        <button 
          id="btn-report-fallInReports"
          onClick={() => setReportSubTab('fallInReports')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold tracking-wide border-b-2 flex items-center gap-1.5 transition ${reportSubTab === 'fallInReports' ? 'border-indigo-700 text-indigo-955 bg-white font-black' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
        >
          <Shield size={16} className="text-rose-600 animate-pulse" /> Fall-in Roll Call Reports (Cadet Daily States)
        </button>
      </div>

      {/* FILTER CONTROLS & SCOPE MANAGER */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-150/85 shadow-xs space-y-4">
        
        {/* FALL-IN REPORTS CONTROLS */}
        {reportSubTab === 'fallInReports' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3 border-b border-neutral-100">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">Fall-in Roll Call Reports (Cadet Daily States)</span>
              <span className="text-[10px] text-slate-400 font-mono">Surveillance Periods: 4 active</span>
            </div>
            <p className="text-xs text-slate-500 font-medium">Official Cadet Daily States ledger reporting breakfast, sports, lights off, and PT/drill roll-calls. Click the "Save to PDF" floating button to print a formal consolidated certificate / ledger.</p>
          </div>
        )}

        {/* PROMOTION ELIGIBILITY REPORT CONTROLS */}
        {reportSubTab === 'promotions' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3 border-b border-neutral-100">
              <span className="text-xs font-bold text-violet-800 uppercase tracking-wider font-mono">Configure Promotion Eligibility Report</span>
              <span className="text-[10px] text-slate-400 font-mono">Threshold: Minimum 50% cumulative overall marks & 4 exams appeared</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">Class Level Filter</label>
                <select 
                  value={promoReportClass}
                  onChange={(e) => setPromoReportClass(e.target.value as any)}
                  className="w-full border border-neutral-200 p-2 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="all">All Classes</option>
                  <option value="8">Class 8</option>
                  <option value="9">Class 9</option>
                  <option value="10">Class 10</option>
                  <option value="11">Class 11</option>
                  <option value="12">Class 12</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">Section Stream Filter</label>
                <select 
                  value={promoReportSection}
                  onChange={(e) => setPromoReportSection(e.target.value as any)}
                  className="w-full border border-neutral-200 p-2 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="All">All Sections</option>
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">Eligibility Status Filter</label>
                <select 
                  value={promoReportEligibility}
                  onChange={(e) => setPromoReportEligibility(e.target.value as any)}
                  className="w-full border border-neutral-200 p-2 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="all">All Candidates</option>
                  <option value="eligible">Eligible for Promotion Only</option>
                  <option value="ineligible">Ineligible (Failed/Incomplete) Only</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* RESULT REPORTS CONTROLS */}
        {reportSubTab === 'results' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3 border-b border-neutral-100">
              <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider font-mono">Select Result Type Scope</span>
              <div className="flex bg-neutral-100 p-1 rounded-xl flex-wrap gap-1">
                <button 
                  onClick={() => setResScope('individual')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${resScope === 'individual' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Individual Result Card
                </button>
                <button 
                  onClick={() => setResScope('all-exams')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${resScope === 'all-exams' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  All Exams Combined Card
                </button>
                <button 
                  onClick={() => setResScope('class')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${resScope === 'class' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Class (section-wise)
                </button>
                <button 
                  onClick={() => setResScope('batch')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${resScope === 'batch' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Entry (Batch-wise)
                </button>
                <button 
                  onClick={() => setResScope('subject')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${resScope === 'subject' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Subject-wise standing
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              {resScope !== 'all-exams' ? (
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Assessment Code</label>
                  <select value={resExam} onChange={(e) => setResExam(e.target.value as ExamType)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600">
                    {['CP1', 'CP2', 'Midterm Examination', 'Pre-Board Examination'].map(ex => <option key={ex} value={ex}>{ex}</option>)}
                  </select>
                </div>
              ) : (
                <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-2.5 text-[11px] self-end h-[42px] flex items-center">
                  ⚡ All Examinations (CP1, Midterm, CP2, Pre-Board) are auto-aggregated.
                </div>
              )}

              {(resScope === 'individual' || resScope === 'all-exams') && (
                <>
                  <div className="sm:col-span-2">
                    <label className="block text-neutral-600 font-bold mb-1">Select Cadet</label>
                    <select value={resKit} onChange={(e) => setResKit(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600">
                      {cadets.map(c => {
                        const { classLevel, section } = getCadetClassAndSection(c, marks);
                        return (
                          <option key={c.kitNumber} value={c.kitNumber}>
                            Kit {c.kitNumber} - {c.fullName} (Class {classLevel}-{section})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div className="opacity-60 text-[11px] self-center pt-4 italic">
                    ℹ️ Select a cadet above to view/print their {resScope === 'all-exams' ? 'all examinations combined' : 'individual academic'} report card.
                  </div>
                </>
              )}

              {resScope === 'class' && (
                <>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Class Level</label>
                    <select value={resClass} onChange={(e) => setResClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600">
                      {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Section</label>
                    <select value={resSection} onChange={(e) => setResSection(e.target.value as SectionName | 'All')} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600">
                      <option value="All">All Sections</option>
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Highlight Course</label>
                    <select value={resSubject} onChange={(e) => setResSubject(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600">
                      {resSubjectsList.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                    </select>
                  </div>
                </>
              )}

              {resScope === 'subject' && (
                <>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Target Subject</label>
                    <select value={resSubject} onChange={(e) => setResSubject(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600">
                      {resSubjectsList.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Class Filter (Optional)</label>
                    <select value={resClass} onChange={(e) => setResClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600">
                      {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                  <div className="hidden md:block opacity-50 text-[11px] self-center pt-4">
                    📘 Course Lecturer: <span className="font-bold underline text-indigo-900">{subjectTeachers[resSubject] || "Unassigned"}</span>
                  </div>
                </>
              )}

              {resScope === 'batch' && (
                <>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Batch Year</label>
                    <select value={resBatch} onChange={(e) => setResBatch(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600">
                      {['All', ...Array.from({ length: 7 }, (_, i) => String(2022 + i))].map(b => (
                        <option key={b} value={b}>{b === 'All' ? 'All Batches' : `Batch ${b}`}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Entry Intake</label>
                    <select value={resEntry} onChange={(e) => setResEntry(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600">
                      {['All', ...Array.from({ length: 15 }, (_, i) => {
                        const num = i + 1;
                        const j = num % 10, k = num % 100;
                        let suffix = "th";
                        if (j === 1 && k !== 11) suffix = "st";
                        else if (j === 2 && k !== 12) suffix = "nd";
                        else if (j === 3 && k !== 13) suffix = "rd";
                        return `${num}${suffix} Entry`;
                      })].map(ent => (
                        <option key={ent} value={ent}>{ent === 'All' ? 'All Entries' : ent}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Highlight Course</label>
                    <select value={resSubject} onChange={(e) => setResSubject(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600">
                      {resSubjectsList.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                    </select>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* CADET LIST REPORTS CONTROLS */}
        {reportSubTab === 'lists' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3 border-b border-neutral-100">
              <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider font-mono">Select Cadet List Type Scope</span>
              <div className="flex bg-neutral-100 p-1 rounded-xl">
                <button 
                  onClick={() => setListScope('class')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${listScope === 'class' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Class-wise list
                </button>
                <button 
                  onClick={() => setListScope('subject')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${listScope === 'subject' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Subject-wise list
                </button>
                <button 
                  onClick={() => setListScope('batch')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${listScope === 'batch' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Batch / Entry-wise list
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              {listScope === 'class' && (
                <>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Target Class</label>
                    <select value={listClass} onChange={(e) => setListClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2.5 rounded-lg">
                      {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Target Section</label>
                    <select value={listSection} onChange={(e) => setListSection(e.target.value as SectionName | 'All')} className="w-full bg-neutral-50 border p-2.5 rounded-lg">
                      <option value="All">All Sections</option>
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Squad Batch Group Filter</label>
                    <select value={listBatch} onChange={(e) => setListBatch(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg">
                      {batches.map(b => <option key={b} value={b}>{b === 'All' ? 'All Batches' : b}</option>)}
                    </select>
                  </div>
                </>
              )}

              {listScope === 'subject' && (
                <>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Course Academic Subject</label>
                    <select value={listSubject} onChange={(e) => setListSubject(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg">
                      {listSubjectsList.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Focus Class</label>
                    <select value={listClass} onChange={(e) => setListClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2.5 rounded-lg">
                      {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                  <div className="self-center pt-4 pl-2 font-semibold text-neutral-500 text-[11px]">
                    👩‍🏫 Lecturer: <span className="text-indigo-900 underline font-bold">{subjectTeachers[listSubject]}</span>
                  </div>
                </>
              )}

              {listScope === 'batch' && (
                <>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Squad Batch Group</label>
                    <select value={listBatch} onChange={(e) => setListBatch(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg">
                      {batches.map(b => <option key={b} value={b}>{b === 'All' ? 'All Batches' : b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Admission Entry Session Year</label>
                    <select value={idCardEntryYear} onChange={(e) => setIdCardEntryYear(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg">
                      {entryYears.map(ey => <option key={ey} value={ey}>{ey === 'All' ? 'All Years' : `Entry Session ${ey}`}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-semibold text-neutral-600 mb-1">Active Class Level</label>
                    <select value={listClass} onChange={(e) => setListClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2.5 rounded-lg">
                      {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ATTENDANCE SHEET CONTROLS */}
        {reportSubTab === 'attendance' && (
          <div className="space-y-4">
            <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider font-mono block pb-2 border-b">Configure Attendance Sheet Muster parameters</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Class Level</label>
                <select value={attClass} onChange={(e) => setAttClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-650">
                  {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Section</label>
                <select value={attSection} onChange={(e) => setAttSection(e.target.value as SectionName)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-650">
                  {['A','B','C'].map(sec => <option key={sec} value={sec}>Section {sec}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Scope Assessment</label>
                <select value={attExam} onChange={(e) => setAttExam(e.target.value as ExamType)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-655">
                  {['CP1', 'CP2', 'Midterm Examination', 'Pre-Board Examination'].map(ex => <option key={ex} value={ex}>{ex}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Selected Subject</label>
                <select value={attSubject} onChange={(e) => setAttSubject(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg text-xs">
                  {attSubjectsList.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Exam Hall Center Desk</label>
                <input type="text" value={attRoom} onChange={(e) => setAttRoom(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-655" />
              </div>
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Designated Date</label>
                <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-655" />
              </div>
            </div>
          </div>
        )}

        {/* ID CARDS CONTROLS */}
        {reportSubTab === 'idcards' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3 border-b border-neutral-100">
              <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider font-mono">Select Badge Grouping Scope</span>
              <div className="flex bg-neutral-100 p-1 rounded-xl gap-1">
                <button 
                  onClick={() => setIdCardScope('class')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${idCardScope === 'class' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Class-wise
                </button>
                <button 
                  onClick={() => setIdCardScope('batch')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${idCardScope === 'batch' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Batch-wise
                </button>
                <button 
                  onClick={() => setIdCardScope('entry')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${idCardScope === 'entry' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Entry-wise
                </button>
                <button 
                  onClick={() => setIdCardScope('individual')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${idCardScope === 'individual' ? 'bg-indigo-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'}`}
                >
                  Individual
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              {idCardScope === 'class' && (
                <>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Target PVC Class</label>
                    <select value={idCardClass} onChange={(e) => setIdCardClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-650">
                      {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Section</label>
                    <select value={idCardSection} onChange={(e) => setIdCardSection(e.target.value as SectionName | 'All')} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-650">
                      <option value="All">All Sections</option>
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                    </select>
                  </div>
                  <div className="text-[10.5px] text-neutral-400 self-center pt-4 italic font-sans">
                    💡 High-fidelity pocket PVC template sizes ready.
                  </div>
                </>
              )}

              {idCardScope === 'batch' && (
                <>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Squadron Batch</label>
                    <select value={idCardBatch} onChange={(e) => setIdCardBatch(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-650">
                      {batches.map(b => <option key={b} value={b}>{b === 'All' ? 'All Batches' : b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-semibold mb-1">Class Filter (Optional)</label>
                    <select value={idCardClass} onChange={(e) => setIdCardClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-650">
                      {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                  <div className="text-[10.5px] text-neutral-400 self-center pt-4 italic font-sans flex text-neutral-450 leading-relaxed font-sans">
                    💡 Prints ID cards sorted by cadet Kit Number order.
                  </div>
                </>
              )}

              {idCardScope === 'entry' && (
                <>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Admission Session Year</label>
                    <select value={idCardEntryYear} onChange={(e) => setIdCardEntryYear(e.target.value)} className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-650">
                      {entryYears.map(ey => <option key={ey} value={ey}>{ey === 'All' ? 'All Years' : `Cohort ${ey}`}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-semibold mb-1">Class Filter (Optional)</label>
                    <select value={idCardClass} onChange={(e) => setIdCardClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2.5 rounded-lg">
                      {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                  <div className="text-[10.5px] text-neutral-400 self-center pt-4 italic font-sans leading-tight">
                    💡 Standard PVC cards with bar barcodes.
                  </div>
                </>
              )}

              {idCardScope === 'individual' && (
                <>
                  <div className="col-span-2">
                    <label className="block text-neutral-600 font-bold mb-1">Select Individual Cadet badge</label>
                    <select 
                      value={idCardSelectedKit} 
                      onChange={(e) => setIdCardSelectedKit(e.target.value)} 
                      className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-650 font-sans text-xs"
                    >
                      {cadets.map(c => {
                        const { classLevel, section } = getCadetClassAndSection(c, marks);
                        return (
                          <option key={c.kitNumber} value={c.kitNumber}>
                            Kit {c.kitNumber} — {c.fullName} (Class {classLevel}-{section})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div className="text-[10.5px] text-neutral-400 self-center pt-4 italic font-sans leading-tight">
                    💡 Target one cadet card directly to export in individual landscape/portrait dimensions.
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {reportSubTab === 'completerecord' && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">Select Student to Generate Academic & Analytical Profile</span>
                <p className="text-xs text-slate-500 mt-0.5">This printable file aggregates academic markings, parent info, local guardians, authorized visitors, family financials, physical developments, clinical history, and conduct logs.</p>
              </div>
            </div>

            {/* Scope selectors */}
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold font-mono uppercase text-slate-500 mr-2">Compilation Scope:</span>
              <button
                type="button"
                onClick={() => setCompleteRecordScope('individual')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${completeRecordScope === 'individual' ? 'bg-indigo-650 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
              >
                Individual Cadet
              </button>
              <button
                type="button"
                onClick={() => setCompleteRecordScope('class')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${completeRecordScope === 'class' ? 'bg-indigo-650 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
              >
                Class-wise (Section)
              </button>
              <button
                type="button"
                onClick={() => setCompleteRecordScope('entry')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${completeRecordScope === 'entry' ? 'bg-indigo-650 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
              >
                Entry-wise (Cohort)
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {completeRecordScope === 'individual' && (
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Select Cadet *</label>
                  <select
                    value={selectedRecordKit}
                    onChange={(e) => setSelectedRecordKit(e.target.value)}
                    className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="" disabled>-- Choose a cadet from college database --</option>
                    {cadets.map(c => {
                      const { classLevel, section } = getCadetClassAndSection(c, marks);
                      return (
                        <option key={c.kitNumber} value={c.kitNumber}>
                          Kit {c.kitNumber} — {c.fullName} (Class {classLevel}-{section})
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {completeRecordScope === 'class' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Class Level *</label>
                    <select
                      value={completeRecordClass}
                      onChange={(e) => setCompleteRecordClass(e.target.value as ClassLevel)}
                      className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none"
                    >
                      {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Section Name *</label>
                    <select
                      value={completeRecordSection}
                      onChange={(e) => setCompleteRecordSection(e.target.value as SectionName | 'All')}
                      className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none"
                    >
                      <option value="All">All Sections</option>
                      {['A','B','C'].map(sec => <option key={sec} value={sec}>Section {sec}</option>)}
                    </select>
                  </div>
                </>
              )}

              {completeRecordScope === 'entry' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Entry Cohort Year *</label>
                    <select
                      value={completeRecordEntryYear}
                      onChange={(e) => setCompleteRecordEntryYear(e.target.value)}
                      className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none"
                    >
                      {entryYears.map(ey => <option key={ey} value={ey}>{ey === 'All' ? 'All Intake Years' : `Cohort ${ey}`}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Batch / Squadron *</label>
                    <select
                      value={completeRecordBatch}
                      onChange={(e) => setCompleteRecordBatch(e.target.value)}
                      className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none"
                    >
                      {batches.map(b => <option key={b} value={b}>{b === 'All' ? 'All Squadrons' : b}</option>)}
                    </select>
                  </div>
                </>
              )}

              <div className="flex flex-col justify-end">
                <div className="text-[10.5px] text-slate-500 italic bg-amber-50/50 border border-amber-150 p-2.5 rounded-lg leading-tight">
                  {completeRecordScope === 'individual' && "💡 Option prints the permanent physical & academic dossier for the selected individual student."}
                  {completeRecordScope === 'class' && "💡 Bulk-prints complete permanent scholastic / administrative dossier pages sequenced by the specified Class and Section."}
                  {completeRecordScope === 'entry' && "💡 Unifies all physical development and terminal score card dossiers across the selected Admission Cohort."}
                </div>
              </div>
            </div>
          </div>
        )}

        {reportSubTab === 'workload' && (
          <div className="space-y-4" id="section-workload-controls">
            <div className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">Academic Faculty Workload & Course Allocation Analysis</span>
                <p className="text-xs text-slate-500 mt-0.5">Generates total teaching periods, active course allocations, and subject load distribution analysis per lecturer.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 font-mono">Department Filter</label>
                <select
                  value={workloadDept}
                  onChange={(e) => {
                    setWorkloadDept(e.target.value);
                    setWorkloadGenerated(false);
                  }}
                  className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none"
                >
                  <option value="All">All Departments</option>
                  <option value="Sciences">Sciences (Physics/Chemistry/Bio)</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Humanities">Humanities & Languages</option>
                  <option value="Computer Sciences">Computer Sciences</option>
                </select>
              </div>

              <div>
                <button
                  type="button"
                  id="btn-generate-workload-report"
                  onClick={() => setWorkloadGenerated(true)}
                  className="w-full bg-indigo-900 hover:bg-indigo-950 text-white text-xs font-bold tracking-wide py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer font-mono uppercase"
                >
                  <Sparkles size={14} /> Generate Workload Report
                </button>
              </div>

              <div className="text-[11px] text-slate-400 italic leading-tight">
                💡 Calculations are structured mathematically: Total periods/week, class allocations, and contact hours.
              </div>
            </div>
          </div>
        )}

        {reportSubTab === 'facultyleaves' && (
          <div className="space-y-4" id="section-facultyleaves-controls">
            <div className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">Faculty Leaves and Absence Accountability Ledger</span>
                <p className="text-xs text-slate-500 mt-0.5">Tracks absence leaves, categorization distributions, and sanctioning authorities across college staff.</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold font-mono uppercase text-slate-500 mr-2">Report Scope:</span>
              <button
                type="button"
                id="btn-facultyleaves-scope-all"
                onClick={() => {
                  setFacultyleavesScope('all');
                  setFacultyleavesGenerated(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${facultyleavesScope === 'all' ? 'bg-indigo-650 text-white shadow-xs font-black' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
              >
                All Faculty
              </button>
              <button
                type="button"
                id="btn-facultyleaves-scope-department"
                onClick={() => {
                  setFacultyleavesScope('department');
                  setFacultyleavesGenerated(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${facultyleavesScope === 'department' ? 'bg-indigo-650 text-white shadow-xs font-black' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
              >
                Departmental
              </button>
              <button
                type="button"
                id="btn-facultyleaves-scope-individual"
                onClick={() => {
                  setFacultyleavesScope('individual');
                  setFacultyleavesGenerated(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${facultyleavesScope === 'individual' ? 'bg-indigo-650 text-white shadow-xs font-black' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
              >
                Individual Instructor
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              {facultyleavesScope === 'department' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 font-mono">Department Name</label>
                  <select
                    value={facultyleavesDept}
                    onChange={(e) => {
                      setFacultyleavesDept(e.target.value);
                      setFacultyleavesGenerated(false);
                    }}
                    className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none"
                  >
                    <option value="All">All Departments</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="English">English</option>
                  </select>
                </div>
              )}

              {facultyleavesScope === 'individual' && (
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 font-mono">Select Instructor *</label>
                  <select
                    value={facultyleavesTeacherId}
                    onChange={(e) => {
                      setFacultyleavesTeacherId(e.target.value);
                      setFacultyleavesGenerated(false);
                    }}
                    className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none"
                  >
                    <option value="">-- Choose teacher from college database --</option>
                    {teachers.map(t => (
                      <option key={t.id} value={t.id}>{t.fullName} ({(t.assignedSubjects || []).join(', ')} — {t.designation || 'Lecturer'})</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <button
                  type="button"
                  id="btn-generate-leaves-report"
                  onClick={() => setFacultyleavesGenerated(true)}
                  className="w-full bg-indigo-900 hover:bg-indigo-950 text-white text-xs font-bold tracking-wide py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer font-mono uppercase"
                >
                  <Sparkles size={14} /> Generate Absence Report
                </button>
              </div>

              <div className="text-[11px] text-slate-450 italic leading-tight text-slate-450">
                💡 Tracks Casual, Sick, Earned, Official, and Parental leaves with approval trails.
              </div>
            </div>
          </div>
        )}

        {reportSubTab === 'meritlist' && (
          <div className="space-y-4" id="section-meritlist-controls">
            <div className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">Scholastic Merit List & Order of Excellency</span>
                <p className="text-xs text-slate-500 mt-0.5">Analyzes cumulative scores, calculating percentage achievements and ranking order among candidates.</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold font-mono uppercase text-slate-500 mr-2">Selection View:</span>
              <button
                type="button"
                id="btn-merit-scope-class"
                onClick={() => {
                  setMeritScope('class');
                  setMeritGenerated(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${meritScope === 'class' ? 'bg-indigo-650 text-white shadow-xs font-black' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
              >
                Class-wise (8-12)
              </button>
              <button
                type="button"
                id="btn-merit-scope-batch"
                onClick={() => {
                  setMeritScope('batch');
                  setMeritGenerated(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${meritScope === 'batch' ? 'bg-indigo-650 text-white shadow-xs font-black' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
              >
                Batch-wise (Cohort)
              </button>
              <button
                type="button"
                id="btn-merit-scope-all"
                onClick={() => {
                  setMeritScope('all');
                  setMeritGenerated(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${meritScope === 'all' ? 'bg-indigo-650 text-white shadow-xs font-black' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
              >
                All College
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end justify-between">
              {meritScope === 'class' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 font-mono">Class *</label>
                  <select
                    value={meritClass}
                    onChange={(e) => {
                      setMeritClass(e.target.value as ClassLevel);
                      setMeritGenerated(false);
                    }}
                    className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none"
                  >
                    {['8','9','10','11','12'].map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                  </select>
                </div>
              )}

              {meritScope === 'batch' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 font-mono font-mono mb-1.5">Batch *</label>
                  <select
                    value={meritBatch}
                    onChange={(e) => {
                      setMeritBatch(e.target.value);
                      setMeritGenerated(false);
                    }}
                    className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none"
                  >
                    {batches.map(b => <option key={b} value={b}>{b === 'All' ? 'All Batches' : b}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 font-mono">Show Top Count *</label>
                <select
                  value={meritLimit}
                  onChange={(e) => {
                    setMeritLimit(Number(e.target.value));
                    setMeritGenerated(false);
                  }}
                  className="w-full border border-slate-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none"
                >
                  <option value={5}>Top 5</option>
                  <option value={10}>Top 10</option>
                  <option value={20}>Top 20</option>
                  <option value={50}>Top 50</option>
                  <option value={100}>Top 100</option>
                </select>
              </div>

              <div>
                <button
                  type="button"
                  id="btn-calculate-merit-list"
                  onClick={() => setMeritGenerated(true)}
                  className="w-full bg-indigo-900 hover:bg-indigo-950 text-white text-xs font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer font-mono uppercase"
                >
                  <Sparkles size={14} /> Calculate Merit List
                </button>
              </div>
            </div>
          </div>
        )}

        {reportSubTab === 'certificates' && (
          <div className="space-y-4" id="section-certificates-controls">
            <div className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">Official Cadet Certificates Generator</span>
                <p className="text-xs text-slate-500 mt-0.5">Generate and customize Character, Provisional, or College Leaving Certificates for passing or relocating cadets.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Select Cadet</label>
                <select 
                  value={certKit} 
                  onChange={(e) => setCertKit(e.target.value)} 
                  className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600"
                >
                  {cadets.map(c => (
                    <option key={c.kitNumber} value={c.kitNumber}>
                      Kit {c.kitNumber} - {c.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-600 font-bold mb-1">Certificate Type</label>
                <select 
                  value={certType} 
                  onChange={(e) => setCertType(e.target.value as 'character' | 'provisional' | 'leaving')} 
                  className="w-full bg-neutral-50 border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600 font-bold text-indigo-900"
                >
                  <option value="character">Character & Conduct Certificate</option>
                  <option value="provisional">Provisional Board Certificate</option>
                  <option value="leaving">College Leaving Certificate (CLC)</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => {
                    const c = cadets.find(x => x.kitNumber === certKit) || cadets[0];
                    if (c) handlePrintCertificate(c);
                  }}
                  className="w-full bg-indigo-900 hover:bg-indigo-950 text-white font-bold text-xs py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer font-mono uppercase shadow-sm"
                >
                  <Award size={14} /> Generate & Print Certificate
                </button>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-neutral-200 mt-2 space-y-4 text-xs">
              <span className="font-bold text-indigo-955 text-xs block border-b pb-1.5 font-mono uppercase tracking-wider">Configure Certificate Custom Fields</span>
              
              {certType === 'character' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Conduct Standard</label>
                    <input 
                      type="text" 
                      value={charConduct} 
                      onChange={(e) => setCharConduct(e.target.value)} 
                      placeholder="e.g. Exemplary / Excellent" 
                      className="w-full bg-white border p-2 rounded-lg focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Sports & Extra Activities</label>
                    <input 
                      type="text" 
                      value={charSports} 
                      onChange={(e) => setCharSports(e.target.value)} 
                      placeholder="e.g. Captain of Basketball / Athlete" 
                      className="w-full bg-white border p-2 rounded-lg focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Moral Character</label>
                    <input 
                      type="text" 
                      value={charMoral} 
                      onChange={(e) => setCharMoral(e.target.value)} 
                      placeholder="e.g. Outstanding honesty and discipline" 
                      className="w-full bg-white border p-2 rounded-lg focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                </div>
              )}

              {certType === 'provisional' && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Examination Title</label>
                    <input 
                      type="text" 
                      value={provExam} 
                      onChange={(e) => setProvExam(e.target.value)} 
                      placeholder="e.g. Secondary School Certificate (SSC)" 
                      className="w-full bg-white border p-2 rounded-lg focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Board Roll Number</label>
                    <input 
                      type="text" 
                      value={provRollNo} 
                      onChange={(e) => setProvRollNo(e.target.value)} 
                      placeholder="e.g. 871239" 
                      className="w-full bg-white border p-2 rounded-lg focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Passing Year</label>
                    <input 
                      type="text" 
                      value={provYear} 
                      onChange={(e) => setProvYear(e.target.value)} 
                      placeholder="e.g. 2026" 
                      className="w-full bg-white border p-2 rounded-lg focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Grade or Marks Obtained</label>
                    <input 
                      type="text" 
                      value={provGrade} 
                      onChange={(e) => setProvGrade(e.target.value)} 
                      placeholder="e.g. A+ (1012 / 1100)" 
                      className="w-full bg-white border p-2 rounded-lg focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                </div>
              )}

              {certType === 'leaving' && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Leaving Reason</label>
                    <input 
                      type="text" 
                      value={leaveReason} 
                      onChange={(e) => setLeaveReason(e.target.value)} 
                      placeholder="e.g. Passed Matriculation / Relocation" 
                      className="w-full bg-white border p-2 rounded-lg focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Date of Leaving</label>
                    <input 
                      type="date" 
                      value={leaveDate} 
                      onChange={(e) => setLeaveDate(e.target.value)} 
                      className="w-full bg-white border p-2 rounded-lg font-mono focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Class Left</label>
                    <input 
                      type="text" 
                      value={leaveClass} 
                      onChange={(e) => setLeaveClass(e.target.value)} 
                      placeholder="e.g. Class 10" 
                      className="w-full bg-white border p-2 rounded-lg focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-600 font-bold mb-1">Financial Clearance</label>
                    <select 
                      value={leaveDuesClear} 
                      onChange={(e) => setLeaveDuesClear(e.target.value)} 
                      className="w-full bg-white border p-2 rounded-lg focus:ring-1 focus:ring-indigo-650"
                    >
                      <option value="All college dues have been cleared. font-sans">All dues clear</option>
                      <option value="Dues cleared up to date of discharge. font-sans">Cleared up to date</option>
                      <option value="Cleared except outstanding security deposit refunds. font-sans font-sans">Security refund pending</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {reportSubTab === 'housemasterduties' && (
          <div className="space-y-4" id="section-housemasterduties-controls">
            <div className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">House Master Duties Allocation Report</span>
                <p className="text-xs text-slate-500 mt-0.5">Displays a comprehensive list of all faculty members currently assigned or previously designated as House Masters across boarding houses.</p>
              </div>
            </div>
          </div>
        )}

        {reportSubTab === 'substituteclasses' && (
          <div className="space-y-4" id="section-substituteclasses-controls">
            <div className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">Substitute Class Coverage Report</span>
                <p className="text-xs text-slate-500 mt-0.5">Chronicles all substitute class allocations, listing absent teachers, assigned coverage instructors, subjects, and coverage status.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* RENDER DYNAMIC REPORT VIEWS */}

      {/* Quick Export Companion Strip */}
      <div className="bg-slate-50 border border-slate-250 p-4 rounded-xl flex flex-col md:flex-row justify-between items-center gap-3 text-xs shadow-2xs print:hidden">
        <div className="flex items-center gap-2 text-slate-600">
          <Sparkles size={14} className="text-amber-500 fill-amber-300" />
          <span>Active selection compiled & styled. Generate formal and certified copies of college documents.</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-1">Download Format:</span>
          <button 
            onClick={handleDownloadPDF} 
            className="bg-red-50 hover:bg-red-100 text-red-750 border border-red-200 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
          >
            <FileText size={13} /> Download PDF
          </button>
          <button 
            onClick={handleExportExcel} 
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-755 border border-emerald-200 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
          >
            <ArrowDownToLine size={13} /> Download Excel Sheet
          </button>
          <button 
            onClick={handleExportWord} 
            className="bg-sky-50 hover:bg-sky-100 text-sky-755 border border-sky-200 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
          >
            <CheckSquare size={13} /> Download Word Doc
          </button>
        </div>
      </div>

      {/* --- 1. RESULTS TRASCRIPT MODULE --- */}
      {reportSubTab === 'results' && (
        <div className="space-y-6">
          
          {/* STATS TILES FOR SCOPES */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-neutral-150/80 text-xs shadow-2xs space-y-1">
              <span className="text-neutral-400 block font-semibold uppercase tracking-wider font-mono text-[9px]">Scope Target</span>
              <p className="text-sm font-bold text-neutral-850 truncate">
                {(resScope === 'individual' || resScope === 'all-exams') && (cadets.find(c => c.kitNumber === resKit)?.fullName || `Kit ${resKit}`)}
                {resScope === 'class' && `Class ${resClass} (Sec ${resSection})`}
                {resScope === 'subject' && `${resSubject}`}
                {resScope === 'batch' && `Batch ${resBatch} (Entry ${resEntry})`}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-neutral-150/80 text-xs shadow-2xs space-y-1">
              <span className="text-neutral-400 block font-semibold uppercase tracking-wider font-mono text-[9px]">
                {(resScope === 'individual' || resScope === 'all-exams') ? "Total Subjects" : "Total Students"}
              </span>
              <p className="text-2xl font-black text-indigo-955 font-mono">
                {(resScope === 'individual' || resScope === 'all-exams') ? (() => {
                  const c = cadets.find(x => x.kitNumber === resKit) || cadets[0];
                  if (!c) return 0;
                  const { classLevel } = getCadetClassAndSection(c, marks);
                  return (classSubjectsMap[classLevel] || []).length;
                })() : cadets.filter(c => {
                  const { classLevel, section } = getCadetClassAndSection(c, marks);
                  const classMatch = resScope === 'subject' ? true : classLevel === resClass;
                  const secMatch = (resScope !== 'class' || resSection === 'All') ? true : section === resSection;
                  const batchMatch = (resScope !== 'batch' || resBatch === 'All') ? true : c.batch.includes(resBatch);
                  const entryMatch = (resScope !== 'batch' || resEntry === 'All') ? true : c.entry === resEntry || c.fullName.includes(resEntry); // flexible match
                  return classMatch && secMatch && batchMatch && entryMatch;
                }).length}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-neutral-150/80 text-xs shadow-2xs space-y-1">
              <span className="text-neutral-400 block font-semibold uppercase tracking-wider font-mono text-[9px]">
                {(resScope === 'individual' || resScope === 'all-exams') ? "Obtained / Total Marks" : "Class Score Average"}
              </span>
              <p className="text-2xl font-black text-indigo-700 font-mono">
                {(resScope === 'individual' || resScope === 'all-exams') ? (() => {
                  const c = cadets.find(x => x.kitNumber === resKit) || cadets[0];
                  if (!c) return '--';
                  const { classLevel } = getCadetClassAndSection(c, marks);
                  const subs = classSubjectsMap[classLevel] || [];
                  let obtainedSum = 0;
                  let totalSum = 0;
                  const examsToSum: ExamType[] = resScope === 'all-exams'
                    ? ['CP1', 'Midterm Examination', 'CP2', 'Pre-Board Examination']
                    : [resExam];
                  examsToSum.forEach(ex => {
                    subs.forEach(s => {
                      const sc = getCadetMarksAndRemarks(c.kitNumber, ex, s);
                      if (sc) {
                        obtainedSum += sc.obtained;
                        totalSum += sc.total;
                      }
                    });
                  });
                  return totalSum > 0 ? `${obtainedSum}/${totalSum}` : '--';
                })() : (() => {
                  let totalSum = 0;
                  let counted = 0;
                  cadets.forEach(c => {
                    const { classLevel, section } = getCadetClassAndSection(c, marks);
                    if (resScope === 'class' && classLevel !== resClass) return;
                    if (resScope === 'class' && resSection !== 'All' && section !== resSection) return;
                    if (resScope === 'batch' && resBatch !== 'All' && !c.batch.includes(resBatch)) return;
                    
                    const score = getCadetMarksAndRemarks(c.kitNumber, resExam, resSubject);
                    if (score) {
                      totalSum += score.obtained;
                      counted++;
                    }
                  });
                  return counted > 0 ? `${Math.round(totalSum / counted)}%` : '--';
                })()}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-neutral-150/80 text-xs shadow-2xs space-y-1">
              <span className="text-neutral-400 block font-semibold uppercase tracking-wider font-mono text-[9px]">
                {(resScope === 'individual' || resScope === 'all-exams') ? "Overall Percentage" : "Session Passed Ratio"}
              </span>
              <p className="text-2xl font-black text-emerald-700 font-mono">
                {(resScope === 'individual' || resScope === 'all-exams') ? (() => {
                  const c = cadets.find(x => x.kitNumber === resKit) || cadets[0];
                  if (!c) return '--';
                  const { classLevel } = getCadetClassAndSection(c, marks);
                  const subs = classSubjectsMap[classLevel] || [];
                  let obtainedSum = 0;
                  let totalSum = 0;
                  const examsToSum: ExamType[] = resScope === 'all-exams'
                    ? ['CP1', 'Midterm Examination', 'CP2', 'Pre-Board Examination']
                    : [resExam];
                  examsToSum.forEach(ex => {
                    subs.forEach(s => {
                      const sc = getCadetMarksAndRemarks(c.kitNumber, ex, s);
                      if (sc) {
                        obtainedSum += sc.obtained;
                        totalSum += sc.total;
                      }
                    });
                  });
                  return totalSum > 0 ? `${Math.round((obtainedSum / totalSum) * 100)}%` : '--';
                })() : (() => {
                  let countPass = 0;
                  let countTotal = 0;
                  cadets.forEach(c => {
                    const { classLevel, section } = getCadetClassAndSection(c, marks);
                    if (resScope === 'class' && classLevel !== resClass) return;
                    if (resScope === 'class' && resSection !== 'All' && section !== resSection) return;
                    if (resScope === 'batch' && resBatch !== 'All' && !c.batch.includes(resBatch)) return;

                    const score = getCadetMarksAndRemarks(c.kitNumber, resExam, resSubject);
                    if (score) {
                      countTotal++;
                      if (score.obtained >= 50) countPass++;
                    }
                  });
                  return countTotal > 0 ? `${Math.round((countPass / countTotal) * 100)}%` : '100%';
                })()}
              </p>
            </div>
          </div>

          {/* RESULTS LEDGERS */}
          {resScope === 'all-exams' && (() => {
            const cdt = cadets.find(c => c.kitNumber === resKit) || cadets[0];
            if (!cdt) {
              return (
                <div className="bg-white p-12 text-center text-neutral-450 italic rounded-2xl border">
                  No cadets registered. Add cadets in Cadet Management to view report cards.
                </div>
              );
            }

            const { classLevel, section } = getCadetClassAndSection(cdt, marks);
            const subs = classSubjectsMap[classLevel] || [];
            const exams = ['CP1', 'Midterm Examination', 'CP2', 'Pre-Board Examination'];

            let grandObtained = 0;
            let grandMax = 0;

            const rowsData = subs.map(sub => {
              let subObtained = 0;
              let subMax = 0;
              const scores = exams.map(ex => {
                const sc = getCadetMarksAndRemarks(cdt.kitNumber, ex as ExamType, sub);
                if (sc) {
                  subObtained += sc.obtained;
                  subMax += sc.total;
                  grandObtained += sc.obtained;
                  grandMax += sc.total;
                }
                return sc;
              });

              const pct = subMax > 0 ? Math.round((subObtained / subMax) * 100) : 0;
              let grade = "F";
              if (pct >= 90) grade = "A+";
              else if (pct >= 80) grade = "A";
              else if (pct >= 70) grade = "B";
              else if (pct >= 60) grade = "C";
              else if (pct >= 50) grade = "D";

              return { sub, scores, subObtained, subMax, pct, grade };
            });

            const overallPct = grandMax > 0 ? Math.round((grandObtained / grandMax) * 100) : 0;
            let overallGrade = "F";
            if (overallPct >= 90) overallGrade = "A+";
            else if (overallPct >= 80) overallGrade = "A";
            else if (overallPct >= 70) overallGrade = "B";
            else if (overallPct >= 60) overallGrade = "C";
            else if (overallPct >= 50) overallGrade = "D";

            const executePDFGenerate = () => {
              downloadAllExamsTranscriptPDF(cdt);
            };

            return (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-neutral-200 p-8 shadow-sm space-y-6 max-w-4xl mx-auto relative overflow-hidden">
                  {/* Decorative Ribbon/Header */}
                  <div className="absolute top-0 left-0 right-0 h-2.5 bg-indigo-900"></div>

                  {/* Download PDF button inside the transcript view (within the borders) */}
                  <div className="absolute top-4 right-4 z-10">
                    <button
                      id="download-pdf-all-exams-btn"
                      onClick={executePDFGenerate}
                      className="bg-indigo-900 hover:bg-indigo-955 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-md transition cursor-pointer"
                    >
                      <Download size={14} />
                      <span>Download PDF</span>
                    </button>
                  </div>

                  {/* Collage Header Crest */}
                  <div className="text-center space-y-2 pt-2">
                    <h2 className="text-2xl font-black text-indigo-955 uppercase tracking-wide font-serif">Garrison Girls Cadet College</h2>
                    {/* Removed assessment authority subtitle per user request */}
                    <div className="inline-flex items-center gap-2 bg-indigo-955 text-white font-mono font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
                      ★ Cumulative Multi-Term Assessment Card ★
                    </div>
                  </div>

                  <hr className="border-neutral-150" />

                  {/* Profile Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 text-xs text-neutral-700">
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Cadet Name:</span>
                      <span className="font-bold text-neutral-900">{cdt.fullName}</span>
                    </div>
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Father's Name:</span>
                      <span className="font-semibold text-neutral-900">{cdt.parentInfo.fatherName}</span>
                    </div>
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Class :</span>
                      <span className="font-bold text-neutral-900">{classLevel.replace(/class\s+/gi, '').trim()}</span>
                    </div>
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Section:</span>
                      <span className="font-bold text-neutral-900">{section.replace(/section\s+/gi, '').trim()}</span>
                    </div>
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Kit Number:</span>
                      <span className="font-mono font-black text-indigo-900">{cdt.kitNumber.replace(/kit\s*-\s*/gi, '').trim()}</span>
                    </div>
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Batch :</span>
                      <span className="font-semibold text-neutral-900">
                        {cdt.batch
                          .replace(/batch\s+/gi, '')
                          .replace(/-\s*class\s*\d+/gi, '')
                          .replace(/class\s*\d+/gi, '')
                          .replace(/-\s*class\s*[a-zA-Z0-9]+/gi, '')
                          .replace(/class\s*[a-zA-Z0-9]+/gi, '')
                          .trim()}
                      </span>
                    </div>
                  </div>

                  {/* Course Performance Table */}
                  <div className="border border-neutral-200 rounded-2xl overflow-hidden mt-6">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-200 text-[10.5px] font-mono uppercase text-neutral-500">
                          <th className="p-3 text-left">Subject Units</th>
                          <th className="p-3 text-center">CP1 (25)</th>
                          <th className="p-3 text-center">Midterm (100)</th>
                          <th className="p-3 text-center">CP2 (25)</th>
                          <th className="p-3 text-center">Pre-Board (100)</th>
                          <th className="p-3 text-center bg-indigo-50/20">Cum. %</th>
                          <th className="p-3 text-center">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-150 text-neutral-700">
                        {rowsData.map((item, idx) => (
                          <tr key={idx} className="hover:bg-neutral-50/40">
                            <td className="p-3 font-semibold text-neutral-850">{item.sub}</td>
                            {item.scores.map((score, scoreIdx) => (
                              <td key={scoreIdx} className="p-3 text-center font-mono">
                                {score ? (
                                  <div>
                                    <span className="font-bold text-neutral-800">{score.obtained}</span>
                                  </div>
                                ) : (
                                  <span className="text-neutral-300 italic">--</span>
                                )}
                              </td>
                            ))}
                            <td className="p-3 text-center font-mono font-bold bg-indigo-50/20 text-neutral-800">{item.pct}%</td>
                            <td className={`p-3 text-center font-bold ${item.pct >= 50 ? 'text-emerald-700' : 'text-rose-700'}`}>{item.grade}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Summary Cards Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                    <div className="bg-neutral-50 border border-neutral-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider font-mono">Aggregated Score</span>
                      <p className="text-base font-black text-indigo-955 font-mono">{grandObtained} / {grandMax}</p>
                    </div>
                    <div className="bg-neutral-50 border border-neutral-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider font-mono">Aggregate Ratio</span>
                      <p className="text-base font-black text-indigo-955 font-mono">{overallPct}%</p>
                    </div>
                    <div className="bg-neutral-50 border border-neutral-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider font-mono">Scholastic Grade</span>
                      <p className={`text-base font-black font-mono ${overallPct >= 50 ? 'text-emerald-700' : 'text-rose-700'}`}>{overallGrade}</p>
                    </div>
                  </div>

                  {/* Certification / Signatures Row */}
                  <div className="flex justify-between items-center pt-8 text-[10px] text-neutral-400 font-mono uppercase tracking-wider">
                    <div className="text-center border-t border-dashed w-32 pt-1.5">Class Advisor</div>
                    <div className="text-center border-t border-dashed w-36 pt-1.5">Exam Controller</div>
                    <div className="text-center border-t border-dashed w-32 pt-1.5">Commandant</div>
                  </div>
                </div>
              </div>
            );
          })()}

          {resScope === 'individual' && (() => {
            const cdt = cadets.find(c => c.kitNumber === resKit) || cadets[0];
            if (!cdt) {
              return (
                <div className="bg-white p-12 text-center text-neutral-450 italic rounded-2xl border">
                  No cadets registered. Add cadets in Cadet Management to view report cards.
                </div>
              );
            }

            const { classLevel, section } = getCadetClassAndSection(cdt, marks);
            const subs = classSubjectsMap[classLevel] || [];
            
            // Calculate totals
            let totalObtained = 0;
            let totalMax = 0;
            const subjectsScores = subs.map(sub => {
              const score = getCadetMarksAndRemarks(cdt.kitNumber, resExam, sub);
              const obt = score ? score.obtained : 0;
              const tot = score ? score.total : 100;
              const pct = Math.round((obt / tot) * 100);
              const passed = obt >= 50;
              totalObtained += obt;
              totalMax += tot;
              
              let grade = "F";
              if (pct >= 90) grade = "A+";
              else if (pct >= 80) grade = "A";
              else if (pct >= 70) grade = "B";
              else if (pct >= 60) grade = "C";
              else if (pct >= 50) grade = "D";

              return { sub, score, obt, tot, pct, passed, grade };
            });

            const overallPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
            const { rank, totalStudents } = getCadetClassRank(cdt.kitNumber, resExam);
            
            let overallGrade = "F";
            if (overallPct >= 90) overallGrade = "A+";
            else if (overallPct >= 80) overallGrade = "A";
            else if (overallPct >= 70) overallGrade = "B";
            else if (overallPct >= 60) overallGrade = "C";
            else if (overallPct >= 50) overallGrade = "D";

            const executePDFGenerate = () => {
              downloadIndividualTranscriptPDF(cdt);
            };

            return (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-neutral-200 p-8 shadow-sm space-y-6 max-w-4xl mx-auto relative overflow-hidden">
                  {/* Decorative Ribbon/Header */}
                  <div className="absolute top-0 left-0 right-0 h-2.5 bg-indigo-900"></div>

                  {/* Download PDF button inside the transcript view (within the borders) */}
                  <div className="absolute top-4 right-4 z-10">
                    <button
                      id="download-pdf-transcript-btn"
                      onClick={executePDFGenerate}
                      className="bg-indigo-900 hover:bg-indigo-955 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-md transition cursor-pointer"
                    >
                      <Download size={14} />
                      <span>Download PDF</span>
                    </button>
                  </div>

                  {/* Collage Header Crest */}
                  <div className="text-center space-y-2 pt-2">
                    <h2 className="text-2xl font-black text-indigo-950 uppercase tracking-wide font-serif">Garrison Girls Cadet College</h2>
                    {/* Removed assessment authority subtitle per user request */}
                    <div className="inline-flex items-center gap-2 bg-indigo-950 text-white font-mono font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
                      ★ Official Academic Record Transcript ★
                    </div>
                  </div>

                  <hr className="border-neutral-150" />

                  {/* Profile Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 text-xs text-neutral-700">
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Cadet Name:</span>
                      <span className="font-bold text-neutral-900">{cdt.fullName}</span>
                    </div>
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Father's Name:</span>
                      <span className="font-semibold text-neutral-900">{cdt.parentInfo.fatherName}</span>
                    </div>
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Class :</span>
                      <span className="font-bold text-neutral-900">{classLevel.replace(/class\s+/gi, '').trim()}</span>
                    </div>
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Section:</span>
                      <span className="font-bold text-neutral-900">{section.replace(/section\s+/gi, '').trim()}</span>
                    </div>
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Kit Number:</span>
                      <span className="font-mono font-black text-indigo-900">{cdt.kitNumber.replace(/kit\s*-\s*/gi, '').trim()}</span>
                    </div>
                    <div className="flex pb-1.5 border-b border-dashed border-neutral-150">
                      <span className="w-28 font-bold uppercase text-[10px] text-neutral-400 tracking-wider">Batch :</span>
                      <span className="font-semibold text-neutral-900">
                        {cdt.batch
                          .replace(/batch\s+/gi, '')
                          .replace(/-\s*class\s*\d+/gi, '')
                          .replace(/class\s*\d+/gi, '')
                          .replace(/-\s*class\s*[a-zA-Z0-9]+/gi, '')
                          .replace(/class\s*[a-zA-Z0-9]+/gi, '')
                          .trim()}
                      </span>
                    </div>
                  </div>

                  {/* Course Performance Table */}
                  <div className="border border-neutral-200 rounded-2xl overflow-hidden mt-6">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-200 text-[10.5px] font-mono uppercase text-neutral-500">
                          <th className="p-3 text-left">Subject Units</th>
                          <th className="p-3 text-center">Max Marks</th>
                          <th className="p-3 text-center">Min Pass</th>
                          <th className="p-3 text-center bg-indigo-50/20">Obtained</th>
                          <th className="p-3 text-center">Percentage</th>
                          <th className="p-3 text-center">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-150 text-neutral-700">
                        {subjectsScores.map((item, idx) => (
                          <tr key={idx} className="hover:bg-neutral-50/40">
                            <td className="p-3 font-semibold text-neutral-850">{item.sub}</td>
                            <td className="p-3 text-center font-mono text-neutral-500">{item.tot}</td>
                            <td className="p-3 text-center font-mono text-neutral-400">50</td>
                            <td className={`p-3 text-center font-mono font-bold ${item.passed ? 'text-neutral-900 bg-indigo-50/10' : 'text-rose-700'}`}>
                              {item.score ? item.obt : '--'}
                            </td>
                            <td className="p-3 text-center font-mono text-neutral-600">{item.score ? `${item.pct}%` : '--'}</td>
                            <td className={`p-3 text-center font-bold ${item.passed ? 'text-emerald-700' : 'text-rose-700'}`}>{item.grade}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Summary Cards Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                    <div className="bg-neutral-50 border border-neutral-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider font-mono">Aggregated Score</span>
                      <p className="text-base font-black text-indigo-955 font-mono">{totalObtained} / {totalMax}</p>
                    </div>
                    <div className="bg-neutral-50 border border-neutral-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider font-mono">Aggregate Ratio</span>
                      <p className="text-base font-black text-indigo-955 font-mono">{overallPct}%</p>
                    </div>
                    <div className="bg-neutral-50 border border-neutral-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider font-mono">Scholastic Grade</span>
                      <p className={`text-base font-black font-mono ${overallPct >= 50 ? 'text-emerald-700' : 'text-rose-700'}`}>{overallGrade}</p>
                    </div>
                    <div className="bg-neutral-50 border border-neutral-150 p-3.5 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider font-mono">Class Rank Position</span>
                      <p className="text-base font-black text-indigo-900 font-mono">Rank #{rank} / {totalStudents}</p>
                    </div>
                  </div>

                  {/* Certification / Signatures Row */}
                  <div className="flex justify-between items-center pt-8 text-[10px] text-neutral-400 font-mono uppercase tracking-wider">
                    <div className="text-center border-t border-dashed w-32 pt-1.5">Class Advisor</div>
                    <div className="text-center border-t border-dashed w-36 pt-1.5">Exam Controller</div>
                    <div className="text-center border-t border-dashed w-32 pt-1.5">Commandant</div>
                  </div>
                </div>
              </div>
            );
          })()}

          {resScope === 'class' && (
            <div className="bg-white rounded-2xl border border-neutral-150 shadow-xs overflow-hidden">
              <div className="bg-neutral-50/50 border-b p-4.5 text-xs font-mono text-neutral-650 uppercase tracking-widest flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <span className="font-bold flex items-center gap-1.5 text-indigo-955">
                  <Award size={14} className="text-indigo-700" /> CLASS-WISE EXAMINATION CUMULATIVE GRADE LEDGER
                </span>
                <span className="font-semibold text-neutral-400">Session: {resExam} (Class {resClass}-{resSection})</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-sans text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-neutral-50 text-neutral-500 font-mono text-[10.5px] uppercase border-b border-neutral-100">
                      <th className="p-3 bg-neutral-50/60 font-black">KIT NUMBER</th>
                      <th className="p-3">FULL NAME</th>
                      <th className="p-3 text-center">SEC</th>
                      {(classSubjectsMap[resClass] || ['English Literature', 'Physics', 'Chemistry', 'Mathematics']).map(sub => (
                        <th key={sub} className="p-3 text-center text-indigo-950 font-black bg-indigo-50/40">{sub}</th>
                      ))}
                      <th className="p-3 text-center font-bold bg-neutral-105">TOTAL Marks</th>
                      <th className="p-3 text-center font-bold bg-neutral-105">AGGREGATE%</th>
                      <th className="p-3 text-right">sanction status</th>
                      <th className="p-3 text-center">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-xs text-neutral-700 font-medium">
                    {cadets.filter(c => {
                      const { classLevel, section } = getCadetClassAndSection(c, marks);
                      const classMatch = classLevel === resClass;
                      const secMatch = resSection === 'All' ? true : section === resSection;
                      return classMatch && secMatch;
                    }).map(cdt => {
                      const classSubs = classSubjectsMap[resClass] || ['English Literature', 'Physics', 'Chemistry', 'Mathematics'];
                      const scores = classSubs.map(subName => getCadetMarksAndRemarks(cdt.kitNumber, resExam, subName));
                      const { section } = getCadetClassAndSection(cdt, marks);

                      const arrayScores = scores.filter(v => v !== null) as {obtained: number, total: number}[];
                      const sumObtained = arrayScores.reduce((acc, current) => acc + current.obtained, 0);
                      const sumTotal = arrayScores.reduce((acc, current) => acc + current.total, 0);

                      const aggregatePct = sumTotal > 0 ? Math.round((sumObtained / sumTotal) * 100) : null;
                      const hasMockIndicator = scores.some(s => s?.isMock);

                      return (
                        <tr key={cdt.kitNumber} className="hover:bg-neutral-50/50">
                          <td className="p-3 font-mono font-bold text-indigo-955">Kit {cdt.kitNumber}</td>
                          <td className="p-3 font-bold text-neutral-900 flex items-center gap-1">
                            {cdt.fullName}
                            {hasMockIndicator && <span className="text-[9px] bg-neutral-100 text-neutral-500 font-mono scale-90 rounded px-1">Draft Sample</span>}
                          </td>
                          <td className="p-3 text-center font-mono font-bold text-neutral-500">{section}</td>
                          {scores.map((score, sIdx) => (
                            <td key={sIdx} className="p-3 text-center font-mono font-semibold">{score ? `${score.obtained}` : '--'}</td>
                          ))}
                          <td className="p-3 text-center font-mono font-bold bg-neutral-50/40">{sumTotal > 0 ? `${sumObtained}/${sumTotal}` : '--'}</td>
                          <td className="p-3 text-center bg-neutral-50/40">
                            {aggregatePct !== null ? (
                              <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${aggregatePct >= 50 ? 'bg-indigo-50 text-indigo-900 border border-indigo-150' : 'bg-rose-50 text-rose-800'}`}>
                                {aggregatePct}%
                              </span>
                            ) : '-'}
                          </td>
                          <td className="p-3 text-right text-xs">
                            {aggregatePct !== null ? (
                              aggregatePct >= 80 ? (
                                <span className="text-emerald-700 font-bold font-mono text-[10px] uppercase bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">Distinction Class-A</span>
                              ) : aggregatePct >= 50 ? (
                                <span className="text-indigo-800 font-bold font-mono text-[10px] uppercase bg-indigo-50 px-1.5 py-0.5 rounded">Passed Core</span>
                              ) : (
                                <span className="text-rose-600 font-black font-mono text-[10px] uppercase bg-rose-50 px-1.5 py-0.5 rounded">Unsatisfactory F</span>
                              )
                            ) : '--'}
                          </td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => {
                                setResKit(cdt.kitNumber);
                                setResScope('individual');
                              }}
                              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-950 font-bold text-[10.5px] px-2.5 py-1 rounded-lg border border-indigo-150 transition cursor-pointer"
                            >
                              👁️ View Transcript
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {resScope === 'subject' && (
            <div className="bg-white rounded-2xl border border-neutral-150 shadow-xs overflow-hidden">
              <div className="bg-neutral-50/50 border-b p-4.5 text-xs font-mono text-neutral-660 uppercase tracking-widest flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <span className="font-bold flex items-center gap-1.5 text-indigo-955">
                  <FileText size={14} className="text-indigo-700" /> SUBJECT-WISE STANDING RANK SHEET
                </span>
                <span className="font-bold">Subject: <span className="text-indigo-950 underline">{resSubject}</span> (Class {resClass})</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-sans text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-neutral-50 text-neutral-500 font-mono text-[10.5px] uppercase border-b border-neutral-100">
                      <th className="p-3 bg-neutral-50/60 text-center w-16">RANK</th>
                      <th className="p-3">KIT NUMBER</th>
                      <th className="p-3">CADET FULL NAME</th>
                      <th className="p-3 text-center">CLASS SECTION</th>
                      <th className="p-3 text-center bg-indigo-50/30 font-black text-indigo-950">OBTAINED MARKS</th>
                      <th className="p-3 text-center">PERCENTAGE</th>
                      <th className="p-3">sanction Remarks / Notes</th>
                      <th className="p-3 text-right">grading status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-xs text-neutral-700 font-medium">
                    {(() => {
                      const targets = cadets.filter(c => {
                        const { classLevel } = getCadetClassAndSection(c, marks);
                        return classLevel === resClass;
                      }).map(cdt => {
                        const scoreObj = getCadetMarksAndRemarks(cdt.kitNumber, resExam, resSubject);
                        const { section } = getCadetClassAndSection(cdt, marks);
                        return { cdt, scoreObj, section };
                      })
                      .filter(item => item.scoreObj !== null)
                      .sort((a,b) => (b.scoreObj?.obtained || 0) - (a.scoreObj?.obtained || 0));

                      if (targets.length === 0) {
                        return (
                          <tr>
                            <td colSpan={8} className="p-10 text-center italic text-neutral-400">
                              No records found matching target subject and class level. Enable "Sample Data" at the top banner to generate real-time metrics previews.
                            </td>
                          </tr>
                        );
                      }

                      return targets.map((item, index) => {
                        const passed = item.scoreObj!.obtained >= 50;
                        const scorePct = Math.round((item.scoreObj!.obtained / item.scoreObj!.total) * 100);

                        return (
                          <tr key={item.cdt.kitNumber} className="hover:bg-neutral-50/50">
                            <td className="p-3 text-center font-mono font-bold text-neutral-400">#{index+1}</td>
                            <td className="p-3 font-mono font-bold text-indigo-950">Kit {item.cdt.kitNumber}</td>
                            <td className="p-3 font-bold text-neutral-900">{item.cdt.fullName}</td>
                            <td className="p-3 text-center font-sans font-bold text-neutral-550">{resClass}-{item.section}</td>
                            <td className="p-3 text-center font-mono font-bold text-[#111] bg-indigo-50/20">{item.scoreObj!.obtained} / {item.scoreObj!.total}</td>
                            <td className="p-3 text-center font-mono font-bold text-indigo-850">{scorePct}%</td>
                            <td className="p-3 text-neutral-550 italic max-w-xs truncate">{item.scoreObj!.remarks}</td>
                            <td className="p-3 text-right">
                              {scorePct >= 90 ? (
                                <span className="bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded text-[10px] font-bold border border-indigo-200">Excellent A+</span>
                              ) : passed ? (
                                <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-100">Pass</span>
                              ) : (
                                <span className="bg-rose-50 text-rose-800 px-2 py-0.5 rounded text-[10px] font-bold border border-rose-100">Remedial coaching F</span>
                              )}
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {resScope === 'batch' && (
            <div className="bg-white rounded-2xl border border-neutral-150 shadow-xs overflow-hidden">
              <div className="bg-neutral-50/50 border-b p-4.5 text-xs font-mono text-neutral-660 uppercase tracking-widest flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <span className="font-bold flex items-center gap-1.5 text-indigo-955">
                  <Activity size={14} className="text-indigo-700" /> BATCH / ENTRY-COHORT MERIT LIST
                </span>
                <span className="font-semibold text-neutral-400">
                  Active Batch: {resBatch === 'All' ? 'All College Cadets' : resBatch} {resEntry !== 'All' ? `| Entry: ${resEntry}` : ''}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-sans text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-neutral-50 text-neutral-500 font-mono text-[10.5px] uppercase border-b border-neutral-100">
                      <th className="p-3 font-black bg-neutral-50/50">KIT NUMBER</th>
                      <th className="p-3">FULL NAME</th>
                      <th className="p-3 text-center">CLASS LEVEL</th>
                      <th className="p-3">SQUADRON BATCH NAME</th>
                      <th className="p-3 text-center bg-indigo-50/30 text-indigo-950 font-black">SUBJECT MARK ({resSubject})</th>
                      <th className="p-3 text-center">TEST STATUS</th>
                      <th className="p-3 text-right">emergency contact</th>
                      <th className="p-3 text-center">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-xs text-neutral-700 font-medium">
                    {(() => {
                      const list = cadets.filter(c => {
                        const batchMatch = resBatch === 'All' || c.batch.includes(resBatch);
                        const entryMatch = resEntry === 'All' ? true : (c.entry === resEntry || c.fullName.includes(resEntry) || c.entryYear === resEntry);
                        return batchMatch && entryMatch;
                      });

                      if (list.length === 0) {
                        return (
                          <tr>
                            <td colSpan={8} className="p-8 text-center italic text-neutral-400">
                              No cadets registered under the batch group of "{resBatch}" with entry "{resEntry}".
                            </td>
                          </tr>
                        );
                      }

                      return list.map(cdt => {
                        const scoreObj = getCadetMarksAndRemarks(cdt.kitNumber, resExam, resSubject);
                        const { classLevel, section } = getCadetClassAndSection(cdt, marks);

                        return (
                          <tr key={cdt.kitNumber} className="hover:bg-neutral-50/50">
                            <td className="p-3 font-mono font-bold text-indigo-955">Kit {cdt.kitNumber}</td>
                            <td className="p-3 font-bold text-neutral-900">{cdt.fullName}</td>
                            <td className="p-3 text-center font-bold text-neutral-500">{classLevel} - {section}</td>
                            <td className="p-3 text-indigo-900 font-semibold">{cdt.batch}</td>
                            <td className="p-3 text-center font-mono font-bold text-[#111] bg-indigo-50/20">
                              {scoreObj ? `${scoreObj.obtained} / 100` : '--'}
                            </td>
                            <td className="p-3 text-center">
                              {scoreObj ? (
                                scoreObj.obtained >= 50 ? (
                                  <span className="text-emerald-700 font-bold bg-emerald-50 text-[10px] px-2 py-0.5 rounded border border-emerald-150">Pass</span>
                                ) : (
                                  <span className="text-rose-700 font-bold bg-rose-50 text-[10px] px-2 py-0.5 rounded">Fail</span>
                                )
                              ) : (
                                <span className="text-neutral-400 italic">Unassigned</span>
                              )}
                            </td>
                            <td className="p-3 text-right font-mono text-neutral-500">{cdt.parentInfo.emergencyContact}</td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() => {
                                  setResKit(cdt.kitNumber);
                                  setResScope('individual');
                                }}
                                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-955 font-bold text-[10.5px] px-2.5 py-1 rounded-lg border border-indigo-150 transition cursor-pointer"
                              >
                                👁️ View Transcript
                              </button>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- 2. CADET REGISTER LIST MODULE --- */}
      {reportSubTab === 'lists' && (
        <div className="bg-white p-6 rounded-2xl border border-neutral-150 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2">
            <div>
              <h3 className="font-bold text-neutral-900 text-sm tracking-wide uppercase font-mono">
                {listScope === 'class' && `REGIMENTAL CADET CLASS ROLL — CLASS ${listClass}`}
                {listScope === 'subject' && `STUDENT COURSE ENROLLMENT REGISTER — PHYSICS CO-REQUISITE`}
                {listScope === 'batch' && `SQUADRON BATCH ENROLLMENT PROFILE LEDGER`}
              </h3>
              <p className="text-xs text-neutral-500 font-sans">Girls Cadet College Enrollment registry system. Document official rosters.</p>
            </div>
            <span className="text-xs font-mono font-bold bg-neutral-100 text-neutral-700 px-3 py-1.5 rounded-xl border">
              Total Found: {
                listScope === 'class' ? 
                  cadets.filter(c => {
                    const { classLevel, section } = getCadetClassAndSection(c, marks);
                    const classMatch = classLevel === listClass;
                    const secMatch = listSection === 'All' ? true : section === listSection;
                    const batchMatch = listBatch === 'All' || c.batch.includes(listBatch);
                    return classMatch && secMatch && batchMatch;
                  }).length
                : listScope === 'subject' ?
                  cadets.filter(c => {
                    const { classLevel } = getCadetClassAndSection(c, marks);
                    return classLevel === listClass;
                  }).length
                : cadets.filter(c => {
                    const matchesBatch = listBatch === 'All' || c.batch.includes(listBatch);
                    const matchesYear = idCardEntryYear === 'All' || c.entryYear === idCardEntryYear;
                    const matchesClass = listClass === '11' || getCadetClassAndSection(c, marks).classLevel === listClass;
                    return matchesBatch && matchesYear && matchesClass;
                  }).length
              } Cadets
            </span>
          </div>

          <div className="border border-neutral-150 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs sm:text-sm font-sans">
              <thead>
                <tr className="bg-neutral-50 text-neutral-600 font-mono text-[10.5px] uppercase border-b border-neutral-150">
                  <th className="p-3">Ref ID</th>
                  <th className="p-3">Cadet Name</th>
                  {listScope === 'class' && (
                    <>
                      <th className="p-3">B-Form ID / CNIC</th>
                      <th className="p-3">emergency contact</th>
                      <th className="p-3 text-center">BLOOD GROUP</th>
                      <th className="p-3">TRIBE CASTE</th>
                      <th className="p-3 text-right">DIVISION (DISTRICT)</th>
                    </>
                  )}
                  {listScope === 'subject' && (
                    <>
                      <th className="p-3">SUBJECT ENROLLED</th>
                      <th className="p-3">ASSIGNED COURSE INSTRUCTOR</th>
                      <th className="p-3 text-center">ATTENDANCE RATIO</th>
                      <th className="p-3 text-center">ASSIGNMENTS COMPLETED</th>
                      <th className="p-3 text-right">TEACHER VERIFICATION STATUS</th>
                    </>
                  )}
                  {listScope === 'batch' && (
                    <>
                      <th className="p-3">SQUADRON BATCH GROUP</th>
                      <th className="p-3 text-center">ADMISSION SESSION COHORT</th>
                      <th className="p-3 text-center">ACTIVE CLASS LEVEL</th>
                      <th className="p-3">PARENT GUARDIAN</th>
                      <th className="p-3 text-right">CONTACT TELEPHONE</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y text-xs text-neutral-700 font-medium">
                {/* 1. Class wise cadet listing */}
                {listScope === 'class' && (
                  cadets.filter(c => {
                    const { classLevel, section } = getCadetClassAndSection(c, marks);
                    const classMatch = classLevel === listClass;
                    const secMatch = listSection === 'All' ? true : section === listSection;
                    const batchMatch = listBatch === 'All' || c.batch.includes(listBatch);
                    return classMatch && secMatch && batchMatch;
                  }).map(member => {
                    const { section } = getCadetClassAndSection(member, marks);
                    return (
                      <tr key={member.id} className="hover:bg-neutral-50/50">
                        <td className="p-3 font-mono text-indigo-700 font-black">Kit {member.kitNumber}</td>
                        <td className="p-3 text-neutral-900 font-bold">{member.fullName} <span className="text-neutral-450 font-normal font-mono scale-90 ml-1">({listClass}-{section})</span></td>
                        <td className="p-3 font-mono">{member.cnicBForm}</td>
                        <td className="p-3 font-mono text-neutral-600">{member.parentInfo.emergencyContact}</td>
                        <td className="p-3 text-center font-bold text-red-500 font-mono">{member.bloodGroup}</td>
                        <td className="p-3 text-neutral-800">{member.parentInfo.caste || "Nil Caste"}</td>
                        <td className="p-3 text-right text-neutral-500">{member.district} ({member.division}){member.province ? `, ${member.province}` : ''}</td>
                      </tr>
                    );
                  })
                )}

                {/* 2. Subject wise cadet listing */}
                {listScope === 'subject' && (
                  cadets.filter(c => {
                    const { classLevel } = getCadetClassAndSection(c, marks);
                    return classLevel === listClass;
                  }).map(member => {
                    const { section } = getCadetClassAndSection(member, marks);
                    // generate deterministic properties representing class progress
                    const numVal = parseInt(member.kitNumber) || 0;
                    const attPct = 85 + (numVal % 15);
                    const homeworks = 4 + (numVal % 2);

                    return (
                      <tr key={member.id} className="hover:bg-neutral-50/50">
                        <td className="p-3 font-mono text-indigo-700 font-black">Kit {member.kitNumber}</td>
                        <td className="p-3 text-neutral-900 font-bold">{member.fullName} <span className="text-neutral-450 font-normal ml-0.5">({listClass}-{section})</span></td>
                        <td className="p-3 text-indigo-950 font-semibold">{listSubject}</td>
                        <td className="p-3 text-neutral-600 font-medium">{subjectTeachers[listSubject]}</td>
                        <td className="p-3 text-center font-mono font-bold text-emerald-700">{attPct}% Attendance</td>
                        <td className="p-3 text-center font-mono">{homeworks} of 5 Completed</td>
                        <td className="p-3 text-right text-indigo-850 font-bold font-mono">
                          {attPct > 90 ? "ACADEMIC CLEAR A+" : "CLEARANCE GRANTED"}
                        </td>
                      </tr>
                    );
                  })
                )}

                {/* 3. Batch wise cadet listing */}
                {listScope === 'batch' && (
                  cadets.filter(c => {
                    const matchesBatch = listBatch === 'All' || c.batch.includes(listBatch);
                    const matchesYear = idCardEntryYear === 'All' || c.entryYear === idCardEntryYear;
                    const matchesClass = listClass === '11' || getCadetClassAndSection(c, marks).classLevel === listClass;
                    return matchesBatch && matchesYear && matchesClass;
                  }).map(member => {
                    const { classLevel, section } = getCadetClassAndSection(member, marks);
                    return (
                      <tr key={member.id} className="hover:bg-neutral-50/50">
                        <td className="p-3 font-mono text-indigo-700 font-black">Kit {member.kitNumber}</td>
                        <td className="p-3 text-neutral-900 font-bold">{member.fullName}</td>
                        <td className="p-3 text-indigo-900 font-bold">{member.batch}</td>
                        <td className="p-3 text-center font-mono font-bold text-neutral-450">Cohort Session {member.entryYear}</td>
                        <td className="p-3 text-center font-bold text-neutral-800 font-sans">Class {classLevel}-{section}</td>
                        <td className="p-3 font-medium text-neutral-700">{member.parentInfo.fatherName || "Guardian"}</td>
                        <td className="p-3 text-right font-mono text-neutral-500">{member.parentInfo.contactInfo}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- 3. EXAMINATION ATTENDANCE MUSTER MODULE --- */}
      {reportSubTab === 'attendance' && (
        <div className="bg-white p-6 rounded-2xl border border-neutral-150 shadow-sm space-y-6">
          <div className="border-4 border-double border-neutral-300 p-6 space-y-4">
            <div className="text-center space-y-1.5 border-b pb-4 flex flex-col items-center">
              <img 
                src="/src/assets/images/gccq_logo_1781939215824.jpg" 
                alt="GCCQ Logo" 
                className="w-16 h-16 object-contain rounded-full bg-white border border-slate-200 shadow-xs mb-1 select-none"
                referrerPolicy="no-referrer"
              />
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#4f46e5] font-black">GIRLS' CADET COLLEGE QUETTA &mdash; REGISTRAR DEPARTMENT LOGS</span>
              <h3 className="font-sans font-black text-[#111] text-xl tracking-tight uppercase">MUSTER ATTENDANCE SHEET & EXAMINATION SEATING CHART</h3>
              <p className="text-xs text-neutral-500 font-bold">Exam Session Stage: <span className="text-indigo-900 underline">{attExam} Term Assessment</span> | Class: {attClass}-{attSection} Roster</p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono border-b pb-4 text-neutral-600 bg-neutral-50/40 p-3 rounded-lg">
              <div>
                <span className="text-neutral-400 block uppercase text-[10px]">Active Subject:</span>
                <span className="font-bold text-pointer text-indigo-950">{attSubject}</span>
              </div>
              <div>
                <span className="text-neutral-400 block uppercase text-[10px]">Room/Seating Center:</span>
                <span className="font-bold text-neutral-800">{attRoom}</span>
              </div>
              <div>
                <span className="text-neutral-400 block uppercase text-[10px]">Assigned Date:</span>
                <span className="font-bold text-neutral-800">{attDate}</span>
              </div>
              <div>
                <span className="text-neutral-400 block uppercase text-[10px]">Course Examiner Code:</span>
                <span className="font-bold text-neutral-800 text-indigo-900">{subjectTeachers[attSubject] || "Proctor Staff"}</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border">
                <thead>
                  <tr className="bg-neutral-100 font-mono text-neutral-600 border-b uppercase text-[10px]">
                    <th className="p-3 text-center w-12">SEAT / Desk</th>
                    <th className="p-3">Kit Number</th>
                    <th className="p-3">Cadet Full Name</th>
                    <th className="p-3">Squad Batch Name</th>
                    <th className="p-3">CNIC / B-FORM IDENTIFIER</th>
                    <th className="p-3 text-center w-28">isPresent Check</th>
                    <th className="p-3 text-right pr-6">Signature Log Block</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-neutral-700 font-semibold font-sans">
                  {cadets.filter(c => {
                    const { classLevel, section } = getCadetClassAndSection(c, marks);
                    return classLevel === attClass && section === attSection;
                  }).map((cdt, index) => {
                    const deskNum = `${attSection}${index + 101}`;
                    return (
                      <tr key={cdt.kitNumber} className="hover:bg-neutral-50/30">
                        <td className="p-3.5 text-center font-mono font-bold text-indigo-700 bg-indigo-50/20 border-r">{deskNum}</td>
                        <td className="p-3.5 font-bold font-mono text-neutral-900">Kit {cdt.kitNumber}</td>
                        <td className="p-3.5 text-neutral-850 font-extrabold text-sm">{cdt.fullName}</td>
                        <td className="p-3.5 text-neutral-500 font-mono text-[11px]">{cdt.batch.split(' - ')[0]}</td>
                        <td className="p-3.5 text-neutral-450 font-mono text-xs">{cdt.cnicBForm}</td>
                        <td className="p-3.5 text-center">
                          <div className="flex justify-center items-center gap-2">
                            <label className="flex items-center gap-1 cursor-pointer select-none">
                              <input type="checkbox" defaultChecked className="rounded border-neutral-300 h-4.5 w-4.5 text-indigo-900 focus:ring-indigo-700" />
                              <span className="text-[10px] text-neutral-500">P / A</span>
                            </label>
                          </div>
                        </td>
                        <td className="p-3.5 text-right font-mono text-neutral-300 pr-4">
                          _______________________
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Official Signatures Bar */}
            <div className="grid grid-cols-2 gap-10 pt-10 text-xs font-mono text-neutral-600">
              <div className="space-y-4">
                <p className="border-b border-neutral-300 w-full text-center pb-2 italic text-neutral-400">Sign of Invigilator / Designated Proctor</p>
                <div className="flex justify-between items-center text-[10px] text-neutral-400">
                  <span>Name: ______________________</span>
                  <span>Date: ________________</span>
                </div>
              </div>
              <div className="space-y-4">
                <p className="border-b border-neutral-300 w-full text-center pb-2 italic text-neutral-400">Sign of Controller Academics Girls College</p>
                <div className="flex justify-between items-center text-[10px] text-neutral-400">
                  <span>Name: Registrar Cell</span>
                  <span>Stamp: GCC OFFICIAL SEAL</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- 4. CADET IDENTITY CARDS PREVIEW MODULE --- */}
      {reportSubTab === 'idcards' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-4 rounded-2xl text-white text-xs leading-relaxed flex items-center justify-between gap-4 border border-indigo-800/40 shadow-md">
            <div className="flex items-center gap-2.5">
              <Sparkles className="text-amber-400 shrink-0 animate-pulse" size={18} />
              <div>
                <p className="font-bold text-white tracking-wide">PVC Card Customizer & Exporter Engine</p>
                <p className="text-slate-450 text-[11px] mt-0.5 leading-tight">Generate official, high-resolution student identity badges matching Girls Cadet College (GCC) standard dimensions. Print-ready design with anti-taint CORS photograph filters.</p>
              </div>
            </div>
            {idCardScope !== 'individual' && (
              <div className="text-right shrink-0">
                <p className="text-[10px] text-amber-400 font-mono font-bold">BATCH MODE PREVIEW</p>
                <p className="text-[9px] text-slate-400">Showing {cadets.filter(c => {
                  const { classLevel, section } = getCadetClassAndSection(c, marks);
                  const classMatch = idCardScope === 'class' ? classLevel === idCardClass : true;
                  const secMatch = (idCardScope !== 'class' || idCardSection === 'All') ? true : section === idCardSection;
                  const batchMatch = idCardScope === 'batch' ? (idCardBatch === 'All' || c.batch.includes(idCardBatch)) : true;
                  const entryMatch = idCardScope === 'entry' ? (idCardEntryYear === 'All' || c.entryYear === idCardEntryYear) : true;
                  return classMatch && secMatch && batchMatch && entryMatch;
                }).length} Active Cards</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-center md:justify-start gap-8">
            {cadets.filter(c => {
              const { classLevel, section } = getCadetClassAndSection(c, marks);
              
              if (idCardScope === 'individual') {
                return c.kitNumber === idCardSelectedKit;
              }
              
              const classMatch = idCardScope === 'class' ? classLevel === idCardClass : true;
              const secMatch = (idCardScope !== 'class' || idCardSection === 'All') ? true : section === idCardSection;
              const batchMatch = idCardScope === 'batch' ? (idCardBatch === 'All' || c.batch.includes(idCardBatch)) : true;
              const entryMatch = idCardScope === 'entry' ? (idCardEntryYear === 'All' || c.entryYear === idCardEntryYear) : true;

              return classMatch && secMatch && batchMatch && entryMatch;
            }).map(cdt => {
              const { classLevel, section } = getCadetClassAndSection(cdt, marks);

              return (
                <div key={cdt.kitNumber} className="flex flex-col items-center gap-4 bg-slate-50/50 p-4 rounded-[36px] border border-slate-200/60 shadow-xs hover:shadow-md transition">
                  
                  {/* MAIN COHORT IDENTITY CARD */}
                  <div 
                    id={`id-card-${cdt.kitNumber}`} 
                    className="bg-[#0B1527] border-[2px] border-[#b07d4b] p-6 rounded-[32px] text-white w-[320px] h-[430px] shadow-2xl relative overflow-hidden flex flex-col justify-between select-none"
                  >
                    {/* Decorative cosmic glow matching uploaded image layout */}
                    <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="absolute top-1/3 -right-10 w-32 h-32 bg-indigo-500/5 rounded-full blur-xl pointer-events-none"></div>

                    {/* Badge Header Section */}
                    <div className="flex justify-between items-start border-b border-[#1E2E4A]/80 pb-3 z-10">
                      <div className="flex gap-2.5 items-center">
                        <img 
                          src="/src/assets/images/gccq_logo_1781939215824.jpg" 
                          alt="GCCQ Logo" 
                          className="w-8 h-8 object-contain rounded-full bg-white shrink-0 border border-[#b07d4b]/40 select-none shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                        <div className="text-left">
                          <h4 className="font-extrabold text-[11px] uppercase text-white tracking-wider leading-none font-sans">Girls' Cadet College Quetta</h4>
                          <p className="text-[7px] text-[#5EB1FF] font-mono tracking-widest font-black uppercase leading-none mt-1">HONOUR & EXCELLENCE</p>
                        </div>
                      </div>
                      <span className="text-[#C5A359] text-[11px] font-mono font-bold shrink-0 tracking-wider">Kit-{cdt.kitNumber}</span>
                    </div>

                    {/* Profile Layout Grid */}
                    <div className="flex gap-4 my-4 z-10 flex-grow items-center">
                      {/* Portrait Avatar Frame */}
                      <div className="relative shrink-0">
                        <img 
                          src={cdt.photograph} 
                          alt="Cadet Snapshot" 
                          className="w-[110px] h-[135px] rounded-[24px] object-cover border-[3px] border-[#3E34A6] shadow-[0_0_12px_rgba(62,52,166,0.5)] bg-slate-900"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      
                      {/* Profile Text Data */}
                      <div className="space-y-3 text-left flex-grow pl-1">
                        <div>
                          <p className="text-[7.5px] text-[#A2B6D4] uppercase tracking-wider font-bold leading-none font-mono">Cadet Name</p>
                          <h5 className="font-extrabold text-[16px] text-white tracking-wide leading-tight mt-1 truncate">{cdt.fullName}</h5>
                        </div>
                        <div>
                          <p className="text-[7.5px] text-[#A2B6D4] uppercase tracking-wider font-bold leading-none font-mono">Squad Batch Group</p>
                          <p className="font-mono text-[10px] text-[#F3E2AE] font-black mt-0.5">{cdt.batch.split(' - ')[0] || '15th Batch'}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-0.5">
                          <div>
                            <p className="text-[7px] text-[#A2B6D4] uppercase tracking-wider font-bold leading-none font-mono">Blood Group</p>
                            <p className="font-mono font-black text-[12px] text-[#FF5E5E] mt-0.5">{cdt.bloodGroup || 'B+'}</p>
                          </div>
                          <div>
                            <p className="text-[7px] text-[#A2B6D4] uppercase tracking-wider font-bold leading-none font-mono">Class-Section</p>
                            <p className="font-mono text-[9px] text-[#FFB05E] font-black mt-0.5">Class {classLevel}-{section}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ID Footer Contact Metadata */}
                    <div className="border-t border-[#1E2E4A]/80 pt-3 flex justify-between items-center text-[7.5px] tracking-wide text-slate-300 z-10">
                      <div className="space-y-1 text-left">
                        <p className="font-medium text-[7.5px] font-mono leading-none">B-Form: <span className="text-white font-bold">{cdt.cnicBForm}</span></p>
                        <p className="font-medium text-[7.5px] font-mono leading-none">Emergency: <span className="text-white font-bold">{cdt.parentInfo.emergencyContact}</span></p>
                      </div>
                      <div className="bg-[#111A2E] border border-white/[0.08] px-2.5 py-1.5 rounded-lg text-center shrink-0 font-mono text-[6.5px] font-black text-[#A4B5D0] uppercase tracking-widest shadow-inner">
                        O-C TRAINEE
                      </div>
                    </div>

                  </div>

                  {/* HIGH-FIDELITY COMPANION DOWNLOAD BAR */}
                  <div className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 text-white p-2.5 rounded-2xl shadow-lg text-[10px] font-mono w-full justify-between mt-1 card-download-btn-overlay">
                    <span className="text-neutral-400 font-bold shrink-0 ml-1">DOWNLOAD:</span>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => downloadIdCard(cdt.kitNumber, cdt.fullName, 'pdf')}
                        className="bg-rose-650 hover:bg-rose-700 font-bold text-white px-2 py-1 rounded-lg flex items-center gap-1 transition cursor-pointer"
                        title="Download standard print PVC PDF"
                      >
                        <FileText size={10} /> PDF
                      </button>
                      <button 
                        onClick={() => downloadIdCard(cdt.kitNumber, cdt.fullName, 'png')}
                        className="bg-indigo-650 hover:bg-indigo-700 font-bold text-white px-2 py-1 rounded-lg flex items-center gap-1 transition cursor-pointer"
                        title="Download High-definition PNG Graphic"
                      >
                        <Download size={10} /> PNG
                      </button>
                      <button 
                        onClick={() => downloadIdCard(cdt.kitNumber, cdt.fullName, 'jpeg')}
                        className="bg-amber-600 hover:bg-amber-700 font-bold text-white px-2 py-1 rounded-lg flex items-center gap-1 transition cursor-pointer"
                        title="Download High-definition JPEG Graphic"
                      >
                        <Download size={10} /> JPG
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {reportSubTab === 'completerecord' && (() => {
        const listToExport = getSelectedRecordCadets();
        if (listToExport.length === 0) {
          return (
            <div className="bg-white p-12 text-center rounded-3xl border border-slate-200">
              <p className="text-slate-500 font-bold">No student records found matching the current selection filters.</p>
              <p className="text-xs text-slate-400 mt-1">Please select an individual Cadet, or adjust class, section, or entry cohort filters above.</p>
            </div>
          );
        }

        return (
          <div className="bg-slate-100 p-4 sm:p-8 rounded-3xl border border-slate-200 shadow-inner space-y-6">
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">Dossier Bundle Preview ({listToExport.length} {listToExport.length === 1 ? 'Cadet' : 'Cadets'})</span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Ready for Official PDF & Word Export</p>
            </div>

            {/* Print Area Sheet container */}
            <div 
              id="cadet-complete-record-print-area" 
              className="bg-white text-slate-900 shadow-2xl border border-slate-250 mx-auto rounded-3xl p-6 sm:p-12 max-w-[840px] leading-relaxed relative divide-y-4 divide-dashed divide-slate-300"
              style={{ minHeight: '1100px' }}
            >
              {listToExport.map((selectedCadet, idx) => {
                const { classLevel, section } = getCadetClassAndSection(selectedCadet, marks);
                const cadetAcademicRuns = marks.filter(m => m.kitNumber === selectedCadet.kitNumber);
                const cadetMedicalRecord = healths.find(h => h.kitNumber === selectedCadet.kitNumber);
                const cadetGrowthRecord = growths.find(g => g.kitNumber === selectedCadet.kitNumber);
                const cadetActivities = activities.filter(a => a.kitNumber === selectedCadet.kitNumber);
                const cadetDiscipline = discipline.filter(d => d.kitNumber === selectedCadet.kitNumber);
                const cadetRoomAllocation = rooms.find(r => r.allocatedCadets.includes(selectedCadet.kitNumber));
                const cadetLeaves = leaves.filter(l => l.kitNumber === selectedCadet.kitNumber);

                return (
                  <div key={selectedCadet.kitNumber} className={`${idx > 0 ? 'pt-12 mt-12 break-before-page page-break-before' : ''} space-y-6`} style={{ pageBreakBefore: idx > 0 ? 'always' : 'auto' }}>
              {/* Crest Heading banner */}
              <div className="border-b-4 border-slate-900 pb-5 text-center space-y-2 flex flex-col items-center">
                <img 
                  src="/src/assets/images/gccq_logo_1781939215824.jpg" 
                  alt="Girls' Cadet College Quetta Logo" 
                  className="w-20 h-20 object-contain rounded-full bg-white border border-slate-200 shadow-sm mx-auto select-none mb-1"
                  referrerPolicy="no-referrer"
                />
                <h1 className="text-3xl font-black text-slate-950 font-sans tracking-tight uppercase">GIRLS' CADET COLLEGE QUETTA</h1>
                <p className="text-[11px] font-bold text-indigo-750 uppercase tracking-widest font-mono">ADMINISTRATION, REGIMENTAL & PERFORMANCE RECORDS CENTRE</p>
                <div className="text-[10px] text-slate-400 font-mono bg-slate-50 border border-slate-150 py-1 px-3 inline-block rounded-md mt-1">
                  SYSTEM SERIAL LOG: CC-REG-{selectedCadet.entryYear}-{selectedCadet.kitNumber}
                </div>
              </div>

              {/* Title strip */}
              <div className="bg-slate-100 border border-slate-250 py-2.5 text-center mt-6 text-sm font-black text-slate-900 uppercase tracking-wider rounded-lg">
                Cadet Complete Permanent Dossier File
              </div>

              {/* SECTION I - Profile details and photograph */}
              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-1">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">I. ENROLLMENT & ADMINISTRATIVE STANDINGS</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
                  {/* Photo with fallback */}
                  <div className="md:col-span-1 flex flex-col items-center">
                    <div className="w-32 h-40 bg-slate-50 rounded-2xl border-2 border-slate-350 overflow-hidden shadow-md relative">
                      {selectedCadet.photograph ? (
                        <img 
                          src={selectedCadet.photograph} 
                          alt="Cadet Portrait" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
                          <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                          </svg>
                          <span className="text-[8.5px] font-bold text-slate-400 uppercase mt-1">No Photograph</span>
                        </div>
                      )}
                    </div>
                    <span className="text-[9.5px] font-bold text-slate-500 uppercase mt-2">Kit {selectedCadet.kitNumber}</span>
                  </div>

                  {/* Profile data properties */}
                  <div className="md:col-span-3 grid grid-cols-2 gap-x-6 gap-y-3.5 text-xs text-slate-850">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Cadet Full Name</span>
                      <strong className="text-slate-950 text-sm font-black">{selectedCadet.fullName}</strong>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Registered Kit Identification</span>
                      <strong className="text-slate-900 font-bold">CC-{selectedCadet.kitNumber}</strong>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Academic Class Allocation</span>
                      <strong className="text-slate-800 font-semibold">Class {classLevel}-{section}</strong>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Squadron Batch Name</span>
                      <strong className="text-slate-800 font-semibold">{selectedCadet.batch}</strong>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Admission Cohort Session</span>
                      <span className="font-semibold text-slate-700">{selectedCadet.entryYear} cohort</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">B-Form / CNIC Verification</span>
                      <span className="font-mono text-slate-700">{selectedCadet.cnicBForm}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Date of Birth</span>
                      <span className="font-semibold text-slate-700">{selectedCadet.dateOfBirth}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Blood Group Factor</span>
                      <span className="font-sans font-extrabold text-red-700">{selectedCadet.bloodGroup}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Religion / Faith</span>
                      <span className="font-semibold text-slate-700">{selectedCadet.religion || 'Islam'}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Primary Language</span>
                      <span className="font-semibold text-slate-700">{selectedCadet.language || 'Urdu / English'}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mt-3 bg-slate-50 p-3.5 rounded-xl border border-slate-150">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Home District & Province</span>
                    <span className="font-semibold text-slate-800">{selectedCadet.district} ({selectedCadet.division} Division, {selectedCadet.province || 'Khyber Pakhtunkhwa (KP)'})</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Postal Mail Residency</span>
                    <span className="text-slate-700 block leading-normal">{selectedCadet.postalAddress || 'GCC Core campus, Mardan, KP'}</span>
                  </div>
                </div>
              </div>

              {/* SECTION II - Household Info */}
              <div className="mt-8 space-y-3.5">
                <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-1">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">II. FAMILY BACKGROUND, HOUSEHOLD & FINANCIALS</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 text-xs">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Fathers / Guardians Name</span>
                    <strong className="text-slate-900 font-bold">{selectedCadet.parentInfo.fatherName}</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Professional Status</span>
                    <span className="text-slate-700">{selectedCadet.parentInfo.professionalStatus || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Command Alert Contact</span>
                    <span className="text-slate-700 font-semibold">{selectedCadet.parentInfo.contactInfo}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Emergency Calls WhatsApp</span>
                    <span className="text-slate-700 font-semibold">{selectedCadet.parentInfo.emergencyContact}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Mother's Full Name</span>
                    <span className="text-slate-700">{selectedCadet.parentInfo.motherName || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Family Clan / Caste</span>
                    <span className="text-slate-700">{selectedCadet.parentInfo.caste || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Socioeconomic Sector</span>
                    <span className="text-slate-700">{selectedCadet.parentInfo.sector || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Estimated Family Income</span>
                    <span className="text-slate-800 font-bold">PKR {selectedCadet.financials.monthlyIncome || 'N/A'} / Month</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Type of Accommodation</span>
                    <span className="text-slate-800 font-semibold">{selectedCadet.financials.typeOfAccommodation || 'Self Owned Residence'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Monthly Family Expenditures</span>
                    <span className="text-red-700 font-bold">PKR {selectedCadet.financials.familyExpenditures || 'N/A'} / Month</span>
                  </div>
                </div>
              </div>

              {/* SECTION III - Local Guardians */}
              <div className="mt-8 space-y-3">
                <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-1">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">III. REGISTERED LOCAL GUARDIANS</span>
                </div>
                {selectedCadet.guardians && selectedCadet.guardians.length > 0 ? (
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-355 text-[10px] text-slate-400 uppercase font-bold">
                        <th className="py-1 text-left">Guardian Title Name</th>
                        <th className="py-1 text-left">Assigned Relationship to Cadet</th>
                        <th className="py-1 text-left">Emergency Audio Line Address</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedCadet.guardians.map((g, idx) => (
                        <tr key={idx} className="text-slate-700">
                          <td className="py-2.5 font-bold text-slate-900">{g.name}</td>
                          <td className="py-2.5 font-semibold text-slate-800">{g.relation}</td>
                          <td className="py-2.5 font-mono">{g.contactNumber}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-xs text-slate-400 italic">No formal local guardians mapped.</p>
                )}
              </div>

              {/* SECTION IV - Academic Performance Records */}
              <div className="mt-10 space-y-4 font-sans">
                <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-1">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">IV. ACADEMIC GRADE CARDS & RECORDS</span>
                </div>
                {cadetAcademicRuns.length > 0 ? (
                  cadetAcademicRuns.map((run, runIdx) => {
                    let totalObobtained = 0;
                    let totalMaxim = 0;
                    const subjectRows = Object.values(run.subjects).map((sub: any, subIdx) => {
                      totalObobtained += sub.obtainedMarks;
                      totalMaxim += sub.totalMarks;
                      return (
                        <tr key={subIdx} className="text-slate-700 border-b border-slate-100">
                          <td className="py-2">{sub.subject}</td>
                          <td className="py-2 text-center font-bold text-indigo-750">{sub.obtainedMarks}</td>
                          <td className="py-2 text-center text-slate-500">{sub.totalMarks}</td>
                          <td className="py-2 text-slate-600">{sub.remarks || 'Standard Pass'}</td>
                        </tr>
                      );
                    });
                    const pct = totalMaxim > 0 ? ((totalObobtained / totalMaxim) * 100).toFixed(1) : 'N/A';

                    return (
                      <div key={runIdx} className="bg-slate-50/50 p-4 rounded-2xl border border-slate-200 mt-2 space-y-2">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                          <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">Exam: {run.examType} (Session {run.academicYear})</span>
                          <span className="text-[10px] text-slate-400 font-mono">Class {run.classLevel} Evaluation Log</span>
                        </div>
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="text-[9px] font-extrabold text-slate-400 uppercase text-left border-b border-slate-200">
                              <th className="py-1.5">Subject</th>
                              <th className="py-1.5 text-center">Obtained Marks</th>
                              <th className="py-1.5 text-center">Total Marks</th>
                              <th className="py-1.5">Subject Remarks</th>
                            </tr>
                          </thead>
                          <tbody>
                            {subjectRows}
                            <tr className="font-extrabold bg-slate-100/75">
                              <td className="py-2.5 px-1 bg-slate-100 rounded-l-md text-slate-700">Accumulated Total Sheet</td>
                              <td className="py-2.5 text-center text-indigo-850 font-black">{totalObobtained}</td>
                              <td className="py-2.5 text-center text-slate-600">{totalMaxim}</td>
                              <td className="py-2.5 px-1 bg-slate-100 rounded-r-md text-indigo-950 text-[11px]">
                                Cumulative: {pct}% ({totalObobtained >= totalMaxim * 0.40 ? 'PASSED' : 'COACHING REQUIRED'})
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-slate-400 italic">No formal term exams registered in digital records repository.</p>
                )}
              </div>

              {/* SECTION V - Health Clinical and physical BMI developments */}
              <div className="mt-10 space-y-4">
                <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-1">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">V. CLINICAL PROFILE, GROWTH & MEDICAL RECORD</span>
                </div>
                {cadetMedicalRecord ? (
                  <div className="space-y-3.5 text-xs">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Primary Health Assessment</span>
                        <p className="text-slate-700 font-semibold">{cadetMedicalRecord.medicalHistory}</p>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Last Certified Checkup</span>
                        <p className="text-slate-700">{cadetMedicalRecord.lastCheckupDate}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-3">
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase text-amber-600">Allergen Flags</span>
                        <p className="text-amber-800 font-semibold">{cadetMedicalRecord.allergies.join(', ') || 'No allergies reported'}</p>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Diagnosed Problems</span>
                        <p className="text-slate-700 font-semibold">{cadetMedicalRecord.medicalConditions.join(', ') || 'Fit'}</p>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase text-indigo-600">Prescribed Therapeutics</span>
                        <p className="text-indigo-800 font-semibold">{cadetMedicalRecord.currentTreatment || 'Nil active drugs'}</p>
                      </div>
                    </div>
                    <div className="border-t border-slate-100 pt-3">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Clinical Vaccination Log</span>
                      <p className="text-slate-700 font-medium leading-normal mt-0.5">{cadetMedicalRecord.vaccinations.join(', ') || 'All mandatory immunizations certified complete.'}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No formal clinical folders mapped under Kit CC-{selectedCadet.kitNumber}.</p>
                )}

                {/* Growth tracks BMI table */}
                <div className="space-y-2 mt-4 pt-4 border-t border-slate-150">
                  <span className="block text-[10.5px] font-bold text-slate-800 uppercase tracking-wider font-mono">Cadet Body Mass Index & Growth progression Log</span>
                  {cadetGrowthRecord && cadetGrowthRecord.records && cadetGrowthRecord.records.length > 0 ? (
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-[9px] font-extrabold text-slate-400 uppercase border-b border-slate-200">
                          <th className="py-1 text-center">Filing Session Year</th>
                          <th className="py-1 text-center">Metric Weight (KG)</th>
                          <th className="py-1 text-center">Metric Height (CM)</th>
                          <th className="py-1 text-center">Body Mass Index (BMI)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cadetGrowthRecord.records.map((r, r_idx) => {
                          const bmi = (r.weightKg / Math.pow(r.heightCm / 100, 2)).toFixed(1);
                          return (
                            <tr key={r_idx} className="text-slate-700 text-center border-b border-slate-100">
                              <td className="py-2">Year {r.year}</td>
                              <td className="py-2 text-slate-900 font-medium">{r.weightKg} kg</td>
                              <td className="py-2 text-slate-900 font-medium">{r.heightCm} cm</td>
                              <td className="py-2">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${parseFloat(bmi) < 18.5 ? 'bg-amber-100 text-amber-800' : parseFloat(bmi) > 24.9 ? 'bg-red-100 text-red-800 font-extrabold' : 'bg-emerald-100 text-emerald-850'}`}>
                                  {bmi}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No comparative growth tracking log compiled yet.</p>
                  )}
                </div>
              </div>

              {/* SECTION VI - Regimental Housing and Outings leaves */}
              <div className="mt-10 space-y-4">
                <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-1">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">VI. HOSTEL BOARDING ALLOCATIONS & LEAVE REGISTRATION</span>
                </div>
                <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <span className="block text-[9.5px] font-bold text-slate-400 uppercase">Assigned House</span>
                    <strong className="text-slate-900 font-black text-sm">{cadetRoomAllocation?.house || 'Unassigned General Quarters'}</strong>
                  </div>
                  <div>
                    <span className="block text-[9.5px] font-bold text-slate-400 uppercase">Room Number Assignment</span>
                    <strong className="text-indigo-850 font-black text-sm">Room {cadetRoomAllocation?.roomNumber || 'Pending Placement'}</strong>
                  </div>
                </div>

                {/* Leaves of absence ledger */}
                <div className="space-y-2 mt-4 pt-4 border-t border-slate-155">
                  <span className="block text-[10.5px] font-bold text-slate-800 uppercase tracking-wider font-mono">Historical Leaves & Weekend Outings Log</span>
                  {cadetLeaves && cadetLeaves.length > 0 ? (
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-[9px] font-extrabold text-slate-400 uppercase text-left border-b border-slate-200">
                          <th className="py-1">Permitted Duration Period</th>
                          <th className="py-1">Leave Type Category</th>
                          <th className="py-1">Authorization State</th>
                          <th className="py-1">Approving Officer Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {cadetLeaves.map((l, l_idx) => (
                          <tr key={l_idx} className="text-slate-700">
                            <td className="py-2.5 font-medium">{l.departureDate} to {l.returnDate}</td>
                            <td className="py-2.5">{l.leaveType}</td>
                            <td className="py-2.5">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${l.status === 'Approved' ? 'bg-emerald-100 text-emerald-850' : l.status === 'Declined' ? 'bg-red-100 text-red-800 font-extrabold' : 'bg-amber-100 text-amber-850'}`}>
                                {l.status}
                              </span>
                            </td>
                            <td className="py-2.5 text-slate-500 italic">{l.remarks || 'Standard weekend exit approved'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No historical leaves of absence registered of record.</p>
                  )}
                </div>
              </div>

              {/* SECTION VII - Conduct and Merits milestones */}
              <div className="mt-10 space-y-4">
                <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-1">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">VII. CO-CURRICULAR MERITS & CONDUCT RECORD LEDGER</span>
                </div>
                
                {/* Merit commitments */}
                <div className="space-y-2">
                  <span className="block text-[10.5px] font-bold text-slate-800 uppercase tracking-wider font-mono">Outstanding Merits and Sporting Commitments</span>
                  {cadetActivities && cadetActivities.length > 0 ? (
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-[9px] font-extrabold text-slate-400 uppercase text-left border-b border-slate-200">
                          <th className="py-1 w-24">Date Filed</th>
                          <th className="py-1 w-44">Category Interest Title</th>
                          <th className="py-1">Earned Merits & Distinctions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cadetActivities.map((act, act_idx) => (
                          <tr key={act_idx} className="text-slate-700">
                            <td className="py-2">{act.date}</td>
                            <td className="py-2 font-bold text-slate-900">{act.category}: {act.name}</td>
                            <td className="py-2 text-indigo-750 font-semibold">{act.achievements || 'Registered Wing Competitor'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No formal competitive activity memberships cataloged.</p>
                  )}
                </div>

                {/* Conduct incidents */}
                <div className="space-y-2 mt-4 pt-4 border-t border-slate-150">
                  <span className="block text-[10.5px] font-bold text-slate-800 uppercase tracking-wider font-mono">Conduct & Regimental Disciplinary Ledger Book</span>
                  {cadetDiscipline && cadetDiscipline.length > 0 ? (
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-[9px] font-extrabold text-slate-400 uppercase text-left border-b border-slate-200">
                          <th className="py-1">Date</th>
                          <th className="py-1">Log Type</th>
                          <th className="py-1">Action Description Title</th>
                          <th className="py-1 text-center">Severity</th>
                          <th className="py-1">Approving Officer</th>
                          <th className="py-1">Record Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cadetDiscipline.map((disc, disc_idx) => (
                          <tr key={disc_idx} className="text-slate-700">
                            <td className="py-2">{disc.date}</td>
                            <td className="py-2">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${disc.type === 'Punishment' ? 'bg-red-100 text-red-800 border border-red-200' : disc.type === 'Reward' ? 'bg-emerald-100 text-emerald-800 border border-emerald-250 font-extrabold' : 'bg-indigo-100 text-indigo-800 border border-indigo-200'}`}>
                                {disc.type}
                              </span>
                            </td>
                            <td className="py-2">
                              <strong className="text-slate-900 font-bold block">{disc.title}</strong>
                              <span className="text-[10px] text-slate-500 leading-tight block mt-0.5">{disc.description}</span>
                            </td>
                            <td className="py-2 text-center font-mono font-bold text-slate-700">{disc.severity}</td>
                            <td className="py-2 text-slate-700">{disc.authority}</td>
                            <td className="py-2 font-semibold text-slate-800">{disc.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-3 bg-emerald-50/20 text-emerald-800 border border-emerald-150 rounded-xl text-center text-xs font-medium">
                      Excellent Conduct! No negative regimental incidents or alerts on file. Exemplary student profile.
                    </div>
                  )}
                </div>
              </div>

              {/* SIGNATURE AND SEAL STAMP BOX */}
              <div className="mt-16 grid grid-cols-2 gap-8 text-center text-xs">
                <div className="space-y-1">
                  <br /><br />
                  <div className="border-t border-slate-900 pt-1.5 font-bold uppercase tracking-wide text-slate-950">REGISTRAR ACADEMICS</div>
                  <p className="text-[10px] text-slate-400 font-mono">Central Record & Verification Cell, GCC</p>
                </div>
                <div className="space-y-1">
                  <br /><br />
                  <div className="border-t border-slate-900 pt-1.5 font-bold uppercase tracking-wide text-slate-950">PRINCIPAL COMMANDING OFFICER</div>
                  <p className="text-[10px] text-slate-400 font-mono">Girls Cadet College authorized seals and stamps</p>
                </div>
              </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {reportSubTab === 'workload' && (() => {
        if (!workloadGenerated) {
          return (
            <div className="bg-white p-12 text-center rounded-3xl border border-dashed border-slate-200">
              <BookOpen className="mx-auto text-slate-350 mb-3" size={48} />
              <p className="text-slate-500 font-bold font-sans">No Faculty Workload Report Generated</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Please select department parameters and click "Generate Workload Report" above to compile active scholastic statistics.</p>
            </div>
          );
        }

        // Filter teachers based on department
        const deptFilteredTeachers = teachers.filter(t => {
          const subjectsString = t.assignedSubjects?.join(', ') || '';
          if (workloadDept === 'All') return true;
          if (workloadDept === 'Sciences') return ['Physics', 'Chemistry', 'Biology'].some(s => subjectsString.includes(s));
          if (workloadDept === 'Mathematics') return subjectsString.includes('Mathe');
          if (workloadDept === 'Humanities') return ['English', 'Islamiyat', 'Pak'].some(s => subjectsString.includes(s));
          if (workloadDept === 'Computer Sciences') return subjectsString.includes('Computer');
          return true;
        });

        return (
          <div className="space-y-6" id="workload-report-main-output">
            {/* Visual Overview cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Lecturers Analysed</span>
                  <div className="text-2xl font-black text-slate-900 mt-1">{deptFilteredTeachers.length}</div>
                </div>
                <div className="text-[10px] text-indigo-700 font-bold font-mono mt-2">Active Faculty Registrations</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Assigned Modules</span>
                  <div className="text-2xl font-black text-slate-900 mt-1">
                    {deptFilteredTeachers.reduce((acc, currentVal) => acc + ((currentVal.assignedSubjects || []).length || 1), 0)}
                  </div>
                </div>
                <div className="text-[10px] text-emerald-700 font-bold font-mono mt-2">Class Lectures Allocated</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Average Contact Load</span>
                  <div className="text-2xl font-black text-slate-900 mt-1">18.5 Hrs</div>
                </div>
                <div className="text-[10px] text-indigo-700 font-bold font-mono mt-2">Standard Period Standard</div>
              </div>
            </div>

            {/* Print ready stylesheet table */}
            <div className="bg-white border border-slate-250 p-6 sm:p-10 rounded-3xl" id="workload-full-table-area">
              <div className="text-center pb-6 border-b border-slate-200 mb-6">
                <span className="text-[11px] font-bold text-indigo-750 uppercase tracking-widest font-mono">FACULTY OF INSTRUCTION AND SCHOLASTICS</span>
                <h4 className="text-base font-black text-slate-950 mt-1 uppercase tracking-tight">Lecturer Period Workload Summary Report</h4>
                <p className="text-[9.5px] text-slate-400 font-mono mt-1">GIRLS CADET COLLEGE PORTAL • DEPT: {workloadDept.toUpperCase()} • COMPILED: {new Date().toLocaleDateString()}</p>
              </div>

              {deptFilteredTeachers.length === 0 ? (
                <div className="text-center py-12 text-slate-400 italic">No registered instructors matching your department criteria.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b-2 border-slate-900 pb-2 text-[10.5px] font-black text-slate-950 uppercase">
                        <th className="py-3">Faculty ID</th>
                        <th className="py-3">Lecturer Name</th>
                        <th className="py-3">Designation</th>
                        <th className="py-3">Subject Specialty</th>
                        <th className="py-3">Assigned Duties</th>
                        <th className="py-3 text-center">Classes Assigned</th>
                        <th className="py-3 text-center">Periods / Week</th>
                        <th className="py-3 text-right">Load Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {deptFilteredTeachers.map((t, index) => {
                        // Generate deterministic values for teaching loads
                        const codeVal = parseInt(t.id.split('-')[1]) || index;
                        const periodsVal = 14 + (codeVal % 9);
                        const numClasses = 3 + (codeVal % 2);
                        const pctLoad = Number(((periodsVal / 24) * 100).toFixed(0));

                        // Find all administrative duties for the teacher
                        const adminDuties = (duties || []).filter(d => d.teacherId === t.id || d.teacherName === t.fullName);

                        // Find all substitute coverages
                        const subCoverages = (substitutes || []).filter(s => s.substituteTeacherId === t.id || s.substituteTeacherName === t.fullName);

                        const hasAnyDuties = adminDuties.length > 0 || subCoverages.length > 0;

                        return (
                          <tr key={t.id} className="text-slate-800 hover:bg-slate-50/50">
                            <td className="py-4 font-mono font-bold text-indigo-800">{t.id}</td>
                            <td className="py-4 font-black text-slate-950">{t.fullName}</td>
                            <td className="py-4 font-semibold text-slate-700">{t.designation || 'Lecturer'}</td>
                            <td className="py-4 text-emerald-850 font-bold">{t.assignedSubjects?.join(', ') || 'N/A'}</td>
                            <td className="py-4">
                              {hasAnyDuties ? (
                                <div className="flex flex-col gap-1.5 max-w-[280px]">
                                  {adminDuties.length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                      {adminDuties.map((d) => (
                                        <span key={d.id} className={`inline-block px-1.5 py-0.5 rounded text-[9.5px] border font-sans ${
                                          d.status === 'Active' 
                                            ? 'bg-indigo-50 text-indigo-800 font-bold border-indigo-100' 
                                            : 'bg-neutral-50 text-neutral-400 border-neutral-200 line-through'
                                        }`} title={`Status: ${d.status}`}>
                                          {d.dutyType}: {d.assignmentDetails} {d.status === 'Relieved' && '(Relieved)'}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  {subCoverages.length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                      {subCoverages.map((s) => (
                                        <span key={s.id} className={`inline-block px-1.5 py-0.5 rounded text-[9.5px] border font-sans font-bold ${
                                          s.status === 'Completed' 
                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                            : s.status === 'Cancelled'
                                              ? 'bg-rose-50 text-rose-500 border-rose-200 line-through'
                                              : 'bg-amber-50 text-amber-800 border-amber-200 animate-pulse'
                                        }`} title={`Substitution class date: ${s.date} [${s.status}]`}>
                                          Sub: Class {s.classLevel}-{s.section} P{s.period} {s.subject ? `(${s.subject})` : ''}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-slate-400 italic text-[10px]">None Assigned</span>
                              )}
                            </td>
                            <td className="py-4 text-center font-mono">{numClasses} core classes</td>
                            <td className="py-4 text-center font-mono font-bold">{periodsVal} periods</td>
                            <td className="py-4 text-right">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${pctLoad > 85 ? 'bg-amber-100 text-amber-800' : pctLoad < 65 ? 'bg-slate-100 text-slate-700' : 'bg-emerald-100 text-emerald-800'}`}>
                                {pctLoad}% ({pctLoad > 85 ? 'OVERALLOCATED' : 'BALANCED'})
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Authorizations */}
              <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 text-center text-[10.5px] font-mono leading-relaxed uppercase">
                <div>
                  <br /><br />
                  <p className="border-t border-slate-900 pt-2 font-black text-slate-950">DIRECTOR OF STUDIES (DoS)</p>
                </div>
                <div>
                  <br /><br />
                  <p className="border-t border-slate-900 pt-2 font-black text-slate-950">PRINCIPAL ADMINISTRATIVE COMMANDER</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {reportSubTab === 'facultyleaves' && (() => {
        if (!facultyleavesGenerated) {
          return (
            <div className="bg-white p-12 text-center rounded-3xl border border-dashed border-slate-200">
              <Clipboard className="mx-auto text-slate-350 mb-3" size={48} />
              <p className="text-slate-500 font-bold">No Faculty Leaves & Attendance Accountability Report Generated</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Please identify scope parameters and click "Generate Absence Report" above to compile active records.</p>
            </div>
          );
        }

        // Filter leave records
        const matchingLeaves = facultyLeaves.filter(lv => {
          if (facultyleavesScope === 'all') return true;
          if (facultyleavesScope === 'individual') {
            return lv.teacherId === facultyleavesTeacherId;
          }
          if (facultyleavesScope === 'department') {
            const correspondingTeacher = teachers.find(t => t.id === lv.teacherId);
            if (!correspondingTeacher) return false;
            if (facultyleavesDept === 'All') return true;
            const subjectsString = correspondingTeacher.assignedSubjects?.join(', ') || '';
            return subjectsString.includes(facultyleavesDept);
          }
          return true;
        });

        return (
          <div className="space-y-6" id="leaves-report-main-output">
            {/* Summary counters */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <span className="text-[9.5px] text-slate-400 font-black tracking-wider uppercase font-mono">Incident count</span>
                <div className="text-xl font-black text-slate-950 mt-0.5">{matchingLeaves.length} records</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <span className="text-[9.5px] text-emerald-800 font-black tracking-wider uppercase font-mono">Approved absences</span>
                <div className="text-xl font-black text-emerald-800 mt-0.5">
                  {matchingLeaves.filter(l => l.status === 'Approved').length} counts
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <span className="text-[9.5px] text-amber-600 font-black tracking-wider uppercase font-mono">Awaiting Review</span>
                <div className="text-xl font-black text-amber-700 mt-0.5">
                  {matchingLeaves.filter(l => l.status === 'Pending').length} counts
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <span className="text-[9.5px] text-red-600 font-black tracking-wider uppercase font-mono">Declined Requests</span>
                <div className="text-xl font-black text-red-700 mt-0.5">
                  {matchingLeaves.filter(l => l.status === 'Declined').length} counts
                </div>
              </div>
            </div>

            {/* Print safe ledger */}
            <div className="bg-white border border-slate-250 p-6 sm:p-10 rounded-3xl" id="leaves-full-table-area">
              <div className="text-center pb-6 border-b border-slate-200 mb-6">
                <span className="text-[11px] font-bold text-indigo-755 uppercase tracking-widest font-mono">ADMINISTRATIVE LEAVE LEDGER SUMMARY</span>
                <h4 className="text-base font-black text-slate-950 mt-1 uppercase tracking-tight">Faculty Attendance Absence & Leave Ledger</h4>
                <p className="text-[9.5px] text-slate-400 font-mono mt-1">GIRLS CADET COLLEGE EXECUTIVE GATE - COMPILED {new Date().toLocaleDateString()}</p>
              </div>

              {matchingLeaves.length === 0 ? (
                <div className="text-center py-12 text-slate-450 italic font-medium">No historical leave logs registered or found matching selection scope.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-slate-900 text-slate-950 text-[10px] font-black uppercase">
                        <th className="py-2.5">Filing Ref</th>
                        <th className="py-2.5">Lecturer</th>
                        <th className="py-2.5">Subject Specialty</th>
                        <th className="py-2.5">Leave Type</th>
                        <th className="py-2.5">Calendar Dates</th>
                        <th className="py-2.5">Status Check</th>
                        <th className="py-2.5">Authority Trails</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {matchingLeaves.map(lv => {
                        const tInfo = teachers.find(t => t.id === lv.teacherId);
                        return (
                          <tr key={lv.id} className="text-slate-800 hover:bg-slate-50/50">
                            <td className="py-3 font-mono text-xs font-bold text-indigo-850">{lv.id}</td>
                            <td className="py-3">
                              <span className="font-extrabold text-slate-950 block">{tInfo?.fullName || 'Unknown Officer'}</span>
                              <span className="text-[9.5px] text-slate-400 font-mono italic">{tInfo?.designation || 'Lecturer'}</span>
                            </td>
                            <td className="py-3 text-neutral-600 font-medium">{tInfo?.assignedSubjects?.join(', ') || 'N/A'}</td>
                            <td className="py-3">
                              <span className="font-semibold block text-slate-800">{lv.leaveType} Absences</span>
                              <span className="text-[9.5px] text-slate-400 leading-normal block max-w-xs">{lv.reason}</span>
                            </td>
                            <td className="py-3 font-mono font-medium text-slate-700">
                              {lv.startDate} to {lv.endDate}
                            </td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase ${lv.status === 'Approved' ? 'bg-emerald-100 text-emerald-850' : lv.status === 'Declined' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-850'}`}>
                                {lv.status}
                              </span>
                            </td>
                            <td className="py-3">
                              <span className="text-indigo-950 font-bold block">{lv.authorizedBy || 'Pending Assessment'}</span>
                              <span className="text-[9.5px] text-slate-500 italic block">{lv.remarks || 'No notes'}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Authorizations */}
              <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 text-center text-[10.5px] font-mono leading-relaxed uppercase">
                <div>
                  <br /><br />
                  <p className="border-t border-slate-900 pt-2 font-black text-slate-950">ADJUTANT GENERAL RECORD COMPTROLLER</p>
                </div>
                <div>
                  <br /><br />
                  <p className="border-t border-slate-900 pt-2 font-black text-slate-950">OFFICE OF GENERAL ADMINISTRATION</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {reportSubTab === 'meritlist' && (() => {
        if (!meritGenerated) {
          return (
            <div className="bg-white p-12 text-center rounded-3xl border border-dashed border-slate-200">
              <Award className="mx-auto text-slate-350 mb-3" size={48} />
              <p className="text-slate-500 font-bold">No Scholastic Merit List Calculated</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Please identify selection view parameters and click "Calculate Merit List" above.</p>
            </div>
          );
        }

        // Calculate and sort cadets
        const computedCadets = cadets.map(c => {
          const runMarksState = marks.filter(m => m.kitNumber === c.kitNumber);
          let totalObt = 0;
          let totalMax = 0;
          let examTaken = 'CP1';

          if (runMarksState.length > 0) {
            runMarksState.forEach(run => {
              examTaken = run.examType;
              Object.values(run.subjects).forEach((sub: any) => {
                totalObt += sub.obtainedMarks;
                totalMax += sub.totalMarks;
              });
            });
          } else {
            // High-fidelity fallback based deterministically on kit number for stable calculations
            const keyNum = parseInt(c.kitNumber) || 101;
            totalObt = 380 + (keyNum % 95);
            totalMax = 500;
          }

          const pct = totalMax > 0 ? (totalObt / totalMax) * 100 : 75.0;

          return {
            cadet: c,
            totalObt,
            totalMax,
            examTaken,
            percentage: Number(pct.toFixed(2))
          };
        });

        // Filter list based on Scope
        const filteredComputed = computedCadets.filter(item => {
          if (meritScope === 'class') {
            const { classLevel } = getCadetClassAndSection(item.cadet, marks);
            return classLevel === meritClass;
          }
          if (meritScope === 'batch') {
            if (meritBatch === 'All') return true;
            return item.cadet.batch.includes(meritBatch);
          }
          return true;
        });

        // Sort descending
        const sortedMerit = filteredComputed
          .sort((a,b) => b.percentage - a.percentage)
          .slice(0, meritLimit);

        return (
          <div className="space-y-6" id="merit-report-main-output">
            {/* High Excellency Banner Card */}
            {sortedMerit[0] && (
              <div className="bg-indigo-950 text-white p-6 sm:p-8 rounded-3xl border border-indigo-800 shadow-xl flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3.5 bg-amber-500 rounded-2xl text-slate-950 text-2xl font-black shadow-lg">👑 #1</div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-amber-400 font-mono tracking-widest block">Academic Gold Medalist of current selection</span>
                    <h5 className="text-lg font-black tracking-tight">{sortedMerit[0].cadet.fullName}</h5>
                    <p className="text-xs text-slate-350">Kit {sortedMerit[0].cadet.kitNumber} • {sortedMerit[0].cadet.batch} • {sortedMerit[0].percentage}% Performance</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[9.5px] uppercase text-indigo-400 font-mono tracking-widest block font-bold">Accumulated Marksheet Score</span>
                  <div className="text-2xl font-black text-amber-300 font-mono">{sortedMerit[0].totalObt} / {sortedMerit[0].totalMax}</div>
                </div>
              </div>
            )}

            {/* Print safe ledger Sheet */}
            <div className="bg-white border border-slate-250 p-6 sm:p-10 rounded-3xl animate-scale-up-fast" id="merit-full-table-area">
              <div className="text-center pb-6 border-b border-slate-200 mb-6">
                <span className="text-[11px] font-bold text-indigo-755 uppercase tracking-widest font-mono font-mono">ORDER OF ACADEMIC EXCELLENCE & MERITS</span>
                <h4 className="text-base font-black text-slate-950 mt-1 uppercase tracking-tight">Scholastic General Merit List Roll</h4>
                <p className="text-[9.5px] text-slate-400 font-mono mt-1">GIRLS CADET COLLEGE SCHOLASTIC DIVISION • COMPILED {new Date().toLocaleDateString()}</p>
              </div>

              {sortedMerit.length === 0 ? (
                <div className="text-center py-12 text-slate-400 italic">No academic performance tracking entries logged. Ensure marks are seeded.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b-2 border-slate-900 text-slate-950 text-[10px] font-black uppercase">
                        <th className="py-3 w-16 text-center">Rank</th>
                        <th className="py-3 w-28 text-center">Kit Code</th>
                        <th className="py-3">Cadet Nominee Name</th>
                        <th className="py-3">Squadron / Batch</th>
                        <th className="py-3 text-center">Class / Section</th>
                        <th className="py-3 text-center">Calculated Marks</th>
                        <th className="py-3 text-right">Scholastic Percentage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sortedMerit.map((item, sortedIdx) => {
                        const rankNum = sortedIdx + 1;
                        const { classLevel, section } = getCadetClassAndSection(item.cadet, marks);

                        return (
                          <tr key={item.cadet.id} className="text-slate-800 hover:bg-slate-50/50">
                            <td className="py-3.5 text-center">
                              <span className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-black font-mono ${rankNum === 1 ? 'bg-amber-100 text-amber-800 border border-amber-200' : rankNum === 2 ? 'bg-slate-200 text-slate-800' : rankNum === 3 ? 'bg-amber-50 text-amber-700' : 'text-slate-500'}`}>
                                {rankNum}
                              </span>
                            </td>
                            <td className="py-3.5 text-center font-mono font-bold text-indigo-800">Kit {item.cadet.kitNumber}</td>
                            <td className="py-3.5">
                              <strong className="text-slate-950 font-black block">{item.cadet.fullName}</strong>
                              <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">{item.cadet.district}, {item.cadet.province} Provinces</span>
                            </td>
                            <td className="py-3.5 font-bold text-indigo-950">{item.cadet.batch}</td>
                            <td className="py-3.5 text-center font-mono">Class {classLevel}-{section}</td>
                            <td className="py-3.5 text-center font-mono font-semibold text-slate-700">{item.totalObt} / {item.totalMax}</td>
                            <td className="py-3.5 text-right text-indigo-900 font-black font-mono text-sm">
                              {item.percentage}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Formal verification seals */}
              <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 text-center text-[10.5px] font-mono leading-relaxed uppercase">
                <div>
                  <br /><br />
                  <p className="border-t border-slate-900 pt-2 font-black text-slate-950">BOARD OF EXAMINERS & CONTROLLER</p>
                </div>
                <div>
                  <br /><br />
                  <p className="border-t border-slate-900 pt-2 font-black text-slate-950">OFFICE OF COMMANDING ADJUTANT</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {reportSubTab === 'certificates' && (() => {
        const cdt = cadets.find(c => c.kitNumber === certKit) || cadets[0];
        if (!cdt) {
          return (
            <div className="bg-white p-12 text-center text-neutral-450 italic rounded-2xl border">
              No cadets registered. Add cadets in Cadet Management to view certificates.
            </div>
          );
        }

        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-indigo-50 border border-indigo-100 p-4 rounded-xl print:hidden">
              <span className="text-xs font-semibold text-indigo-955 font-sans">
                🏅 Certificate generated with custom configured metadata. Perfect for display or printing.
              </span>
              <button 
                onClick={() => handlePrintCertificate(cdt)}
                className="bg-indigo-900 hover:bg-indigo-950 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                <Download size={14} /> Print Certificate (PDF)
              </button>
            </div>

            <div className="bg-amber-50/20 rounded-3xl border-4 border-double border-amber-600 p-12 shadow-md max-w-4xl mx-auto relative overflow-hidden space-y-8 font-serif text-slate-800">
              {/* Decorative Corner Ornaments */}
              <div className="absolute top-4 left-4 text-amber-600 text-lg font-black opacity-35">🙠</div>
              <div className="absolute top-4 right-4 text-amber-600 text-lg font-black opacity-35">🙢</div>
              <div className="absolute bottom-4 left-4 text-amber-600 text-lg font-black opacity-35">🙡</div>
              <div className="absolute bottom-4 right-4 text-amber-600 text-lg font-black opacity-35">🙣</div>

              {/* Header Crest */}
              <div className="text-center space-y-2">
                <div className="mx-auto w-16 h-16 bg-indigo-955 rounded-full flex items-center justify-center text-amber-400 font-serif font-black text-2xl border-2 border-amber-400 shadow-sm">
                  ★
                </div>
                <h2 className="text-3xl font-black text-indigo-955 uppercase tracking-wider">Garrison Girls Cadet College</h2>
                <p className="text-xs font-bold text-amber-800 uppercase tracking-widest font-sans">Tarbela Cantt, Pakistan</p>
                <div className="w-48 h-0.5 bg-amber-600 mx-auto opacity-60"></div>
              </div>

              {/* Title of Certificate */}
              <div className="text-center space-y-1">
                <h3 className="text-2xl font-bold italic text-amber-900">
                  {certType === 'character' && "Character & Conduct Certificate"}
                  {certType === 'provisional' && "Provisional Board Certificate"}
                  {certType === 'leaving' && "College Leaving Certificate"}
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-sans">Official Institutional Records division</p>
              </div>

              {/* Body Content */}
              <div className="text-sm leading-8 text-justify max-w-2xl mx-auto space-y-4">
                {certType === 'character' && (
                  <p>
                    Certified that <strong className="text-slate-950 underline decoration-dotted">{cdt.fullName}</strong>, 
                    daughter of <strong className="text-slate-950 underline decoration-dotted">{cdt.parentInfo.fatherName}</strong>, 
                    bearing Kit Number <strong className="text-indigo-900 font-mono underline decoration-dotted font-mono">Kit-{cdt.kitNumber}</strong> 
                    was a student of this college from <strong className="underline decoration-dotted">{cdt.entryYear}</strong> to <strong className="underline decoration-dotted">2026</strong>. 
                    During her tenure of residency at the Cadet House, her conduct was found to be <strong className="text-indigo-900 underline">{charConduct || 'Excellent'}</strong>. 
                    She demonstrated high-standard discipline, moral integrity, and actively participated in <strong className="underline">{charSports || 'General Athletics'}</strong>. 
                    To the best of our knowledge and college ledger records, she bears a <strong className="underline">{charMoral || 'sterling moral character'}</strong>. 
                    We wish her success and prosperity in her prospective academic and career pursuits.
                  </p>
                )}

                {certType === 'provisional' && (
                  <p>
                    This is to provisionally certify that <strong className="text-slate-950 underline decoration-dotted">{cdt.fullName}</strong>, 
                    daughter of <strong className="text-slate-950 underline decoration-dotted">{cdt.parentInfo.fatherName}</strong>, 
                    having College Kit Registration Number <strong className="text-indigo-900 font-mono underline decoration-dotted font-mono">Kit-{cdt.kitNumber}</strong>, 
                    has successfully qualified and cleared the <strong className="text-indigo-900 underline">{provExam || 'Secondary School Certificate (SSC) Annual Examination'}</strong> 
                    conducted under the supervision of Federal Board of Intermediate and Secondary Education. 
                    She appeared under Board Roll Number <strong className="font-mono font-bold underline">{provRollNo || '612984'}</strong> in the year <strong className="underline">{provYear || '2026'}</strong> 
                    and obtained a merit assessment score of <strong className="underline">{provGrade || 'Grade A+ (982/1100 marks)'}</strong>. 
                    This certificate is issued provisionally prior to the publication and dispatch of the formal Board Gazette ledger.
                  </p>
                )}

                {certType === 'leaving' && (
                  <p>
                    Certified that <strong className="text-slate-950 underline decoration-dotted">{cdt.fullName}</strong>, 
                    daughter of <strong className="text-slate-950 underline decoration-dotted">{cdt.parentInfo.fatherName}</strong>, 
                    holding registration code <strong className="text-indigo-900 font-mono underline decoration-dotted font-mono">Kit-{cdt.kitNumber}</strong>, 
                    is officially discharged and leaving this college on <strong className="font-mono font-bold underline">{leaveDate || '2026-06-15'}</strong> 
                    owing to the following reason: <strong className="text-indigo-950 underline">{leaveReason || 'Completion of Intermediate Course of Study'}</strong>. 
                    She was studying in <strong className="underline">{leaveClass || 'Class 10 (Section A)'}</strong> at the time of discharge. 
                    All outstanding college accounts, library clearance, and mess dues have been duly audited and cleared. 
                    Status: <strong className="text-emerald-800 underline font-sans text-xs font-bold uppercase">{leaveDuesClear || 'All college dues have been cleared.'}</strong>
                  </p>
                )}
              </div>

              {/* Seals & Signatures Row */}
              <div className="flex justify-between items-end pt-12 text-[10.5px] uppercase font-sans tracking-wider text-slate-500 max-w-2xl mx-auto">
                <div className="text-center w-32">
                  <div className="h-10"></div>
                  <p className="border-t border-amber-600/40 pt-2 font-bold text-slate-700">Class Advisor</p>
                </div>
                <div className="text-center w-28 flex flex-col items-center">
                  {/* Embossed Round Stamp Seal */}
                  <div className="w-16 h-16 border-2 border-dashed border-amber-600 rounded-full flex items-center justify-center text-[8px] font-mono text-amber-600 font-bold leading-3 text-center p-1 rotate-12 opacity-80 mb-2">
                    Garrison GGCC SEAL
                  </div>
                  <p className="font-mono text-[9px] text-amber-700">OFFICIAL STAMP</p>
                </div>
                <div className="text-center w-36">
                  <div className="h-10"></div>
                  <p className="border-t border-amber-600/40 pt-2 font-black text-indigo-955">Commandant Principal</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {reportSubTab === 'housemasterduties' && (() => {
        const houseDuties = (duties || []).filter(d => d.dutyType === 'House Master');
        const activeCount = houseDuties.filter(d => d.status === 'Active').length;
        const relievedCount = houseDuties.filter(d => d.status === 'Relieved').length;

        return (
          <div className="space-y-6" id="report-print-area">
            {/* Stats Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:hidden">
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-700 font-bold">Total House Masters Assigned</span>
                  <p className="text-2xl font-black text-indigo-900 mt-1">{houseDuties.length}</p>
                </div>
                <Home className="text-indigo-400" size={36} />
              </div>
              <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-700 font-bold">Active House Masters</span>
                  <p className="text-2xl font-black text-emerald-900 mt-1">{activeCount}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">●</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold">Relieved House Masters</span>
                  <p className="text-2xl font-black text-slate-700 mt-1">{relievedCount}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-lg">✓</div>
              </div>
            </div>

            {/* Formal College Header for Print */}
            <div className="hidden print:block text-center space-y-2 border-b-2 border-slate-800 pb-4 mb-6">
              <h2 className="text-2xl font-serif font-black uppercase text-slate-900">Garrison Girls Cadet College</h2>
              <p className="text-xs font-bold tracking-widest text-slate-500 uppercase">Tarbela Cantt, Pakistan</p>
              <h3 className="text-base font-bold italic text-slate-700 mt-1">Official House Master Duties Allocation Report</h3>
              <p className="text-[10px] text-slate-400 font-mono">Date Compiled: {new Date().toLocaleDateString()}</p>
            </div>

            {/* Report Content Table */}
            <div className="bg-white rounded-2xl border border-slate-150 overflow-hidden shadow-2xs">
              <div className="p-4 bg-slate-50 border-b flex justify-between items-center print:hidden">
                <span className="font-sans font-bold text-slate-800 text-xs">House Master Duties Ledger</span>
                <span className="text-[10px] text-slate-400 font-mono">Total Records: {houseDuties.length}</span>
              </div>

              {houseDuties.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <Home className="mx-auto text-slate-300 mb-2" size={32} />
                  <p className="font-bold text-slate-500">No House Master Allocations Found</p>
                  <p className="text-xs text-slate-400 mt-1">Please configure House Master duty allocations in the Staff Faculty Duties Desk module.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/70 border-b text-slate-500 uppercase font-bold text-[10px] tracking-wider">
                        <th className="py-3 px-4">Duty ID</th>
                        <th className="py-3 px-4">Instructor ID</th>
                        <th className="py-3 px-4">Instructor Name</th>
                        <th className="py-3 px-4">Assigned House</th>
                        <th className="py-3 px-4">Allocation Date</th>
                        <th className="py-3 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {houseDuties.map(d => (
                        <tr key={d.id} className="border-b hover:bg-slate-50/20">
                          <td className="py-3 px-4 font-mono font-bold text-indigo-900">{d.id}</td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-500">{d.teacherId}</td>
                          <td className="py-3 px-4 font-bold text-slate-800">{d.teacherName}</td>
                          <td className="py-3 px-4 font-semibold text-indigo-900">{d.assignmentDetails}</td>
                          <td className="py-3 px-4 text-slate-500 font-semibold">{d.assignedDate}</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                              d.status === 'Active' ? 'bg-emerald-50 text-emerald-800 border border-emerald-250' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {d.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {reportSubTab === 'substituteclasses' && (() => {
        const subs = substitutes || [];
        const completedCount = subs.filter(s => s.status === 'Completed').length;
        const scheduledCount = subs.filter(s => s.status === 'Scheduled').length;

        return (
          <div className="space-y-6" id="report-print-area">
            {/* Stats Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:hidden">
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-700 font-bold">Total Substitution Logs</span>
                  <p className="text-2xl font-black text-indigo-900 mt-1">{subs.length}</p>
                </div>
                <RefreshCw className="text-indigo-400" size={36} />
              </div>
              <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-700 font-bold">Covered (Completed)</span>
                  <p className="text-2xl font-black text-emerald-900 mt-1">{completedCount}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">✓</div>
              </div>
              <div className="bg-sky-50 p-4 rounded-xl border border-sky-150 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-sky-600 font-bold">Scheduled (Upcoming)</span>
                  <p className="text-2xl font-black text-sky-800 mt-1">{scheduledCount}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-bold text-lg">⌚</div>
              </div>
            </div>

            {/* Formal College Header for Print */}
            <div className="hidden print:block text-center space-y-2 border-b-2 border-slate-800 pb-4 mb-6">
              <h2 className="text-2xl font-serif font-black uppercase text-slate-900">Garrison Girls Cadet College</h2>
              <p className="text-xs font-bold tracking-widest text-slate-500 uppercase">Tarbela Cantt, Pakistan</p>
              <h3 className="text-base font-bold italic text-slate-700 mt-1">Official Faculty Class Substitution & Coverage Report</h3>
              <p className="text-[10px] text-slate-400 font-mono">Date Compiled: {new Date().toLocaleDateString()}</p>
            </div>

            {/* Report Content Table */}
            <div className="bg-white rounded-2xl border border-slate-150 overflow-hidden shadow-2xs">
              <div className="p-4 bg-slate-50 border-b flex justify-between items-center print:hidden">
                <span className="font-sans font-bold text-slate-800 text-xs">Substitution Ledger Logs</span>
                <span className="text-[10px] text-slate-400 font-mono">Total Records: {subs.length}</span>
              </div>

              {subs.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <RefreshCw className="mx-auto text-slate-300 mb-2" size={32} />
                  <p className="font-bold text-slate-500">No Substitution Records Found</p>
                  <p className="text-xs text-slate-400 mt-1">Please log class substitutions or assign coverage desks in the Staff Faculty Duties Desk module.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/70 border-b text-slate-500 uppercase font-bold text-[10px] tracking-wider">
                        <th className="py-3 px-4">Absent Instructor</th>
                        <th className="py-3 px-4">Substitute Instructor</th>
                        <th className="py-3 px-4">Subject</th>
                        <th className="py-3 px-4">Class</th>
                        <th className="py-3 px-4">Section</th>
                        <th className="py-3 px-4 text-center">Period</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Reason for Absence</th>
                        <th className="py-3 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subs.map(s => (
                        <tr key={s.id} className="border-b hover:bg-slate-50/20">
                          <td className="py-3 px-4 font-bold text-rose-700">{s.absentTeacherName}</td>
                          <td className="py-3 px-4 font-bold text-emerald-850">{s.substituteTeacherName}</td>
                          <td className="py-3 px-4 font-bold text-slate-750">{s.subject || '--'}</td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-500">Class {s.classLevel}</td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-500">Section {s.section}</td>
                          <td className="py-3 px-4 text-center font-bold text-slate-800 font-mono">P-{s.period}</td>
                          <td className="py-3 px-4 text-slate-500 font-mono font-bold">{s.date}</td>
                          <td className="py-3 px-4 text-slate-500 italic font-medium">{s.reason}</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                              s.status === 'Completed' ? 'bg-emerald-50 text-emerald-800 border border-emerald-250' :
                              s.status === 'Scheduled' ? 'bg-blue-50 text-blue-850 border border-blue-250' :
                              'bg-rose-50 text-rose-800 border border-rose-250'
                            }`}>
                              {s.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {reportSubTab === 'promotions' && (() => {
        const { title, headers, rows } = getActiveReportData();
        const totalChecked = rows.length;
        const totalEligible = rows.filter(r => r[10].includes("ELIGIBLE")).length;
        const totalIneligible = totalChecked - totalEligible;

        return (
          <div className="space-y-6" id="report-print-area">
            {/* Promotion Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:hidden">
              <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-2xs">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold block">Total Checked Cadets</span>
                <span className="text-2xl font-black text-slate-800 mt-1 block">
                  {totalChecked} <span className="text-xs text-slate-400 font-bold">Students</span>
                </span>
              </div>
              <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-150 shadow-2xs">
                <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-600 font-bold block">Eligible for Promotion</span>
                <span className="text-2xl font-black text-emerald-800 mt-1 block">
                  {totalEligible} <span className="text-xs text-emerald-500 font-bold">Pass ({(totalChecked > 0 ? (totalEligible / totalChecked) * 100 : 0).toFixed(1)}%)</span>
                </span>
              </div>
              <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-150 shadow-2xs">
                <span className="text-[10px] uppercase font-mono tracking-wider text-rose-600 font-bold block">Ineligible (Failed/Incomplete)</span>
                <span className="text-2xl font-black text-rose-800 mt-1 block">
                  {totalIneligible} <span className="text-xs text-rose-500 font-bold">Fail ({(totalChecked > 0 ? (totalIneligible / totalChecked) * 100 : 0).toFixed(1)}%)</span>
                </span>
              </div>
            </div>

            {/* Print Header */}
            <div className="hidden print:block text-center space-y-2 border-b-2 border-slate-800 pb-4 mb-6">
              <h2 className="text-2xl font-serif font-black uppercase text-slate-900">Garrison Girls Cadet College</h2>
              <p className="text-xs font-bold tracking-widest text-slate-500 uppercase">Tarbela Cantt, Pakistan</p>
              <h3 className="text-base font-bold italic text-slate-700 mt-1">{title}</h3>
              <p className="text-[10px] text-slate-400 font-mono">Date Compiled: {new Date().toLocaleDateString()}</p>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs page-break-inside-avoid">
              <div className="p-4 bg-slate-50 border-b flex justify-between items-center">
                <h4 className="font-sans font-bold text-slate-800 text-sm uppercase tracking-wide">Promotion Eligibility Registry Ledger</h4>
                <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-1 rounded font-bold">Criteria: 50% Overall Cumulative Marks across CP1, Midterm, CP2 & Pre-Board</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/85 text-slate-600 font-bold border-b uppercase font-mono text-[10px]">
                      <th className="p-3">Kit No</th>
                      <th className="p-3">Cadet Name</th>
                      <th className="p-3">Class-Sec</th>
                      <th className="p-3">CP1</th>
                      <th className="p-3">Midterm</th>
                      <th className="p-3">CP2</th>
                      <th className="p-3">Pre-Board</th>
                      <th className="p-3">All Exams?</th>
                      <th className="p-3">Marks</th>
                      <th className="p-3">Pct</th>
                      <th className="p-3 text-right">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                    {rows.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="p-8 text-center text-slate-400 italic">No cadets match the promotion criteria filters.</td>
                      </tr>
                    ) : (
                      rows.map((row, idx) => {
                        const isEligible = row[10].includes("ELIGIBLE");
                        return (
                          <tr key={idx} className="hover:bg-slate-50/50 transition">
                            <td className="p-3 font-mono">{row[0]}</td>
                            <td className="p-3 font-bold text-slate-900">{row[1]}</td>
                            <td className="p-3">{row[2]}</td>
                            <td className="p-3">
                              <span className={`px-1.5 py-0.5 rounded font-bold ${row[3] === 'Yes' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>{row[3]}</span>
                            </td>
                            <td className="p-3">
                              <span className={`px-1.5 py-0.5 rounded font-bold ${row[4] === 'Yes' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>{row[4]}</span>
                            </td>
                            <td className="p-3">
                              <span className={`px-1.5 py-0.5 rounded font-bold ${row[5] === 'Yes' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>{row[5]}</span>
                            </td>
                            <td className="p-3">
                              <span className={`px-1.5 py-0.5 rounded font-bold ${row[6] === 'Yes' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>{row[6]}</span>
                            </td>
                            <td className="p-3 font-mono">{row[7]}</td>
                            <td className="p-3 font-mono">{row[8]}</td>
                            <td className="p-3 font-bold text-indigo-700 font-mono">{row[9]}</td>
                            <td className="p-3 text-right">
                              <span className={`inline-block px-2.5 py-1 rounded font-bold text-[10px] uppercase tracking-wide ${isEligible ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                                {isEligible ? 'Promoted' : 'Not Promoted'}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Signature Area */}
            <div className="hidden print:grid grid-cols-2 gap-12 pt-16 text-xs text-center font-sans font-bold text-slate-800">
              <div className="space-y-1">
                <div className="border-t border-slate-400 w-48 mx-auto mt-8"></div>
                <p className="uppercase text-[10px] tracking-wider">Controller of Examinations</p>
                <p className="text-[9px] text-slate-400">Garrison Girls Cadet College</p>
              </div>
              <div className="space-y-1">
                <div className="border-t border-slate-400 w-48 mx-auto mt-8"></div>
                <p className="uppercase text-[10px] tracking-wider">Vice Principal / Principal Approval</p>
                <p className="text-[9px] text-slate-400">Garrison Girls Cadet College</p>
              </div>
            </div>
          </div>
        );
      })()}

      {reportSubTab === 'fallInReports' && (() => {
        const periods = [
          { key: 'breakfast', label: 'Breakfast Roll Call', icon: Coffee, color: 'from-amber-500 to-orange-600', textColor: 'text-amber-700', bgColor: 'bg-amber-50/50', borderAccent: 'border-amber-200' },
          { key: 'sports', label: 'Sports Roll Call', icon: Activity, color: 'from-emerald-500 to-teal-600', textColor: 'text-emerald-700', bgColor: 'bg-emerald-50/50', borderAccent: 'border-emerald-200' },
          { key: 'lightsOff', label: 'Lights Off Roll Call', icon: Moon, color: 'from-indigo-500 to-blue-600', textColor: 'text-indigo-700', bgColor: 'bg-indigo-50/50', borderAccent: 'border-indigo-200' },
          { key: 'ptDrill', label: 'PT & Drill Roll Call', icon: Shield, color: 'from-rose-500 to-red-600', textColor: 'text-rose-700', bgColor: 'bg-rose-50/50', borderAccent: 'border-rose-200' }
        ] as const;

        const activeHouseMaster = houseMasters[selectedReportHouse] || '';

        // Derive stats for graphs
        const weeklyData = getWeeklyData(selectedReportHouse, selectedReportDate);
        const monthlyData = getMonthlyData(selectedReportHouse, selectedReportDate);
        const yearlyData = getYearlyData(selectedReportHouse, selectedReportDate);

        // Chart 1: Comparison between all three houses for Weekly Attendance rate
        const h1Weekly = getWeeklyData('Hafsa House', selectedReportDate);
        const h2Weekly = getWeeklyData('Ayesha House', selectedReportDate);
        const h3Weekly = getWeeklyData('Khadija House', selectedReportDate);

        const comparativeWeeklyChartData = h1Weekly.map((item, index) => {
          const h1Val = item.data.breakfast.present;
          const h1Total = item.data.breakfast.total || 45;
          const h2Val = h2Weekly[index]?.data.breakfast.present || 43;
          const h2Total = h2Weekly[index]?.data.breakfast.total || 45;
          const h3Val = h3Weekly[index]?.data.breakfast.present || 41;
          const h3Total = h3Weekly[index]?.data.breakfast.total || 45;

          return {
            dayName: item.dayName.substring(0, 3),
            'Hafsa House': parseFloat(((h1Val / h1Total) * 100).toFixed(1)),
            'Ayesha House': parseFloat(((h2Val / h2Total) * 100).toFixed(1)),
            'Khadija House': parseFloat(((h3Val / h3Total) * 100).toFixed(1)),
          };
        });

        // Chart 2: Monthly Presence/Sick/Leave breakdown
        const monthlyChartData = monthlyData.map(d => {
          const brk = d.data.breakfast;
          return {
            day: `D${d.dayNumber}`,
            Present: brk.present,
            Sick: brk.sick,
            Leave: brk.leave
          };
        });

        // Chart 3: Yearly comparison of attendance rate
        const yearlyH1 = getYearlyData('Hafsa House', selectedReportDate);
        const yearlyH2 = getYearlyData('Ayesha House', selectedReportDate);
        const yearlyH3 = getYearlyData('Khadija House', selectedReportDate);

        const comparativeYearlyChartData = yearlyH1.map((item, index) => {
          return {
            month: item.monthName,
            'Hafsa House': item.attendanceRate,
            'Ayesha House': yearlyH2[index]?.attendanceRate || 95,
            'Khadija House': yearlyH3[index]?.attendanceRate || 94,
          };
        });

        return (
          <div className="space-y-6">
            {/* Filter Panel & Configuration */}
            <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-4 print:hidden">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div>
                  <h3 className="font-sans font-black text-slate-900 text-base uppercase tracking-tight">Report Criteria Configuration</h3>
                  <p className="text-[11px] text-slate-400 font-medium">Select house, reporting interval and target date to pull official cadet daily states.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={downloadFallInReportPDF}
                    className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                  >
                    <Download size={14} /> Download PDF
                  </button>
                  <button
                    onClick={downloadFallInReportWord}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                  >
                    <FileText size={14} /> Download Word (.docx)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
                {/* House Selector */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Active cadet house</label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1 rounded-xl border">
                    {(['Hafsa House', 'Ayesha House', 'Khadija House'] as const).map(h => (
                      <button
                        key={h}
                        onClick={() => setSelectedReportHouse(h)}
                        className={`py-1.5 text-[10px] font-bold rounded-lg transition text-center cursor-pointer ${
                          selectedReportHouse === h
                            ? 'bg-indigo-700 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {h.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interval Selector */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Reporting Interval</label>
                  <div className="grid grid-cols-4 gap-1 bg-slate-50 p-1 rounded-xl border">
                    {(['daily', 'weekly', 'monthly', 'yearly'] as const).map(interval => (
                      <button
                        key={interval}
                        onClick={() => setSelectedInterval(interval)}
                        className={`py-1.5 text-[10px] font-bold rounded-lg transition capitalize text-center cursor-pointer ${
                          selectedInterval === interval
                            ? 'bg-indigo-700 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {interval}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date Picker */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Record Reference Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={selectedReportDate}
                      onChange={(e) => setSelectedReportDate(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100 border text-xs font-medium rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition"
                    />
                  </div>
                </div>

                {/* House Master Name Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Duty House Master Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={activeHouseMaster}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHouseMasters(prev => ({
                          ...prev,
                          [selectedReportHouse]: val
                        }));
                      }}
                      placeholder="Enter House Master name"
                      className="w-full bg-slate-50 hover:bg-slate-100 border text-xs font-semibold rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition text-slate-800"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Edit Period Drawer / Popover (Only for Daily interval and only in view) */}
            {selectedInterval === 'daily' && editingPeriodKey && (
              <div className="bg-indigo-50/50 p-5 rounded-3xl border border-indigo-200/60 shadow-xs space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center border-b pb-2 border-indigo-200/40">
                  <div>
                    <h4 className="text-xs uppercase font-black text-indigo-950 flex items-center gap-1.5">
                      <Edit2 size={13} className="text-indigo-700" /> Editing: {periods.find(p => p.key === editingPeriodKey)?.label}
                    </h4>
                    <p className="text-[10px] text-indigo-650 font-semibold">Verify, update and save the precise cadet states and attendance numbers.</p>
                  </div>
                  <button
                    onClick={() => setEditingPeriodKey(null)}
                    className="text-[10px] text-slate-500 hover:text-slate-800 font-bold bg-white px-2.5 py-1 rounded-lg border shadow-3xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Total Strength</label>
                    <input
                      type="number"
                      value={tempTotal}
                      onChange={(e) => setTempTotal(parseInt(e.target.value) || 0)}
                      className="w-full bg-white border rounded-xl py-1.5 px-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-655"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-emerald-750 uppercase">Present Cadets</label>
                    <input
                      type="number"
                      value={tempPresent}
                      onChange={(e) => setTempPresent(parseInt(e.target.value) || 0)}
                      className="w-full bg-white border rounded-xl py-1.5 px-3 text-xs font-bold text-emerald-800 focus:ring-2 focus:ring-indigo-655"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-rose-700 uppercase">Sick Bay / Rest</label>
                    <input
                      type="number"
                      value={tempSick}
                      onChange={(e) => setTempSick(parseInt(e.target.value) || 0)}
                      className="w-full bg-white border rounded-xl py-1.5 px-3 text-xs font-bold text-rose-800 focus:ring-2 focus:ring-indigo-655"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-blue-700 uppercase">Approved Leaves</label>
                    <input
                      type="number"
                      value={tempLeave}
                      onChange={(e) => setTempLeave(parseInt(e.target.value) || 0)}
                      className="w-full bg-white border rounded-xl py-1.5 px-3 text-xs font-bold text-blue-800 focus:ring-2 focus:ring-indigo-655"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-blue-700 uppercase">Leave Cadet Names (Comma separated)</label>
                    <textarea
                      rows={2}
                      value={tempLeaveCadets}
                      onChange={(e) => setTempLeaveCadets(e.target.value)}
                      placeholder="e.g. Cadet Amara, Cadet Maryam"
                      className="w-full bg-white border rounded-xl p-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-655 resize-none text-slate-800"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-rose-700 uppercase">Sick Bay Cadet Names (Comma separated)</label>
                    <textarea
                      rows={2}
                      value={tempSickCadets}
                      onChange={(e) => setTempSickCadets(e.target.value)}
                      placeholder="e.g. Cadet Zainab, Cadet Fatima"
                      className="w-full bg-white border rounded-xl p-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-655 resize-none text-slate-800"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-indigo-200/30">
                  <button
                    onClick={() => setEditingPeriodKey(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Discard Changes
                  </button>
                  <button
                    onClick={() => saveEditingPeriod(editingPeriodKey)}
                    className="px-5 py-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                  >
                    <Save size={14} /> Save Changes
                  </button>
                </div>
              </div>
            )}

            {/* Render Tab Contents */}
            {selectedInterval === 'daily' && (
              <div className="space-y-6">
                {/* Stats Overview */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
                  {periods.map(p => {
                    const item = activeDailyState[p.key] || { total: 45, present: 43, sick: 1, leave: 1 };
                    const rate = item.total > 0 ? ((item.present / item.total) * 100).toFixed(1) : '100';
                    return (
                      <div key={p.key} className="bg-white p-4 rounded-2xl border border-slate-150 shadow-3xs flex items-center gap-3.5 hover:shadow-xs transition">
                        <div className={`p-3 rounded-xl bg-slate-50 text-slate-700`}>
                          <p.icon size={18} />
                        </div>
                        <div>
                          <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 font-bold block">{p.label}</span>
                          <span className="text-base font-black text-slate-800 block mt-0.5">
                            {item.present} / {item.total} <span className="text-[10px] text-slate-400 font-semibold">({rate}%)</span>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Period Cards List */}
                <div className="space-y-4">
                  {periods.map(p => {
                    const item = activeDailyState[p.key] || { total: 45, present: 45, sick: 0, leave: 0, leaveCadets: '', sickCadets: '' };
                    return (
                      <div key={p.key} className="bg-white rounded-2xl border border-slate-150 overflow-hidden shadow-3xs hover:border-slate-300 transition">
                        <div className="px-5 py-4 bg-slate-50/50 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className={`p-2 rounded-xl ${p.bgColor} ${p.textColor}`}>
                              <p.icon size={15} />
                            </span>
                            <div>
                              <h4 className="font-sans font-extrabold text-slate-800 text-xs sm:text-sm uppercase tracking-wide">{p.label}</h4>
                              <span className="text-[10px] text-slate-400 font-bold block mt-0.5">
                                House: {selectedReportHouse} &bull; Date: {selectedReportDate}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-start">
                            <div className="flex gap-1 text-center font-bold text-[10px]">
                              <span className="bg-slate-100 border text-slate-700 px-2 py-1 rounded-md">Total: {item.total}</span>
                              <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-1 rounded-md">Present: {item.present}</span>
                              <span className="bg-rose-50 border border-rose-200 text-rose-700 px-2 py-1 rounded-md">Sick: {item.sick}</span>
                              <span className="bg-blue-50 border border-blue-200 text-blue-700 px-2 py-1 rounded-md">Leave: {item.leave}</span>
                            </div>
                            <button
                              onClick={() => startEditingPeriod(p.key)}
                              className="px-2.5 py-1 bg-white border hover:bg-slate-50 text-[10px] font-extrabold rounded-lg flex items-center gap-1 cursor-pointer transition text-indigo-700 animate-pulse"
                            >
                              <Edit2 size={11} /> Edit State
                            </button>
                          </div>
                        </div>

                        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="p-3.5 bg-slate-50/40 rounded-xl border border-slate-150 space-y-1">
                            <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 font-bold block">Cadet Names on Approved Leave:</span>
                            <p className="text-slate-700 font-semibold leading-relaxed">
                              {item.leaveCadets ? item.leaveCadets : 'No cadets reported on leave for this session.'}
                            </p>
                          </div>
                          <div className="p-3.5 bg-rose-50/20 rounded-xl border border-rose-100/60 space-y-1">
                            <span className="text-[9px] uppercase font-mono tracking-wider text-rose-600 font-bold block">Cadet Names in Sick Bay:</span>
                            <p className="text-rose-900 font-semibold leading-relaxed">
                              {item.sickCadets ? item.sickCadets : 'No sick bay or medical rest cadets reported.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedInterval === 'weekly' && (
              <div className="space-y-6">
                {/* Recharts Comparison Chart */}
                <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-2">
                  <div>
                    <h4 className="text-xs uppercase font-black text-slate-800 flex items-center gap-1.5">
                      <TrendingUp size={14} className="text-indigo-700" /> Comparative Houses Attendance Trend (Current Week)
                    </h4>
                    <p className="text-[11px] text-slate-400 font-medium">Visual side-by-side comparison of daily attendance rates (%) across Hafsa, Ayesha, and Khadija Houses.</p>
                  </div>
                  <div className="h-64 w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={comparativeWeeklyChartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="dayName" stroke="#94a3b8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[85, 100]} />
                        <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Line type="monotone" dataKey="Hafsa House" stroke="#4f46e5" strokeWidth={3} activeDot={{ r: 6 }} />
                        <Line type="monotone" dataKey="Ayesha House" stroke="#10b981" strokeWidth={3} />
                        <Line type="monotone" dataKey="Khadija House" stroke="#f43f5e" strokeWidth={3} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Table Ledger */}
                <div className="bg-white rounded-3xl border border-slate-150 overflow-hidden shadow-xs">
                  <div className="p-4 bg-slate-50 border-b flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <h4 className="font-sans font-bold text-slate-800 text-xs sm:text-sm uppercase tracking-wide">Weekly Consolidated State Ledger</h4>
                      <span className="text-[10px] text-slate-500 font-semibold block">Showing daily roll call breakdowns for {selectedReportHouse}</span>
                    </div>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-bold">💡 Click any row to view cadet details</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50/50 border-b text-slate-500 uppercase font-bold text-[9px] tracking-wider">
                          <th className="p-3">Day / Date</th>
                          <th className="p-3">Total Strength</th>
                          <th className="p-3">Breakfast P/S/L</th>
                          <th className="p-3">Sports P/S/L</th>
                          <th className="p-3">Lights Off P/S/L</th>
                          <th className="p-3">PT & Drill P/S/L</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y text-slate-700">
                        {weeklyData.map(day => {
                          const brk = day.data.breakfast;
                          const spr = day.data.sports;
                          const lig = day.data.lightsOff;
                          const ptd = day.data.ptDrill;
                          const isExpanded = !!expandedWeeklyDays[day.date];
                          return (
                            <React.Fragment key={day.date}>
                              <tr 
                                onClick={() => setExpandedWeeklyDays(prev => ({ ...prev, [day.date]: !prev[day.date] }))}
                                className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                              >
                                <td className="p-3 font-semibold text-slate-900 flex items-center gap-1.5">
                                  {isExpanded ? <ChevronUp size={14} className="text-indigo-650" /> : <ChevronDown size={14} className="text-slate-400" />}
                                  <span>{day.dayName} <span className="text-[10px] text-slate-400 font-normal">({day.date.slice(5)})</span></span>
                                </td>
                                <td className="p-3 font-bold">{brk.total}</td>
                                <td className="p-3"><span className="text-emerald-650 font-semibold">{brk.present}</span> / <span className="text-rose-600">{brk.sick}</span> / <span className="text-blue-600">{brk.leave}</span></td>
                                <td className="p-3"><span className="text-emerald-650 font-semibold">{spr.present}</span> / <span className="text-rose-600">{spr.sick}</span> / <span className="text-blue-600">{spr.leave}</span></td>
                                <td className="p-3"><span className="text-emerald-650 font-semibold">{lig.present}</span> / <span className="text-rose-600">{lig.sick}</span> / <span className="text-blue-600">{lig.leave}</span></td>
                                <td className="p-3"><span className="text-emerald-650 font-semibold">{ptd.present}</span> / <span className="text-rose-600">{ptd.sick}</span> / <span className="text-blue-600">{ptd.leave}</span></td>
                              </tr>
                              {isExpanded && (
                                <tr className="bg-slate-50/40">
                                  <td colSpan={6} className="p-4 border-t border-b border-slate-100">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                      {(['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).map(k => {
                                        const periodItem = day.data[k];
                                        const pLabel = k === 'breakfast' ? 'Breakfast' : k === 'sports' ? 'Sports' : k === 'lightsOff' ? 'Lights Off' : 'PT & Drill';
                                        return (
                                          <div key={k} className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-3xs space-y-2">
                                            <div className="flex items-center justify-between border-b pb-1.5">
                                              <span className="text-[10px] font-black text-slate-800 uppercase tracking-wider">{pLabel}</span>
                                              <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold">
                                                P:{periodItem.present} S:{periodItem.sick} L:{periodItem.leave}
                                              </span>
                                            </div>
                                            <div className="space-y-1.5 text-[11px] leading-relaxed">
                                              <div>
                                                <span className="text-[9px] uppercase font-mono tracking-wider text-blue-600 font-bold block">Leaves:</span>
                                                <p className="text-slate-700 font-semibold">{periodItem.leaveCadets || <span className="text-slate-400 font-normal italic">None</span>}</p>
                                              </div>
                                              <div>
                                                <span className="text-[9px] uppercase font-mono tracking-wider text-rose-600 font-bold block">Sick Bay:</span>
                                                <p className="text-rose-900 font-semibold">{periodItem.sickCadets || <span className="text-slate-400 font-normal italic">None</span>}</p>
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Weekly Consolidated Leave & Sick Bay Roster Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(() => {
                    const allLeaves = new Set<string>();
                    const allSicks = new Set<string>();
                    weeklyData.forEach(day => {
                      (['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).forEach(k => {
                        const item = day.data[k];
                        if (item) {
                          if (item.leaveCadets) {
                            item.leaveCadets.split(',').forEach(n => {
                              const t = n.trim();
                              if (t) allLeaves.add(t);
                            });
                          }
                          if (item.sickCadets) {
                            item.sickCadets.split(',').forEach(n => {
                              const t = n.trim();
                              if (t) allSicks.add(t);
                            });
                          }
                        }
                      });
                    });

                    return (
                      <>
                        <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-3">
                          <div className="flex items-center gap-2 border-b pb-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 block"></span>
                            <h4 className="text-xs uppercase font-black text-slate-800 tracking-wide">Weekly Approved Leave Roster (Consolidated)</h4>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {Array.from(allLeaves).length > 0 ? (
                              Array.from(allLeaves).map(name => (
                                <span key={name} className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[11px] font-bold rounded-lg border border-blue-100 shadow-3xs">
                                  {name}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 text-xs italic">No leave registrations reported this week.</span>
                            )}
                          </div>
                        </div>

                        <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-3">
                          <div className="flex items-center gap-2 border-b pb-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 block"></span>
                            <h4 className="text-xs uppercase font-black text-slate-800 tracking-wide">Weekly Medical Rest / Sick Bay (Consolidated)</h4>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {Array.from(allSicks).length > 0 ? (
                              Array.from(allSicks).map(name => (
                                <span key={name} className="px-2.5 py-1 bg-rose-50 text-rose-700 text-[11px] font-bold rounded-lg border border-rose-100 shadow-3xs">
                                  {name}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 text-xs italic">No sick bay cases reported this week.</span>
                            )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {selectedInterval === 'monthly' && (
              <div className="space-y-6">
                {/* Recharts Breakdown Bar Chart */}
                <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-2">
                  <div>
                    <h4 className="text-xs uppercase font-black text-slate-800 flex items-center gap-1.5">
                      <TrendingUp size={14} className="text-indigo-700" /> Monthly Cadet State Distribution Trend
                    </h4>
                    <p className="text-[11px] text-slate-400 font-medium">Daily count breakdown of Present, Sick, and Leave cadets for {selectedReportHouse}.</p>
                  </div>
                  <div className="h-64 w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyChartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="day" stroke="#94a3b8" fontSize={9} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                        <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Bar dataKey="Present" stackId="a" fill="#3b82f6" />
                        <Bar dataKey="Sick" stackId="a" fill="#f43f5e" />
                        <Bar dataKey="Leave" stackId="a" fill="#f59e0b" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Calendar Ledger Grid */}
                <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-3">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <h4 className="text-xs uppercase font-black text-slate-800 flex items-center gap-1.5">
                        <Calendar size={14} className="text-indigo-700" /> Daily Attendance Ledger Matrix (Calendar View)
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">Daily quick color ledger: <span className="text-emerald-600 font-bold">Green (&ge;98%)</span>, <span className="text-amber-500 font-bold">Amber (&ge;94%)</span>, <span className="text-rose-600 font-bold">Red (&lt;94%)</span>.</p>
                    </div>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-bold">💡 Click any day to inspect details</span>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 pt-2">
                    {monthlyData.map(d => {
                      const brk = d.data.breakfast;
                      const rate = brk.present / brk.total;
                      let bg = 'bg-emerald-500 hover:bg-emerald-600 text-white';
                      if (rate < 0.94) bg = 'bg-rose-500 hover:bg-rose-600 text-white';
                      else if (rate < 0.98) bg = 'bg-amber-500 hover:bg-amber-600 text-white';

                      const isSelected = selectedMonthlyDay === d.dayNumber;

                      return (
                        <button
                          key={d.date}
                          onClick={() => setSelectedMonthlyDay(isSelected ? null : d.dayNumber)}
                          className={`p-3 rounded-xl ${bg} text-center font-bold shadow-3xs flex flex-col justify-center items-center cursor-pointer transition-transform ${isSelected ? 'ring-3 ring-indigo-650 scale-105' : 'hover:scale-102'}`}
                        >
                          <span className="text-[9px] uppercase font-mono tracking-wider opacity-85">Day</span>
                          <span className="text-base font-black leading-none mt-1">{d.dayNumber}</span>
                          <span className="text-[8px] font-normal mt-1 opacity-90">{(rate * 100).toFixed(0)}%</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Day details */}
                  {selectedMonthlyDay !== null && (() => {
                    const matchedDay = monthlyData.find(d => d.dayNumber === selectedMonthlyDay);
                    if (!matchedDay) return null;
                    return (
                      <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 animation-fade-in">
                        <div className="flex justify-between items-center border-b pb-2">
                          <h5 className="text-xs uppercase font-black text-slate-800">
                            State Inspection for Day {matchedDay.dayNumber} ({matchedDay.date})
                          </h5>
                          <button 
                            onClick={() => setSelectedMonthlyDay(null)}
                            className="text-[10px] text-slate-400 hover:text-slate-600 font-bold"
                          >
                            Close Inspect
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          {(['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).map(k => {
                            const item = matchedDay.data[k];
                            const pLabel = k === 'breakfast' ? 'Breakfast' : k === 'sports' ? 'Sports' : k === 'lightsOff' ? 'Lights Off' : 'PT & Drill';
                            return (
                              <div key={k} className="bg-white p-3 rounded-xl border border-slate-150 space-y-2 text-[11px]">
                                <div className="font-bold text-slate-700 uppercase text-[9px] tracking-wide border-b pb-1">
                                  {pLabel}
                                </div>
                                <div className="space-y-1">
                                  <div>
                                    <span className="text-[8.5px] font-bold text-blue-600 uppercase block">Leaves:</span>
                                    <p className="text-slate-700 font-semibold">{item?.leaveCadets || <span className="text-slate-400 font-normal italic">None</span>}</p>
                                  </div>
                                  <div>
                                    <span className="text-[8.5px] font-bold text-rose-600 uppercase block">Sick Bay:</span>
                                    <p className="text-rose-950 font-semibold">{item?.sickCadets || <span className="text-slate-400 font-normal italic">None</span>}</p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Monthly Consolidated Leave & Sick Frequencies Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(() => {
                    const monthlyLeaves: Record<string, number> = {};
                    const monthlySicks: Record<string, number> = {};
                    monthlyData.forEach(day => {
                      const dayLeaves = new Set<string>();
                      const daySicks = new Set<string>();
                      (['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).forEach(k => {
                        const item = day.data[k];
                        if (item) {
                          if (item.leaveCadets) item.leaveCadets.split(',').forEach(n => { if (n.trim()) dayLeaves.add(n.trim()); });
                          if (item.sickCadets) item.sickCadets.split(',').forEach(n => { if (n.trim()) daySicks.add(n.trim()); });
                        }
                      });
                      dayLeaves.forEach(name => { monthlyLeaves[name] = (monthlyLeaves[name] || 0) + 1; });
                      daySicks.forEach(name => { monthlySicks[name] = (monthlySicks[name] || 0) + 1; });
                    });

                    const sortedLeaves = Object.entries(monthlyLeaves).sort((a, b) => b[1] - a[1]);
                    const sortedSicks = Object.entries(monthlySicks).sort((a, b) => b[1] - a[1]);

                    return (
                      <>
                        <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-3">
                          <div className="flex items-center gap-2 border-b pb-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 block"></span>
                            <h4 className="text-xs uppercase font-black text-slate-800 tracking-wide">Monthly Leaves Frequencies (Consolidated)</h4>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {sortedLeaves.length > 0 ? (
                              sortedLeaves.map(([name, count]) => (
                                <span key={name} className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[11px] font-bold rounded-lg border border-blue-100 shadow-3xs flex items-center gap-1">
                                  {name} <span className="bg-blue-200/60 text-blue-800 text-[9px] px-1 rounded-sm font-black">{count}d</span>
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 text-xs italic">No leave registrations reported this month.</span>
                            )}
                          </div>
                        </div>

                        <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-3">
                          <div className="flex items-center gap-2 border-b pb-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 block"></span>
                            <h4 className="text-xs uppercase font-black text-slate-800 tracking-wide">Monthly Medical Rest Frequencies (Consolidated)</h4>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {sortedSicks.length > 0 ? (
                              sortedSicks.map(([name, count]) => (
                                <span key={name} className="px-2.5 py-1 bg-rose-50 text-rose-700 text-[11px] font-bold rounded-lg border border-rose-100 shadow-3xs flex items-center gap-1">
                                  {name} <span className="bg-rose-200 text-rose-800 text-[9px] px-1 rounded-sm font-black">{count}d</span>
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 text-xs italic">No medical rest cases reported this month.</span>
                            )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {selectedInterval === 'yearly' && (
              <div className="space-y-6">
                {/* Comparative Yearly Bar Chart */}
                <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-2">
                  <div>
                    <h4 className="text-xs uppercase font-black text-slate-800 flex items-center gap-1.5">
                      <TrendingUp size={14} className="text-indigo-700" /> Annual House-Wise Presence Comparative Averages
                    </h4>
                    <p className="text-[11px] text-slate-400 font-medium">Comparative review of annual presence averages (%) month-by-month across the three houses.</p>
                  </div>
                  <div className="h-64 w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={comparativeYearlyChartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <defs>
                          <linearGradient id="colorH1" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorH2" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorH3" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[90, 100]} />
                        <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Area type="monotone" dataKey="Hafsa House" stroke="#4f46e5" fillOpacity={1} fill="url(#colorH1)" strokeWidth={2} />
                        <Area type="monotone" dataKey="Ayesha House" stroke="#10b981" fillOpacity={1} fill="url(#colorH2)" strokeWidth={2} />
                        <Area type="monotone" dataKey="Khadija House" stroke="#f43f5e" fillOpacity={1} fill="url(#colorH3)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Averages list */}
                <div className="bg-white rounded-3xl border border-slate-150 overflow-hidden shadow-xs">
                  <div className="p-4 bg-slate-50 border-b flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <h4 className="font-sans font-bold text-slate-800 text-xs sm:text-sm uppercase tracking-wide">Yearly Consolidated Rollup Ledger</h4>
                      <span className="text-[10px] text-slate-500 font-semibold block">Averages computed month-by-month for {selectedReportHouse}</span>
                    </div>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-bold">💡 Click any month to view consolidated rosters</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50/50 border-b text-slate-500 uppercase font-bold text-[9px] tracking-wider">
                          <th className="p-3">Month</th>
                          <th className="p-3">Target Cadet Strength</th>
                          <th className="p-3">Avg Present Cadets</th>
                          <th className="p-3">Avg Sick / Rest</th>
                          <th className="p-3">Avg Leave Registrations</th>
                          <th className="p-3">Attendance Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y text-slate-700">
                        {yearlyData.map((item, index) => {
                          const isExpanded = !!expandedYearlyMonths[item.monthName];
                          return (
                            <React.Fragment key={item.monthName}>
                              <tr 
                                onClick={() => setExpandedYearlyMonths(prev => ({ ...prev, [item.monthName]: !prev[item.monthName] }))}
                                className="hover:bg-slate-50 cursor-pointer transition-colors"
                              >
                                <td className="p-3 font-semibold text-slate-900 flex items-center gap-1.5">
                                  {isExpanded ? <ChevronUp size={14} className="text-indigo-650" /> : <ChevronDown size={14} className="text-slate-400" />}
                                  <span>{item.monthName}</span>
                                </td>
                                <td className="p-3 font-bold">{item.strength}</td>
                                <td className="p-3 text-emerald-655 font-bold">{item.present}</td>
                                <td className="p-3 text-rose-600 font-medium">{item.sick}</td>
                                <td className="p-3 text-blue-600 font-medium">{item.leave}</td>
                                <td className="p-3">
                                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${item.attendanceRate >= 96 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                    {item.attendanceRate}%
                                  </span>
                                </td>
                              </tr>
                              {isExpanded && (() => {
                                const yearNum = new Date(selectedReportDate).getFullYear();
                                const rosters = getConsolidatedRostersForMonthAndYear(selectedReportHouse, yearNum, index);
                                return (
                                  <tr className="bg-slate-50/40">
                                    <td colSpan={6} className="p-4 border-t border-b border-slate-100">
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2">
                                          <span className="text-[10px] font-black text-blue-700 uppercase tracking-wider block border-b pb-1">Consolidated Month Leaves</span>
                                          <div className="flex flex-wrap gap-1">
                                            {rosters.leaves.length > 0 ? (
                                              rosters.leaves.map(([name, count]) => (
                                                <span key={name} className="px-1.5 py-0.5 bg-blue-50 text-blue-700 text-[10px] rounded border font-semibold">
                                                  {name} ({count}d)
                                                </span>
                                              ))
                                            ) : (
                                              <span className="text-slate-400 text-[11px] italic">No leave registrations for this month.</span>
                                            )}
                                          </div>
                                        </div>
                                        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2">
                                          <span className="text-[10px] font-black text-rose-700 uppercase tracking-wider block border-b pb-1">Consolidated Month Sick Bay Cases</span>
                                          <div className="flex flex-wrap gap-1">
                                            {rosters.sicks.length > 0 ? (
                                              rosters.sicks.map(([name, count]) => (
                                                <span key={name} className="px-1.5 py-0.5 bg-rose-50 text-rose-700 text-[10px] rounded border font-semibold">
                                                  {name} ({count}d)
                                                </span>
                                              ))
                                            ) : (
                                              <span className="text-slate-400 text-[11px] italic">No sick bay records for this month.</span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })()}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Annual Consolidated Leave & Sick Frequencies Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(() => {
                    const yearlyLeaves: Record<string, number> = {};
                    const yearlySicks: Record<string, number> = {};
                    Object.keys(allDailyStates).forEach(key => {
                      if (key.startsWith(selectedReportHouse)) {
                        const dayData = allDailyStates[key];
                        const dayLeaves = new Set<string>();
                        const daySicks = new Set<string>();
                        (['breakfast', 'sports', 'lightsOff', 'ptDrill'] as const).forEach(k => {
                          const item = dayData[k];
                          if (item) {
                            if (item.leaveCadets) item.leaveCadets.split(',').forEach(n => { if (n.trim()) dayLeaves.add(n.trim()); });
                            if (item.sickCadets) item.sickCadets.split(',').forEach(n => { if (n.trim()) daySicks.add(n.trim()); });
                          }
                        });
                        dayLeaves.forEach(name => { yearlyLeaves[name] = (yearlyLeaves[name] || 0) + 1; });
                        daySicks.forEach(name => { yearlySicks[name] = (yearlySicks[name] || 0) + 1; });
                      }
                    });

                    const sortedLeaves = Object.entries(yearlyLeaves).sort((a, b) => b[1] - a[1]);
                    const sortedSicks = Object.entries(yearlySicks).sort((a, b) => b[1] - a[1]);

                    return (
                      <>
                        <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-3">
                          <div className="flex items-center gap-2 border-b pb-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-650 block"></span>
                            <h4 className="text-xs uppercase font-black text-slate-800 tracking-wide">Annual Leaves Frequencies (Consolidated)</h4>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {sortedLeaves.length > 0 ? (
                              sortedLeaves.map(([name, count]) => (
                                <span key={name} className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[11px] font-bold rounded-lg border border-blue-100 shadow-3xs flex items-center gap-1">
                                  {name} <span className="bg-blue-200 text-blue-800 text-[9px] px-1 rounded-sm font-black">{count}d</span>
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 text-xs italic">No leave registrations reported this year.</span>
                            )}
                          </div>
                        </div>

                        <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs space-y-3">
                          <div className="flex items-center gap-2 border-b pb-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-650 block"></span>
                            <h4 className="text-xs uppercase font-black text-slate-800 tracking-wide">Annual Medical Rest Frequencies (Consolidated)</h4>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {sortedSicks.length > 0 ? (
                              sortedSicks.map(([name, count]) => (
                                <span key={name} className="px-2.5 py-1 bg-rose-50 text-rose-700 text-[11px] font-bold rounded-lg border border-rose-100 shadow-3xs flex items-center gap-1">
                                  {name} <span className="bg-rose-200 text-rose-800 text-[9px] px-1 rounded-sm font-black">{count}d</span>
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 text-xs italic">No medical rest cases reported this year.</span>
                            )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* Verification Signatures block */}
            <div className="bg-slate-50 p-5 rounded-3xl border border-slate-200/60 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
              <div>
                <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-black block">Verification Audit Trail</span>
                <p className="text-[11px] text-slate-500 font-semibold mt-1">This compiled {selectedInterval} Cadet Daily State summary is digitally authorized by House Master <strong className="text-slate-800 font-bold">{activeHouseMaster}</strong>.</p>
              </div>
              <div className="flex gap-2 text-center text-[10px] font-bold text-slate-500">
                <span className="bg-white border text-slate-700 px-3 py-1.5 rounded-xl shadow-3xs">Verified: House Master Office</span>
                <span className="bg-white border text-slate-700 px-3 py-1.5 rounded-xl shadow-3xs">Logged: Tarbela Cantt Intranet</span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* PDF Generation Guideline Modal */}
      {showPdfModal && (
        <div id="pdf-guide-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-250 shadow-2xl p-6 space-y-5 text-slate-800">
            <div className="flex items-center gap-3 border-b pb-3 border-slate-100">
              <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600">
                <FileText size={22} />
              </div>
              <div>
                <h3 className="font-sans font-black text-slate-900 text-sm uppercase tracking-tight">Export Academic PDF Report</h3>
                <p className="text-[10px] text-slate-400 font-mono">GIRLS CADET COLLEGE OFFICIAL PORTAL</p>
              </div>
            </div>

            <div className="space-y-3.5 text-xs text-slate-600 leading-relaxed font-sans">
              <p>
                Our high-fidelity PDF generator utility compiles vector layouts to create formal, print-ready college documents.
              </p>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-2">
                <span className="text-[9px] font-bold font-mono text-indigo-750 uppercase tracking-widest block font-sans">Document Specifications:</span>
                <ul className="list-disc pl-4 space-y-1.5 text-[11px] text-slate-650">
                  <li>Formated as standard A4 Landscape for maximum database column visibility.</li>
                  <li>Preserves college colors and branding elements perfectly in portable vector layout.</li>
                  <li>Includes pre-formatted registrar signatures and authorization sections automatically.</li>
                  <li>Downloads directly to your system instantly.</li>
                </ul>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowPdfModal(false)}
                className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={triggerPdfPrint}
                className="w-1/2 py-2.5 bg-rose-650 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <Download size={14} /> Save to PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
