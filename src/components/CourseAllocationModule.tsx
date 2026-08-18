import React, { useState } from 'react';
import { 
  Users, 
  BookOpen, 
  Plus, 
  X, 
  Grid3X3,
  Layers,
  ListTodo,
  Sparkles,
  Search,
  Edit,
  Trash2,
  Check,
  Award,
  BookMarked,
  Layers3,
  PlusCircle,
  HelpCircle
} from 'lucide-react';
import { CourseAllocation, TeacherProfile, ClassLevel, SectionName, UserRole } from '../types';
import { getClassToBatchName, getBatchToClassLevel } from './TimetableModule';

interface CourseAllocationModuleProps {
  allocations: CourseAllocation[];
  setAllocations: React.Dispatch<React.SetStateAction<CourseAllocation[]>>;
  teachers: TeacherProfile[];
  activeRole: UserRole;
}

export default function CourseAllocationModule({
  allocations,
  setAllocations,
  teachers,
  activeRole
}: CourseAllocationModuleProps) {
  // Navigation tabs matching words requested
  const [activeTab, setActiveTab] = useState<'class-wise' | 'batch-wise' | 'complete-all'>('class-wise');

  // Parameters
  const [selectedClass, setSelectedClass] = useState<ClassLevel>('11');
  const [selectedSection, setSelectedSection] = useState<SectionName>('A');
  const [selectedBatch, setSelectedBatch] = useState<string>('14th Entry Batch');

  // Search filter for lists
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAllocId, setEditingAllocId] = useState<string | null>(null);

  const [allocTeacherId, setAllocTeacherId] = useState<string>(teachers[0]?.id || '');
  const [allocSubject, setAllocSubject] = useState<string>('');
  const [allocClassLevel, setAllocClassLevel] = useState<ClassLevel>('11');
  const [allocSectionName, setAllocSectionName] = useState<SectionName>('A');
  const [allocHours, setAllocHours] = useState<number>(4);

  // Constants
  const classes: ClassLevel[] = ['8', '9', '10', '11', '12'];
  const sections: SectionName[] = ['A', 'B', 'C'];
  const batches = ['13th Entry Batch', '14th Entry Batch', '15th Entry Batch', '16th Entry Batch', '17th Entry Batch'];

  // Handle auto-populating subjects when teacher changes
  const handleTeacherChange = (teacherId: string) => {
    setAllocTeacherId(teacherId);
    const teacher = teachers.find(t => t.id === teacherId);
    if (teacher && teacher.assignedSubjects.length > 0) {
      setAllocSubject(teacher.assignedSubjects[0]);
    } else {
      setAllocSubject('');
    }
  };

  // Open form to Create
  const handleStartAdd = () => {
    setEditingAllocId(null);
    const firstTeacher = teachers[0];
    setAllocTeacherId(firstTeacher?.id || '');
    if (firstTeacher && firstTeacher.assignedSubjects.length > 0) {
      setAllocSubject(firstTeacher.assignedSubjects[0]);
    } else {
      setAllocSubject('');
    }
    setAllocClassLevel(selectedClass);
    setAllocSectionName(selectedSection);
    setAllocHours(4);
    setShowAddForm(true);
  };

  // Open form to Edit
  const handleStartEdit = (alloc: CourseAllocation) => {
    setEditingAllocId(alloc.id);
    setAllocTeacherId(alloc.teacherId);
    setAllocSubject(alloc.subject);
    setAllocClassLevel(alloc.classLevel);
    setAllocSectionName(alloc.section);
    setAllocHours(alloc.hoursPerWeek);
    setShowAddForm(true);
  };

  // Save / Update Allocation handler
  const handleSaveAllocation = (e: React.FormEvent) => {
    e.preventDefault();

    if (!allocSubject.trim()) {
      alert("Please map or write a Subject for the course assignment.");
      return;
    }

    const teacher = teachers.find(t => t.id === allocTeacherId);
    if (!teacher) {
      alert("Selected Faculty Profile not found.");
      return;
    }

    // Business check: "Subject must be assigned according to the Faculty Profile"
    // Warn or enforce checks. Let's warn but allow custom, or let's double check if subject is in their profile
    const subjectInProfile = teacher.assignedSubjects.some(sub => sub.toLowerCase().trim() === allocSubject.toLowerCase().trim());
    if (!subjectInProfile) {
      const confirmCustom = window.confirm(
        `Disclaimer: "${allocSubject}" is not listed as a primary teaching domain in Prof. ${teacher.fullName}'s Profile. \nWould you like to assign it anyway and append it to their Teaching Subjects?`
      );
      if (!confirmCustom) return;
    }

    const batchName = getClassToBatchName(allocClassLevel);

    if (editingAllocId) {
      // Update
      setAllocations(allocations.map(a => {
        if (a.id === editingAllocId) {
          return {
            ...a,
            teacherId: allocTeacherId,
            subject: allocSubject,
            classLevel: allocClassLevel,
            section: allocSectionName,
            entryBatch: batchName,
            hoursPerWeek: Number(allocHours)
          };
        }
        return a;
      }));
      setEditingAllocId(null);
      alert("Course Allocation modified successfully.");
    } else {
      // Create
      const newId = `C-ALL-${Date.now().toString().slice(-4)}`;
      const newAlloc: CourseAllocation = {
        id: newId,
        teacherId: allocTeacherId,
        subject: allocSubject,
        classLevel: allocClassLevel,
        section: allocSectionName,
        entryBatch: batchName,
        hoursPerWeek: Number(allocHours)
      };
      setAllocations([...allocations, newAlloc]);
      alert("New Course registered & assigned to Faculty successfully!");
    }

    setShowAddForm(false);
  };

  // Delete Allocation
  const handleDeleteAllocation = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete and unassign course allocation for: ${name}?`)) {
      setAllocations(allocations.filter(a => a.id !== id));
      alert("Course allocation unassigned.");
    }
  };

  return (
    <div className="space-y-6" id="course-allocation-wing">
      
      {/* Module Title card header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-neutral-100 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2.5 bg-indigo-50 text-indigo-900 rounded-lg shrink-0">
            <BookMarked size={22} className="text-indigo-900" />
          </div>
          <div>
            <h2 className="text-base font-sans font-bold text-neutral-800">Academic Course Allocations</h2>
            <p className="text-xs text-neutral-500 font-medium font-sans">Assign teaching subjects to faculty profiles based on their certified experience and specialties</p>
          </div>
        </div>

        {!showAddForm && (
          <button 
            id="btn-show-add-alloc"
            onClick={handleStartAdd}
            className="w-full sm:w-auto bg-indigo-900 hover:bg-indigo-950 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shrink-0 shadow-xs"
          >
            <Plus size={16} /> Assign Course to Faculty
          </button>
        )}
      </div>

      {/* Primary views selection matching words requested */}
      <div className="flex rounded-xl bg-neutral-100 p-1 w-full" id="course-tab-selector">
        <button 
          id="tab-course-class-wise"
          onClick={() => {
            setActiveTab('class-wise');
            setShowAddForm(false);
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeTab === 'class-wise' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
        >
          <Grid3X3 size={15} /> Class-wise (section)
        </button>
        <button 
          id="tab-course-batch-wise"
          onClick={() => {
            setActiveTab('batch-wise');
            setShowAddForm(false);
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeTab === 'batch-wise' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
        >
          <Layers3 size={15} /> Entry/ Batch wise
        </button>
        <button 
          id="tab-course-complete-all"
          onClick={() => {
            setActiveTab('complete-all');
            setShowAddForm(false);
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeTab === 'complete-all' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
        >
          <ListTodo size={15} /> Complete All Entries
        </button>
      </div>

      {/* ADD / EDIT ASSIGNMENT FORM */}
      {showAddForm && (
        <div id="add-allocation-form" className="bg-white p-6 rounded-2xl border border-neutral-150 shadow-md max-w-xl mx-auto space-y-4 animate-fade-in text-xs">
          <div className="flex justify-between items-center border-b pb-2">
            <span className="font-bold text-neutral-800 text-sm flex items-center gap-1">
              <Sparkles size={15} className="text-indigo-805 text-indigo-900" />
              {editingAllocId ? 'Update Faculty Course Allocation' : 'Assign New Course Load'}
            </span>
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)} 
              className="text-neutral-400 hover:text-neutral-600 font-extrabold text-sm"
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleSaveAllocation} className="space-y-4">
            
            {/* Field 1: Choose Faculty profile */}
            <div>
              <label className="block text-neutral-700 font-bold mb-1">Select Faculty Member Profile *</label>
              <select 
                value={allocTeacherId} 
                onChange={(e) => handleTeacherChange(e.target.value)} 
                className="w-full bg-neutral-50 border border-neutral-300 p-2.5 rounded text-xs focus:bg-white focus:border-indigo-500 font-medium"
              >
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} ({t.id}) &mdash; {t.qualification}
                  </option>
                ))}
              </select>
            </div>

            {/* Field 2: Subject options populated according to their profile */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-neutral-700 font-bold">Select Taught Subject *</label>
                <span className="text-[10px] text-indigo-900 font-semibold bg-indigo-50 px-2 py-0.2 rounded">Matched in Profile</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border">
                {/* Pick from Profile list */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Faculty Specialty List:</label>
                  {teachers.find(t => t.id === allocTeacherId)?.assignedSubjects.length ? (
                    <select 
                      value={allocSubject} 
                      onChange={(e) => setAllocSubject(e.target.value)}
                      className="w-full bg-white border rounded p-1.5 text-xs font-semibold"
                    >
                      {teachers.find(t => t.id === allocTeacherId)?.assignedSubjects.map(sub => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-red-500 italic text-[10px] block py-1">Faculty profile lists no custom specialties</span>
                  )}
                </div>

                {/* Or Custom input subject */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Or write custom Subject name:</label>
                  <input 
                    type="text" 
                    placeholder="Type customized title" 
                    value={allocSubject} 
                    onChange={(e) => setAllocSubject(e.target.value)}
                    className="w-full bg-white border rounded p-1 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Field 3: Class & Section mapping */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Allocate Class Level *</label>
                <select 
                  value={allocClassLevel} 
                  onChange={(e) => setAllocClassLevel(e.target.value as ClassLevel)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-indigo-500"
                >
                  {classes.map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1">Section Stream Zone *</label>
                <select 
                  value={allocSectionName} 
                  onChange={(e) => setAllocSectionName(e.target.value as SectionName)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-indigo-500"
                >
                  {sections.map(s => <option key={s} value={s}>Section {s}</option>)}
                </select>
              </div>
            </div>

            {/* Field 4: Weekly hours load */}
            <div>
              <label className="block text-neutral-700 font-bold mb-1">Planned Credit Hours (Weekly Lecturing Loads)</label>
              <input 
                type="number" 
                min={1} 
                max={20} 
                value={allocHours} 
                onChange={(e) => setAllocHours(Number(e.target.value))} 
                className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-indigo-500 font-mono" 
              />
              <p className="text-[10px] text-neutral-400 mt-0.5">Standard duration is typically 4 periods/hours weekly per subject stream</p>
            </div>

            {/* Save Button */}
            <button 
              id="submit-allocation-btn"
              type="submit" 
              className="w-full bg-indigo-900 text-white font-bold py-2.5 rounded-xl transition hover:bg-indigo-950 flex items-center justify-center gap-1 shadow-md"
            >
              <Check size={14} /> Commit Allocation Configuration
            </button>
          </form>
        </div>
      )}

      {/* TAB 1: CLASS-WISE SECTIONS */}
      {activeTab === 'class-wise' && !showAddForm && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-wrap gap-4 items-center shadow-xs">
            <span className="text-xs font-bold text-neutral-700">Explore Classroom Courses:</span>
            <div className="flex gap-2">
              <select 
                value={selectedClass} 
                onChange={(e) => setSelectedClass(e.target.value as ClassLevel)} 
                className="bg-neutral-50 border rounded-lg text-xs p-1.5 focus:outline-none font-bold"
              >
                {classes.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
              <select 
                value={selectedSection} 
                onChange={(e) => setSelectedSection(e.target.value as SectionName)} 
                className="bg-neutral-50 border rounded-lg text-xs p-1.5 focus:outline-none font-bold"
              >
                {sections.map(sec => <option key={sec} value={sec}>Section {sec}</option>)}
              </select>
            </div>

            <span className="text-[10px] font-mono text-indigo-900 bg-indigo-50 font-bold px-2.5 py-1 rounded-full border border-indigo-150">
              Assigned Batch equivalent: {getClassToBatchName(selectedClass)}
            </span>
          </div>

          {/* List display */}
          <div className="bg-white rounded-xl border p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-neutral-800 flex items-center gap-1.5 border-b pb-2 select-none">
              <BookOpen size={16} className="text-indigo-900" />
              Active Course Load layout for {selectedClass}-{selectedSection}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allocations
                .filter(a => a.classLevel === selectedClass && a.section === selectedSection)
                .map(alloc => {
                  const faculty = teachers.find(t => t.id === alloc.teacherId);
                  return (
                    <div key={alloc.id} className="bg-slate-50 border rounded-xl p-4 space-y-3 relative group hover:border-indigo-400 transition">
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] font-mono bg-neutral-200 text-slate-700 px-1.5 py-0.5 rounded font-bold uppercase">{alloc.id}</span>
                        <span className="bg-indigo-50 border text-indigo-950 font-bold font-mono text-[9px] px-1.5 py-0.5 rounded-lg shrink-0">
                          {alloc.hoursPerWeek} Hrs/wk
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-neutral-850 text-xs">{alloc.subject}</h4>
                        <div className="flex items-center gap-2 mt-2 pt-1 border-t border-dashed">
                          <img 
                            src={faculty?.photograph || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=150&q=80'} 
                            alt="faculty icon" 
                            className="w-7 h-7 rounded-full object-cover border"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <p className="font-semibold text-neutral-800 text-[11px] leading-tight">{faculty?.fullName || "Faculty member"}</p>
                            <p className="text-[10px] text-neutral-400 font-mono">Code: {alloc.teacherId}</p>
                          </div>
                        </div>
                      </div>

                      {/* Floating operations buttons */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-0.5 transition duration-150">
                        <button 
                          onClick={() => handleStartEdit(alloc)}
                          className="text-indigo-900 bg-white border rounded p-1 hover:bg-slate-50 transition"
                          title="Modify Allocation"
                        >
                          <Edit size={11} />
                        </button>
                        <button 
                          onClick={() => handleDeleteAllocation(alloc.id, alloc.subject)}
                          className="text-rose-600 bg-white border rounded p-1 hover:bg-rose-50 transition"
                          title="Unassign course"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>

                    </div>
                  );
                })}

              {allocations.filter(a => a.classLevel === selectedClass && a.section === selectedSection).length === 0 && (
                <div className="col-span-full py-12 text-center bg-white border rounded-2xl text-neutral-450 italic text-[11px]">
                  No course allocations assigned for this specified classroom level yet. Click 'Assign Course to Faculty' to allot a subject.
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: BATCH-WISE VIEW */}
      {activeTab === 'batch-wise' && !showAddForm && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-wrap gap-4 items-center shadow-xs">
            <span className="text-xs font-bold text-neutral-700">Filter by Entry Batch:</span>
            <select 
              value={selectedBatch} 
              onChange={(e) => {
                setSelectedBatch(e.target.value);
                const cl = getBatchToClassLevel(e.target.value);
                setSelectedClass(cl);
              }}
              className="bg-neutral-50 border rounded-lg text-xs p-1.5 focus:outline-none font-bold w-56"
            >
              {batches.map(b => <option key={b} value={b}>{b}</option>)}
            </select>

            <span className="text-[10px] font-mono text-green-905 bg-green-50 font-bold px-2.5 py-1 rounded-full border border-green-150 text-green-800">
              Maps to: Class {getBatchToClassLevel(selectedBatch)} Stream (Sections A, B, C)
            </span>
          </div>

          {/* Unified Batch summary cards list */}
          <div className="bg-white rounded-xl border p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-indigo-950 flex items-center gap-1.5 border-b pb-2 select-none">
              <Layers size={16} />
              Unified Allocations for cadet cohort: {selectedBatch}
            </h3>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {sections.map(secName => {
                const targetCl = getBatchToClassLevel(selectedBatch);
                const secAllocations = allocations.filter(a => a.classLevel === targetCl && a.section === secName);
                const totalHours = secAllocations.reduce((sum, current) => sum + current.hoursPerWeek, 0);

                return (
                  <div key={secName} className="bg-slate-50/70 p-4 rounded-xl border border-neutral-200 shadow-3xs space-y-3">
                    <div className="flex justify-between items-center border-b pb-1.5">
                      <span className="font-extrabold text-[11px] text-slate-800 uppercase tracking-wider font-sans">Section {secName}</span>
                      <span className="bg-green-105 bg-green-50 text-green-900 border border-green-200 font-mono font-bold text-[9px] px-2 py-0.5 rounded-full">
                        {totalHours} Total Lecture Hrs/wk
                      </span>
                    </div>

                    <div className="space-y-2">
                      {secAllocations.map(alloc => {
                        const faculty = teachers.find(t => t.id === alloc.teacherId);
                        return (
                          <div key={alloc.id} className="bg-white p-3 rounded-lg border flex justify-between items-center text-xs">
                            <div>
                              <p className="font-bold text-neutral-850 leading-tight">{alloc.subject}</p>
                              <p className="text-[10px] text-slate-500 pt-0.5">Prof. {faculty?.fullName || alloc.teacherId}</p>
                            </div>
                            <span className="bg-indigo-50 text-indigo-905 px-2 py-0.5 rounded font-mono font-bold text-[9px]">
                              {alloc.hoursPerWeek} Hrs
                            </span>
                          </div>
                        );
                      })}

                      {secAllocations.length === 0 && (
                        <div className="text-center py-10 bg-white/50 border border-dashed rounded-lg text-neutral-400 italic text-[10px]">No subjects mapped for Stream {secName} yet</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}

      {/* TAB 3: COMPLETE ALL ENTRIES */}
      {activeTab === 'complete-all' && (
        <div className="space-y-4 animate-fade-in">
          {/* Subheader Filters */}
          <div className="bg-white p-4 rounded-xl border border-neutral-105 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xs">
            <span className="text-xs font-bold text-neutral-700 flex items-center gap-1 select-none">
              <ListTodo size={14} className="text-indigo-900" />
              Complete Active Allocations Listing Directory:
              <span className="font-mono bg-indigo-50 text-indigo-905 px-2.5 py-0.5 rounded-full text-[10px] ml-1 font-bold border border-indigo-100">{allocations.length} items total</span>
            </span>

            <div className="relative w-full sm:max-w-xs">
              <input 
                type="text" 
                placeholder="Search allocations by subject, teacher..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="w-full pl-8 pr-8 py-1.5 bg-neutral-50 hover:bg-neutral-100/50 border border-neutral-200 focus:bg-white focus:border-indigo-500 rounded-lg text-xs outline-hidden transition"
              />
              <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400">
                <Search size={14} />
              </div>
              {searchTerm && (
                <button 
                  type="button" 
                  onClick={() => setSearchTerm('')} 
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-neutral-400 hover:text-neutral-600 hover:bg-slate-200 rounded-full"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Master layout directory table */}
          <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-indigo-950 text-white font-mono text-[10px] uppercase font-bold tracking-wider">
                  <th className="p-3">Allocation ID</th>
                  <th className="p-3">Class/Section Target</th>
                  <th className="p-3">Cadet Entry Batch equivalent</th>
                  <th className="p-3">Subject Specialty Taught</th>
                  <th className="p-3">Assigned Faculty Instructor</th>
                  <th className="p-3">Quals & Credentials</th>
                  <th className="p-3 text-center">Hours Loads</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-neutral-700 font-medium">
                {allocations
                  .filter(item => {
                    const term = searchTerm.trim().toLowerCase();
                    if (!term) return true;
                    const faculty = teachers.find(t => t.id === item.teacherId)?.fullName || '';
                    return (
                      item.subject.toLowerCase().includes(term) ||
                      item.entryBatch.toLowerCase().includes(term) ||
                      faculty.toLowerCase().includes(term) ||
                      item.id.toLowerCase().includes(term)
                    );
                  })
                  .map(a => {
                    const faculty = teachers.find(t => t.id === a.teacherId);
                    return (
                      <tr key={a.id} className="hover:bg-slate-50 transition">
                        <td className="p-3 font-mono font-bold text-indigo-900">{a.id}</td>
                        <td className="p-3 font-semibold">Class {a.classLevel}-{a.section}</td>
                        <td className="p-3 text-neutral-500">{a.entryBatch}</td>
                        <td className="p-3 font-bold text-neutral-850 bg-slate-50/30">{a.subject}</td>
                        <td className="p-3 font-bold text-neutral-800">{faculty?.fullName || a.teacherId}</td>
                        <td className="p-3 text-slate-500 text-[11px] font-normal italic">{faculty?.qualification || "M.Sc Level Professional"}</td>
                        <td className="p-3 text-center font-mono font-bold text-indigo-900">{a.hoursPerWeek} hrs/week</td>
                        <td className="p-3 text-right whitespace-nowrap space-x-1">
                          <button
                            onClick={() => handleStartEdit(a)}
                            className="p-1 text-slate-700 hover:text-indigo-900 border rounded hover:bg-slate-100 inline-block"
                            title="Edit allocation"
                          >
                            <Edit size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteAllocation(a.id, a.subject)}
                            className="p-1 text-rose-600 border rounded hover:bg-rose-50 inline-block"
                            title="Unassign allocation"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                {allocations.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-neutral-450 italic">No master course allocations are logged in secondary database schema.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
