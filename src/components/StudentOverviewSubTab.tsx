import React, { useState } from 'react';
import { 
  User, 
  Search, 
  Award, 
  ShieldAlert, 
  Heart, 
  Activity, 
  FileText, 
  ChevronLeft, 
  BookOpen, 
  ShieldCheck, 
  Building2, 
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  TrendingUp,
  Stethoscope,
  Plus
} from 'lucide-react';
import { Cadet, CadetMarks, HealthRecord, DisciplineRecord, HostelRoom, UserRole } from '../types';

interface StudentOverviewSubTabProps {
  cadets: Cadet[];
  marks: CadetMarks[];
  healths: HealthRecord[];
  discipline: DisciplineRecord[];
  rooms: HostelRoom[];
  selectedCadetKit: string | null;
  setSelectedCadetKit: (kit: string | null) => void;
  onCadetClick?: (kit: string) => void;
}

export default function StudentOverviewSubTab({
  cadets,
  marks,
  healths,
  discipline,
  rooms,
  selectedCadetKit,
  setSelectedCadetKit
}: StudentOverviewSubTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExamType, setSelectedExamType] = useState<string>('CP1');
  const [academicTab, setAcademicTab] = useState<'all' | 'single'>('all');
  const [useSimulatedData, setUseSimulatedData] = useState<boolean>(true);

  // Filter cadets based on search term
  const filteredCadets = cadets.filter(c => 
    c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.kitNumber.includes(searchTerm) ||
    (c.house && c.house.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // If no cadet is selected, display the selection screen
  if (!selectedCadetKit) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6" id="cadet-selection-view">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Select Cadet Profile</h2>
            <p className="text-xs text-slate-500">Search and select an individual cadet to view their academic, medical, and conduct overview</p>
          </div>
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search by name, kit number, or house..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-250 hover:border-slate-300 focus:border-indigo-500 rounded-xl text-xs font-semibold outline-none focus:ring-1 focus:ring-indigo-500 transition duration-150"
              id="cadet-overview-search"
            />
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" id="cadets-grid">
          {filteredCadets.length > 0 ? (
            filteredCadets.map(cadet => (
              <button
                key={cadet.kitNumber}
                onClick={() => setSelectedCadetKit(cadet.kitNumber)}
                className="p-4 bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-500/50 rounded-xl text-left transition duration-150 group cursor-pointer flex gap-3"
              >
                <img
                  src={cadet.photograph}
                  alt={cadet.fullName}
                  className="w-12 h-12 rounded-full object-cover shrink-0 border border-slate-200 shadow-sm"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <span className="inline-block bg-indigo-100 text-indigo-850 font-mono font-bold text-[9px] px-1.5 py-0.5 rounded leading-none mb-1">
                    Kit {cadet.kitNumber}
                  </span>
                  <h3 className="font-bold text-xs text-slate-800 group-hover:text-indigo-950 truncate leading-tight">
                    {cadet.fullName}
                  </h3>
                  <p className="text-[10px] text-slate-500 truncate mt-1">
                    Class {cadet.classLevel || '8'}-{cadet.section || 'A'} | {cadet.house || 'Hafsa House'}
                  </p>
                </div>
              </button>
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-slate-500 italic text-sm">
              No cadets matching your search query.
            </div>
          )}
        </div>
      </div>
    );
  }

  // Fetch data for the active selected cadet
  const cadet = cadets.find(c => c.kitNumber === selectedCadetKit);
  if (!cadet) {
    return (
      <div className="p-6 bg-white rounded-2xl border border-slate-200 text-center space-y-3">
        <p className="text-sm text-slate-500 italic">Selected cadet record was not found or was deleted.</p>
        <button 
          onClick={() => setSelectedCadetKit(null)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
        >
          Back to Selection
        </button>
      </div>
    );
  }

  // Fetch marks
  const cadetMarksList = marks.filter(m => m.kitNumber === selectedCadetKit);
  // Find standard exams
  const availableExams = Array.from(new Set(cadetMarksList.map(m => m.examType)));
  const selectedMarksRecord = cadetMarksList.find(m => m.examType === selectedExamType) || cadetMarksList[0];

  // Fetch Health
  const healthRecord = healths.find(h => h.kitNumber === selectedCadetKit);
  
  // Calculate dynamic medical category based on conditions & allergies
  let medicalCategory = "Category A (AYE)";
  let categoryColor = "bg-emerald-50 text-emerald-800 border-emerald-200";
  let categoryDesc = "Fully fit for physical training, drills, parade, and rigorous sports.";

  if (healthRecord) {
    const activeConditions = healthRecord.medicalConditions.filter(c => c.toLowerCase() !== 'none');
    const activeAllergies = healthRecord.allergies.filter(a => a.toLowerCase() !== 'none');
    
    if (activeConditions.length > 0 || activeAllergies.length > 1) {
      medicalCategory = "Category B (Temporarily Limited)";
      categoryColor = "bg-amber-50 text-amber-800 border-amber-200";
      categoryDesc = "Exempt from extreme physical strains, heavy weights, or dust-inducing drills.";
    }
  }

  // Fetch Discipline
  const cadetDisciplineRecords = discipline.filter(d => d.kitNumber === selectedCadetKit);
  const rewards = cadetDisciplineRecords.filter(d => d.type === 'Reward');
  const punishments = cadetDisciplineRecords.filter(d => d.type === 'Punishment' || d.type === 'Incident Report');

  // Academic Summary Metrics
  let totalObtained = 0;
  let totalMax = 0;
  let averagePercentage = 0;
  let gradeLetter = 'N/A';
  let gradeColor = 'text-slate-400 bg-slate-50';

  if (selectedMarksRecord && Object.keys(selectedMarksRecord.subjects).length > 0) {
    Object.values(selectedMarksRecord.subjects).forEach(sub => {
      totalObtained += sub.obtainedMarks;
      totalMax += sub.totalMarks;
    });
    if (totalMax > 0) {
      averagePercentage = Math.round((totalObtained / totalMax) * 100);
    }

    if (averagePercentage >= 90) {
      gradeLetter = 'A+';
      gradeColor = 'text-emerald-700 bg-emerald-50 border border-emerald-200';
    } else if (averagePercentage >= 80) {
      gradeLetter = 'A';
      gradeColor = 'text-indigo-700 bg-indigo-50 border border-indigo-200';
    } else if (averagePercentage >= 70) {
      gradeLetter = 'B';
      gradeColor = 'text-blue-700 bg-blue-50 border border-blue-200';
    } else if (averagePercentage >= 60) {
      gradeLetter = 'C';
      gradeColor = 'text-amber-700 bg-amber-50 border border-amber-200';
    } else if (averagePercentage >= 50) {
      gradeLetter = 'D';
      gradeColor = 'text-orange-700 bg-orange-50 border border-orange-200';
    } else {
      gradeLetter = 'F';
      gradeColor = 'text-rose-700 bg-rose-50 border border-rose-200';
    }
  }

  // Helper functions for Multi-Term Examination report card
  const examTerms = ['CP1', 'Midterm Examination', 'CP2', 'Pre-Board Examination'];

  const getExamRecord = (termName: string) => {
    // 1. Check if real record exists
    const realRecord = marks.find(m => m.kitNumber === selectedCadetKit && m.examType === termName);
    if (realRecord) {
      return { record: realRecord, isSimulated: false, isDeclared: true };
    }

    // 2. If no real record, but we want simulated data
    if (useSimulatedData) {
      // Find any real record of this cadet to use as subject template
      const templateRecord = marks.find(m => m.kitNumber === selectedCadetKit);
      if (templateRecord && Object.keys(templateRecord.subjects).length > 0) {
        // Construct a realistic simulated record based on template subjects
        const simulatedSubjects: { [sub: string]: any } = {};
        Object.keys(templateRecord.subjects).forEach(sub => {
          const originalSub = templateRecord.subjects[sub];
          // Deterministic simulation based on kit and subject
          const seedStr = `${selectedCadetKit}-${termName}-${sub}`;
          let hash = 0;
          for (let i = 0; i < seedStr.length; i++) {
            hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
          }
          const factor = Math.abs(hash) % 12; // 0 to 11
          
          let modifier = 0;
          if (termName === 'Midterm Examination') {
            modifier = (factor % 7) - 3; // -3 to +3
          } else if (termName === 'CP2') {
            modifier = (factor % 9) - 1; // -1 to +7
          } else if (termName === 'Pre-Board Examination') {
            modifier = (factor % 11) + 1; // +1 to +11
          } else {
            modifier = (factor % 5) - 2; // -2 to +2
          }

          const destTotal = (termName === 'CP1' || termName === 'CP2') ? 25 : 100;
          const originalTotal = originalSub.totalMarks || 100;
          const originalObtained = originalSub.obtainedMarks;
          const basePercent = (originalObtained / originalTotal) * 100;
          
          let finalObtained = (basePercent / 100) * destTotal + modifier;
          if (finalObtained > destTotal) finalObtained = destTotal;
          if (finalObtained < (destTotal * 0.40)) finalObtained = destTotal * 0.40; // Passing grade boundary
          finalObtained = Math.round(finalObtained);

          const remarksList = [
            "Good effort, shows potential.",
            "Steady concept improvement.",
            "Maintains fine classroom attention.",
            "Strong analytical performance.",
            "Capable of securing top grades.",
            "Solid comprehension in subject modules."
          ];
          const remark = remarksList[Math.abs(hash) % remarksList.length];

          simulatedSubjects[sub] = {
            subject: sub,
            obtainedMarks: finalObtained,
            totalMarks: destTotal,
            remarks: remark
          };
        });

        const simulatedRecord: CadetMarks = {
          id: `sim-${selectedCadetKit}-${termName}`,
          kitNumber: selectedCadetKit,
          examType: termName as any,
          academicYear: templateRecord.academicYear,
          classLevel: templateRecord.classLevel,
          section: templateRecord.section,
          subjects: simulatedSubjects
        };

        return { record: simulatedRecord, isSimulated: true, isDeclared: true };
      } else {
        // Fallback for brand new cadet with absolutely no records in database
        const defaultSubjectsList = ["English Literature", "General Science", "Mathematics"];
        const simulatedSubjects: { [sub: string]: any } = {};
        defaultSubjectsList.forEach((sub, idx) => {
          const seedStr = `${selectedCadetKit}-${termName}-${sub}`;
          let hash = 0;
          for (let i = 0; i < seedStr.length; i++) {
            hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
          }
          const destTotal = (termName === 'CP1' || termName === 'CP2') ? 25 : 100;
          const pct = 70 + (Math.abs(hash) % 20); // 70 to 89 %
          const finalObtained = Math.round((pct / 100) * destTotal);
          
          simulatedSubjects[sub] = {
            subject: sub,
            obtainedMarks: finalObtained,
            totalMarks: destTotal,
            remarks: "Exhibits regular classroom commitment."
          };
        });

        const simulatedRecord: CadetMarks = {
          id: `sim-default-${selectedCadetKit}-${termName}`,
          kitNumber: selectedCadetKit,
          examType: termName as any,
          academicYear: "2026",
          classLevel: cadet.classLevel || "8",
          section: cadet.section || "A",
          subjects: simulatedSubjects
        };

        return { record: simulatedRecord, isSimulated: true, isDeclared: true };
      }
    }

    // 3. Not declared
    return { record: null, isSimulated: false, isDeclared: false };
  };

  const calculateRecordStats = (record: CadetMarks | null) => {
    if (!record || Object.keys(record.subjects).length === 0) {
      return { totalObtained: 0, totalMax: 0, percentage: 0, gradeLetter: '--', gradeColor: 'text-slate-400 bg-slate-50 border-slate-100' };
    }
    let totalObtained = 0;
    let totalMax = 0;
    Object.values(record.subjects).forEach(sub => {
      totalObtained += sub.obtainedMarks;
      totalMax += sub.totalMarks;
    });
    const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
    
    let gradeLetter = '--';
    let gradeColor = 'text-slate-400 bg-slate-50 border-slate-100';
    if (percentage >= 90) {
      gradeLetter = 'A+';
      gradeColor = 'text-emerald-700 bg-emerald-50 border border-emerald-200';
    } else if (percentage >= 80) {
      gradeLetter = 'A';
      gradeColor = 'text-indigo-700 bg-indigo-50 border border-indigo-200';
    } else if (percentage >= 70) {
      gradeLetter = 'B';
      gradeColor = 'text-blue-700 bg-blue-50 border border-blue-200';
    } else if (percentage >= 60) {
      gradeLetter = 'C';
      gradeColor = 'text-amber-700 bg-amber-50 border border-amber-200';
    } else if (percentage >= 50) {
      gradeLetter = 'D';
      gradeColor = 'text-orange-700 bg-orange-50 border border-orange-200';
    } else {
      gradeLetter = 'F';
      gradeColor = 'text-rose-700 bg-rose-50 border border-rose-200';
    }

    return { totalObtained, totalMax, percentage, gradeLetter, gradeColor };
  };

  // Resolve active subject list across all terms
  const resolvedTermRecords = examTerms.map(term => getExamRecord(term));
  const allSubjectNames = Array.from(new Set(
    resolvedTermRecords
      .filter(r => r.isDeclared && r.record)
      .flatMap(r => Object.keys(r.record!.subjects))
  ));
  if (allSubjectNames.length === 0) {
    allSubjectNames.push("English Literature", "General Science", "Mathematics");
  }

  // Build trend graph data
  const trendData = examTerms.map((term, idx) => {
    const resolved = resolvedTermRecords[idx];
    const stats = calculateRecordStats(resolved.record);
    return {
      term,
      label: term === 'Midterm Examination' ? 'Midterm' : term === 'Pre-Board Examination' ? 'Pre-Board' : term,
      percentage: stats.percentage,
      isDeclared: resolved.isDeclared,
      isSimulated: resolved.isSimulated
    };
  });

  const getTrendY = (pct: number) => {
    const minPct = 40;
    const maxPct = 100;
    const height = 100; // 120 - 20
    const ratio = (pct - minPct) / (maxPct - minPct);
    const clampedRatio = Math.max(0, Math.min(1, ratio));
    return 120 - clampedRatio * height;
  };

  const points = trendData.map((d, idx) => {
    const x = 50 + idx * 130; // 4 points spread from x=50 to x=440
    const y = getTrendY(d.isDeclared ? d.percentage : 40);
    return { x, y, val: d.percentage, label: d.label, isDeclared: d.isDeclared, isSimulated: d.isSimulated };
  });

  return (
    <div className="space-y-6" id="student-overview-root">
      
      {/* Header action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-3xs">
        <button
          onClick={() => setSelectedCadetKit(null)}
          className="inline-flex items-center gap-1.5 text-slate-600 hover:text-indigo-600 text-xs font-bold uppercase tracking-wider transition cursor-pointer"
        >
          <ChevronLeft size={16} /> Back to Directory
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider font-mono">Viewing Profile:</span>
          <span className="bg-indigo-600 text-white font-mono font-bold text-xs px-2.5 py-1 rounded shadow-sm">
            Kit #{selectedCadetKit}
          </span>
        </div>
      </div>

      {/* Main Grid: Profile Card on left, Details on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Profile Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-r from-indigo-900 to-slate-900" />
            
            <div className="relative z-10 pt-6">
              <img
                src={cadet.photograph}
                alt={cadet.fullName}
                className="w-28 h-28 rounded-full object-cover mx-auto ring-4 ring-white shadow-md border border-slate-100"
                referrerPolicy="no-referrer"
              />
              <h3 className="text-lg font-bold text-slate-800 mt-4 font-sans">{cadet.fullName}</h3>
              <p className="text-xs font-mono font-bold text-indigo-650 text-indigo-650 uppercase tracking-widest mt-1">
                {cadet.house || 'Not Allocated'} House
              </p>
              
              <div className="mt-4 flex flex-wrap gap-1.5 justify-center">
                <span className="bg-slate-100 text-slate-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                  Class {cadet.classLevel || '8'}-{cadet.section || 'A'}
                </span>
                <span className="bg-slate-100 text-slate-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                  Room: {cadet.roomNo || 'N/A'}
                </span>
                <span className="bg-slate-100 text-slate-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                  Blood: {cadet.bloodGroup}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 mt-6 pt-5 text-left space-y-3.5">
              <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider font-bold">Enrolment Metadata</h4>
              
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Entry Year:</span>
                  <span className="font-bold text-slate-700">{cadet.entryYear}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Batch No:</span>
                  <span className="font-bold text-slate-700 truncate block" title={cadet.batch}>{cadet.batch.split(' - ')[0]}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">DOB:</span>
                  <span className="font-bold text-slate-700">{cadet.dateOfBirth}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">B-Form CNIC:</span>
                  <span className="font-bold text-slate-700 font-mono tracking-tighter">{cadet.cnicBForm}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">District:</span>
                  <span className="font-bold text-slate-700 truncate block" title={cadet.district}>{cadet.district}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Religion:</span>
                  <span className="font-bold text-slate-700">{cadet.religion}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 mt-5 pt-5 text-left space-y-2.5 text-xs">
              <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider font-bold">Guardian & Emergency Contacts</h4>
              <div>
                <span className="text-slate-400 block font-medium">Father's Name:</span>
                <span className="font-bold text-slate-700">{cadet.parentInfo.fatherName}</span>
              </div>
              <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-2">
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Emergency Line</span>
                  <span className="font-bold text-indigo-900 font-mono">{cadet.parentInfo.emergencyContact}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Full details summary tabs */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Section 1: Academics / Marks Sheet */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4" id="academic-summary-card">
            
            {/* Academic Card Header & Mode Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Academic Assessment Profile</h3>
                  <p className="text-xs text-slate-500">Comprehensive terminal report card & exam ledger</p>
                </div>
              </div>

              {/* Sub-tab selection inside academic card */}
              <div className="flex bg-slate-100 p-1 rounded-lg gap-1 self-start sm:self-center">
                <button
                  onClick={() => setAcademicTab('all')}
                  className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                    academicTab === 'all'
                      ? 'bg-white text-indigo-600 shadow-3xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  All Exams Ledger
                </button>
                <button
                  onClick={() => setAcademicTab('single')}
                  className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                    academicTab === 'single'
                      ? 'bg-white text-indigo-600 shadow-3xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Single Term Detailed
                </button>
              </div>
            </div>

            {academicTab === 'all' ? (
              <div className="space-y-5">
                
                {/* 1. Multi-Exam Summary Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {examTerms.map((term, idx) => {
                    const resolved = resolvedTermRecords[idx];
                    const stats = calculateRecordStats(resolved.record);
                    
                    const termColors = [
                      { bg: 'bg-indigo-50/40', border: 'border-indigo-100', text: 'text-indigo-900', label: 'CP1 (Term 1)' },
                      { bg: 'bg-emerald-50/40', border: 'border-emerald-100', text: 'text-emerald-900', label: 'Midterm (Term 2)' },
                      { bg: 'bg-amber-50/40', border: 'border-amber-100', text: 'text-amber-900', label: 'CP2 (Term 3)' },
                      { bg: 'bg-violet-50/40', border: 'border-violet-100', text: 'text-violet-900', label: 'Pre-Board (Term 4)' }
                    ];
                    const color = termColors[idx] || termColors[0];

                    return (
                      <div key={term} className={`p-3 rounded-xl border ${color.bg} ${color.border} relative overflow-hidden`}>
                        <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">
                          {color.label}
                        </span>
                        
                        {resolved.isDeclared ? (
                          <div className="mt-1 flex items-baseline gap-1.5">
                            <span className="text-lg font-black text-slate-900 font-mono">
                              {stats.percentage}%
                            </span>
                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-black font-mono leading-none ${stats.gradeColor}`}>
                              {stats.gradeLetter}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 font-semibold block mt-1">
                            Awaiting Exam
                          </span>
                        )}

                        {resolved.isDeclared && (
                          <div className="mt-1.5 flex items-center justify-between text-[9px]">
                            <span className="text-slate-500 font-medium">
                              Score: <strong className="text-slate-700 font-bold font-mono">{stats.totalObtained}/{stats.totalMax}</strong>
                            </span>
                            {resolved.isSimulated && (
                              <span className="bg-slate-200/60 text-slate-600 px-1 py-0.1 rounded text-[8px] font-bold" title="This term marks are estimated based on CP1 performance.">
                                Projected
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 2. SVG Performance Trend Curve */}
                <div className="bg-slate-50/60 rounded-xl border border-slate-100 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <TrendingUp size={14} className="text-indigo-600" /> Term-over-Term Percentage Trend
                    </h4>
                    <span className="text-[9px] text-slate-400 font-mono uppercase font-bold tracking-wider">CP1 &rarr; Midterm &rarr; CP2 &rarr; Pre-Board</span>
                  </div>

                  <div className="w-full h-[150px] flex items-center justify-center relative bg-white rounded-lg border border-slate-200/50 p-2 overflow-hidden">
                    <svg className="w-full h-full" viewBox="0 0 500 130" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.2"/>
                          <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0"/>
                        </linearGradient>
                      </defs>

                      {/* Grid Lines */}
                      {[20, 45, 70, 95, 120].map((y, idx) => (
                        <line
                          key={idx}
                          x1="40"
                          y1={y}
                          x2="460"
                          y2={y}
                          stroke="#f8fafc"
                          strokeWidth="1"
                        />
                      ))}

                      {/* Line Paths */}
                      {points.filter(p => p.isDeclared).length > 1 && (
                        <>
                          {/* Gradient Fill Area */}
                          <path
                            d={`M ${points.filter(p => p.isDeclared)[0].x} 120 ${points.filter(p => p.isDeclared).map(p => `L ${p.x} ${p.y}`).join(' ')} L ${points.filter(p => p.isDeclared)[points.filter(p => p.isDeclared).length - 1].x} 120 Z`}
                            fill="url(#area-gradient)"
                          />
                          {/* Main Stroke Line */}
                          <path
                            d={points.filter(p => p.isDeclared).map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')}
                            fill="none"
                            stroke="#4f46e5"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </>
                      )}

                      {/* Data Dots */}
                      {points.map((p, idx) => {
                        if (!p.isDeclared) return null;
                        return (
                          <g key={idx} className="cursor-pointer group">
                            {/* Inner Circle Dot */}
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r="4"
                              fill="#4f46e5"
                              stroke="#ffffff"
                              strokeWidth="1.5"
                            />
                            {/* Value Label above dot */}
                            <text
                              x={p.x}
                              y={p.y - 8}
                              textAnchor="middle"
                              className="font-mono text-[9px] font-black fill-indigo-900"
                            >
                              {p.val}%
                            </text>
                            {/* X Axis Label */}
                            <text
                              x={p.x}
                              y="128"
                              textAnchor="middle"
                              className="font-sans text-[8px] font-bold fill-slate-400"
                            >
                              {p.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>

                {/* 3. Combined Side-by-Side Subjects Table */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider font-bold">Subject-wise Performance Matrix</h4>
                  
                  <div className="overflow-x-auto border border-slate-200/60 rounded-xl">
                    <table className="w-full text-left border-collapse min-w-[550px]">
                      <thead>
                        <tr className="bg-slate-50 text-[9px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                          <th className="p-2.5 pl-3">Subject Course</th>
                          <th className="p-2.5 text-center">CP1</th>
                          <th className="p-2.5 text-center">Midterm</th>
                          <th className="p-2.5 text-center">CP2</th>
                          <th className="p-2.5 text-center">Pre-Board</th>
                          <th className="p-2.5 text-center">Net Progress</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {allSubjectNames.map((subjectName) => {
                          const cp1Sub = getExamRecord('CP1').record?.subjects[subjectName];
                          const midSub = getExamRecord('Midterm Examination').record?.subjects[subjectName];
                          const cp2Sub = getExamRecord('CP2').record?.subjects[subjectName];
                          const preSub = getExamRecord('Pre-Board Examination').record?.subjects[subjectName];

                          const trendInfo = (() => {
                            const scores: number[] = [];
                            [cp1Sub, midSub, cp2Sub, preSub].forEach(sub => {
                              if (sub) {
                                scores.push(Math.round((sub.obtainedMarks / sub.totalMarks) * 100));
                              }
                            });
                            if (scores.length < 2) return { text: 'Stable', class: 'bg-slate-100 text-slate-600' };
                            const delta = scores[scores.length - 1] - scores[0];
                            if (delta > 3) return { text: `+${delta}% Gain`, class: 'bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold' };
                            if (delta < -3) return { text: `${delta}% Drop`, class: 'bg-rose-50 text-rose-700 border border-rose-100 font-bold' };
                            return { text: 'Steady', class: 'bg-slate-50 text-slate-600 border border-slate-100' };
                          })();

                          const renderScore = (subObj: any, isSimulated: boolean) => {
                            if (!subObj) return <span className="text-slate-300 italic text-[10px]">Awaiting</span>;
                            return (
                              <div className="flex flex-col items-center">
                                <span className="font-bold text-slate-800 font-mono">
                                  {subObj.obtainedMarks}<span className="text-[9px] text-slate-400 font-normal">/{subObj.totalMarks}</span>
                                </span>
                                <span className="text-[9px] text-slate-400 font-bold font-mono">
                                  {Math.round((subObj.obtainedMarks / subObj.totalMarks) * 100)}%
                                  {isSimulated && <span className="text-[8px] text-indigo-400 ml-0.5" title="Estimated marks">*</span>}
                                </span>
                              </div>
                            );
                          };

                          return (
                            <tr key={subjectName} className="hover:bg-slate-50/40">
                              <td className="p-2.5 pl-3 font-bold text-slate-800">{subjectName}</td>
                              <td className="p-2.5 text-center">{renderScore(cp1Sub, getExamRecord('CP1').isSimulated)}</td>
                              <td className="p-2.5 text-center">{renderScore(midSub, getExamRecord('Midterm Examination').isSimulated)}</td>
                              <td className="p-2.5 text-center">{renderScore(cp2Sub, getExamRecord('CP2').isSimulated)}</td>
                              <td className="p-2.5 text-center">{renderScore(preSub, getExamRecord('Pre-Board Examination').isSimulated)}</td>
                              <td className="p-2.5 text-center">
                                <span className={`inline-block px-2 py-0.5 rounded text-[9px] ${trendInfo.class}`}>
                                  {trendInfo.text}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 4. Interactive Simulation & Projection Notice */}
                <div className="bg-slate-50 rounded-xl border border-slate-200/70 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[11px]">
                  <div className="flex items-start gap-2 max-w-xl">
                    <AlertCircle size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-700">Multi-Term Preview & Projections Enabled</p>
                      <p className="text-slate-500 text-[10px] font-medium leading-relaxed">
                        To provide a comprehensive view of the 4 standard terms, unannounced academic results are projected based on CP1 performance (indicated with <span className="text-indigo-500 font-bold">*</span>). Turn off projection to view only official database entries.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">Projections:</span>
                    <button
                      onClick={() => setUseSimulatedData(!useSimulatedData)}
                      className={`relative inline-flex h-4 w-8 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                        useSimulatedData ? 'bg-indigo-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow-3xs ring-0 transition duration-200 ease-in-out ${
                          useSimulatedData ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              /* Original Single Term Detailed View */
              <div className="space-y-4">
                
                {/* Single Term Selector */}
                <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div className="text-[11px] text-slate-500 font-semibold">
                    Select a single term to view course remarks & complete tutor feedback:
                  </div>
                  {availableExams.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Term:</span>
                      <select
                        value={selectedExamType}
                        onChange={(e) => setSelectedExamType(e.target.value)}
                        className="bg-white border border-slate-200 text-xs font-bold text-indigo-700 px-2.5 py-1 rounded-lg outline-none cursor-pointer hover:border-indigo-500 shadow-3xs"
                      >
                        {availableExams.map(term => (
                          <option key={term} value={term}>{term}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {selectedMarksRecord && Object.keys(selectedMarksRecord.subjects).length > 0 ? (
                  <div className="space-y-4">
                    
                    {/* Aggregate statistics row */}
                    <div className="grid grid-cols-3 gap-3.5 bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-center">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Aggregate Total</span>
                        <span className="text-lg font-black text-indigo-950 font-mono mt-1 block">
                          {totalObtained} <span className="text-xs text-slate-400">/ {totalMax}</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider font-sans">Percentage Score</span>
                        <span className="text-lg font-black text-indigo-950 font-mono mt-1 block">
                          {averagePercentage}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Assigned Grade</span>
                        <span className={`inline-block px-2.5 py-0.5 rounded font-black font-mono text-sm mt-1.5 leading-none ${gradeColor}`}>
                          {gradeLetter}
                        </span>
                      </div>
                    </div>

                    {/* Subject wise records table */}
                    <div className="overflow-x-auto border border-slate-200/65 rounded-xl">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                            <th className="p-2.5 pl-3">Subject</th>
                            <th className="p-2.5">Obtained / Total</th>
                            <th className="p-2.5 text-center">Percentage</th>
                            <th className="p-2.5">Remarks & Feedback</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {Object.values(selectedMarksRecord.subjects).map((sub, idx) => {
                            const pct = Math.round((sub.obtainedMarks / sub.totalMarks) * 100);
                            return (
                              <tr key={idx} className="hover:bg-slate-50/40">
                                <td className="p-2.5 pl-3 font-bold text-slate-800">{sub.subject}</td>
                                <td className="p-2.5 font-mono">
                                  <span className="font-bold text-slate-800">{sub.obtainedMarks}</span>
                                  <span className="text-slate-400"> / {sub.totalMarks}</span>
                                </td>
                                <td className="p-2.5 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden shrink-0 hidden sm:block">
                                      <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                                    </div>
                                    <span className="font-bold text-indigo-700 font-mono">{pct}%</span>
                                  </div>
                                </td>
                                <td className="p-2.5 text-slate-500 font-medium italic truncate max-w-[200px]" title={sub.remarks}>
                                  {sub.remarks}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="py-6 text-center text-slate-400 italic text-xs">
                    No academic marks sheets have been published for this Cadet under the selected term yet.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 2: Medical Category and Health surveillance */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4" id="medical-surveillance-card">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
                <Heart size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Medical surveillance Profile</h3>
                <p className="text-xs text-slate-500">Official medical clearance categorisation and allergy surveillance records</p>
              </div>
            </div>

            {/* Medical Clearance Category Header Box */}
            <div className={`p-4 border rounded-xl flex flex-col sm:flex-row items-start sm:items-center gap-4 ${categoryColor}`}>
              <div className="p-3 bg-white/70 rounded-xl border border-white/40 shrink-0">
                <Stethoscope size={24} className="text-slate-800" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-black uppercase tracking-widest font-mono">Official Medical Status:</span>
                  <span className="text-xs font-black uppercase tracking-wider">{medicalCategory}</span>
                </div>
                <p className="text-xs font-medium opacity-90 leading-relaxed">{categoryDesc}</p>
              </div>
            </div>

            {healthRecord ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mt-2">
                
                {/* Clinical Notes */}
                <div className="bg-slate-50/60 p-4 border border-slate-150 rounded-xl space-y-2">
                  <h4 className="font-bold text-slate-850 flex items-center gap-1.5">
                    <Activity size={14} className="text-slate-500" /> Clinical History & Notes
                  </h4>
                  <p className="text-slate-600 leading-relaxed font-semibold italic">
                    "{healthRecord.medicalHistory}"
                  </p>
                  <div className="pt-2 text-[10px] text-slate-400 font-mono">
                    Last medical checkup conducted on: <strong className="text-slate-600 font-bold">{healthRecord.lastCheckupDate}</strong>
                  </div>
                </div>

                {/* Treatment or special instructions */}
                <div className="bg-slate-50/60 p-4 border border-slate-150 rounded-xl space-y-2">
                  <h4 className="font-bold text-slate-850 flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-slate-500" /> Current Treatment & Regimen
                  </h4>
                  <p className="text-slate-600 leading-relaxed font-semibold italic">
                    {healthRecord.currentTreatment || "None registered (General status is fully fit)"}
                  </p>
                  
                  {/* Vaccinations */}
                  <div className="space-y-1 pt-1.5">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Immunisation Check:</span>
                    <div className="flex flex-wrap gap-1">
                      {healthRecord.vaccinations.length > 0 ? (
                        healthRecord.vaccinations.map((vac, idx) => (
                          <span key={idx} className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[9px] px-1.5 py-0.5 rounded font-bold">
                            ✓ {vac}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-400 italic text-[10px]">No vaccines recorded.</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Allergies and active conditions tag rows */}
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3 border border-dashed border-rose-200/80 bg-rose-50/10 rounded-xl space-y-1.5">
                    <span className="text-[10px] text-rose-800/80 uppercase font-black tracking-wider block">Registered Allergies</span>
                    <div className="flex flex-wrap gap-1">
                      {healthRecord.allergies.length > 0 && healthRecord.allergies[0] !== "None" ? (
                        healthRecord.allergies.map((alg, idx) => (
                          <span key={idx} className="bg-rose-100/50 text-rose-800 border border-rose-200 text-[10px] font-bold px-2 py-0.5 rounded">
                            ⚠ {alg}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-400 italic text-[10px]">No active allergens or clinical sensitivity reported.</span>
                      )}
                    </div>
                  </div>

                  <div className="p-3 border border-dashed border-amber-200/80 bg-amber-50/10 rounded-xl space-y-1.5">
                    <span className="text-[10px] text-amber-800/85 uppercase font-black tracking-wider block">Reported Medical Conditions</span>
                    <div className="flex flex-wrap gap-1">
                      {healthRecord.medicalConditions.length > 0 && healthRecord.medicalConditions[0] !== "None" ? (
                        healthRecord.medicalConditions.map((cond, idx) => (
                          <span key={idx} className="bg-amber-100/50 text-amber-800 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded">
                            ✚ {cond}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-400 italic text-[10px]">No active chronic clinical illnesses reported.</span>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="py-6 text-center text-slate-400 italic text-xs bg-slate-50 rounded-xl border border-slate-100">
                No health surveillance record initialized for this kit number. Clinical profiles are managed by the Hostel Warden.
              </div>
            )}
          </div>

          {/* Section 3: Conduct Feed and Disciplinary Actions */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4" id="conduct-feed-card">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl">
                  <Award size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Conduct & Disciplinary Record</h3>
                  <p className="text-xs text-slate-500">Summary of rewards, sanctions, punishments, and character certificates</p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <span className="bg-indigo-50 text-indigo-800 border border-indigo-100 font-mono text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {rewards.length} Rewards
                </span>
                <span className="bg-rose-50 text-rose-800 border border-rose-100 font-mono text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {punishments.length} Sanctions
                </span>
              </div>
            </div>

            {cadetDisciplineRecords.length > 0 ? (
              <div className="space-y-3">
                {cadetDisciplineRecords.map((item, idx) => {
                  const isReward = item.type === 'Reward';
                  return (
                    <div 
                      key={idx} 
                      className={`p-3.5 rounded-xl border text-xs space-y-2 flex gap-3 ${
                        isReward 
                          ? 'bg-indigo-50/50 border-indigo-100 text-indigo-950' 
                          : 'bg-rose-50/50 border-rose-100 text-rose-950'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {isReward ? (
                          <div className="p-1.5 bg-indigo-100 rounded-lg text-indigo-700">
                            <Award size={16} />
                          </div>
                        ) : (
                          <div className="p-1.5 bg-rose-100 rounded-lg text-rose-600">
                            <ShieldAlert size={16} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-black text-slate-850 text-xs sm:text-sm">{item.title}</h4>
                          <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0">{item.date}</span>
                        </div>
                        <p className="text-slate-600 leading-normal font-medium">{item.description}</p>
                        <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400">
                          <span>Issued by authority: <strong className="text-slate-600 font-semibold">{item.authority}</strong></span>
                          <span className={`px-1.5 py-0.5 rounded font-bold uppercase ${isReward ? 'bg-indigo-100 text-indigo-800' : 'bg-rose-100/60 text-rose-800'}`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 text-center bg-emerald-50/35 border border-dashed border-emerald-200/80 rounded-xl space-y-2">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={18} />
                </div>
                <h4 className="font-bold text-emerald-800 text-xs">Exemplary Conduct & Demeanor</h4>
                <p className="text-[11px] text-emerald-700/80 leading-normal max-w-md mx-auto">
                  No active disciplinary punishments, incident reviews, or code-of-conduct violations have been filed against this cadet. Status is set to exemplary.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
