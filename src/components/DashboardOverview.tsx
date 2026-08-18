import React, { useState } from 'react';
import { 
  Users, 
  Award, 
  ShieldAlert, 
  Calendar, 
  Activity, 
  Bed, 
  TrendingUp, 
  Home, 
  BookOpen, 
  Coffee, 
  PlusCircle, 
  UserCheck, 
  ChevronRight,
  TrendingDown,
  User,
  Heart,
  FileText
} from 'lucide-react';
import { Cadet, TeacherProfile, LeaveRecord, DisciplineRecord, HostelRoom, UserRole, CadetMarks, HealthRecord } from '../types';
import StudentOverviewSubTab from './StudentOverviewSubTab';
import AcademicTrendsChart from './AcademicTrendsChart';

interface DashboardOverviewProps {
  cadets: Cadet[];
  teachers: TeacherProfile[];
  leaves: LeaveRecord[];
  discipline: DisciplineRecord[];
  rooms: HostelRoom[];
  activeRole: UserRole;
  setActiveTab: (tab: string) => void;
  onQuickAddCadet: () => void;
  // New props for Student Overview sub-tab feature
  selectedCadetKit: string | null;
  setSelectedCadetKit: (kit: string | null) => void;
  dashboardSubTab: 'insights' | 'student-overview';
  setDashboardSubTab: (tab: 'insights' | 'student-overview') => void;
  marks: CadetMarks[];
  healths: HealthRecord[];
  onCadetClick?: (kit: string) => void;
}

export default function DashboardOverview({
  cadets,
  teachers,
  leaves,
  discipline,
  rooms,
  activeRole,
  setActiveTab,
  onQuickAddCadet,
  selectedCadetKit,
  setSelectedCadetKit,
  dashboardSubTab,
  setDashboardSubTab,
  marks,
  healths,
  onCadetClick
}: DashboardOverviewProps) {
  const [selectedMetric, setSelectedMetric] = useState<'trends' | 'academics' | 'hostel' | 'health'>('trends');

  // Math aggregates
  const totalCadets = cadets.length;
  const totalTeachers = teachers.length;
  const activeLeaves = leaves.filter(l => l.status === 'Approved').length;
  const criticalAllergiesCount = 3; // Static or derived from mock
  
  // Discipline aggregates
  const rewardsCount = discipline.filter(d => d.type === 'Reward').length;
  const punishmentsCount = discipline.filter(d => d.type === 'Punishment').length;
  const activeIncidents = discipline.filter(d => d.type === 'Incident Report').length;

  // Hostel occupancy
  const totalBeds = rooms.reduce((acc, r) => acc + r.capacity, 0);
  const allocatedBeds = rooms.reduce((acc, r) => acc + r.allocatedCadets.length, 0);
  const occupancyRate = totalBeds > 0 ? Math.round((allocatedBeds / totalBeds) * 100) : 0;

  // Recent logs
  const pendingLeavesList = leaves.filter(l => l.status === 'Approved' || l.status === 'Pending').slice(0, 3);
  const recentDisciplineList = discipline.slice(0, 3);

  return (
    <div id="dashboard-container" className="space-y-6">
      {/* Sub-tab selection bar for the Command Center */}
      <div className="flex border-b border-slate-200 mb-6 bg-white p-1.5 rounded-xl shadow-xs gap-1.5">
        <button
          onClick={() => setDashboardSubTab('insights')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
            dashboardSubTab === 'insights'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-650 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <TrendingUp size={14} />
          Command Center Insights
        </button>
        <button
          onClick={() => setDashboardSubTab('student-overview')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
            dashboardSubTab === 'student-overview'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-650 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <User size={14} />
          Cadet Student Overview
        </button>
      </div>

      {dashboardSubTab === 'student-overview' ? (
        <StudentOverviewSubTab
          cadets={cadets}
          marks={marks}
          healths={healths}
          discipline={discipline}
          rooms={rooms}
          selectedCadetKit={selectedCadetKit}
          setSelectedCadetKit={setSelectedCadetKit}
          onCadetClick={onCadetClick}
        />
      ) : (
        <>
          {/* Upper Status Bar - Welcome banner */}
      <div id="welcome-banner" className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-12 translate-y-12">
          <BookOpen size={240} />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <img 
              src="/src/assets/images/gccq_logo_1781939215824.jpg" 
              alt="GCCQ Logo" 
              className="w-16 h-16 object-contain rounded-full shadow-lg bg-white border-2 border-white/10 shrink-0 select-none hidden sm:block"
              referrerPolicy="no-referrer"
            />
            <div>
              <span className="bg-white/10 text-indigo-200 font-mono tracking-widest uppercase text-[10px] px-2.5 py-1 rounded-full border border-white/15">
                {activeRole} Console
              </span>
              <h1 className="text-3xl font-sans font-bold tracking-tight mt-2 flex items-center gap-2">
                <span>Girls' Cadet College Quetta</span>
                <span className="text-xs bg-indigo-500/30 text-indigo-200 border border-indigo-500/40 font-mono font-bold px-2 py-0.5 rounded uppercase select-none">GCCQ</span>
              </h1>
              <p className="text-indigo-200 text-sm mt-1.5 max-w-xl">
                Official command portal of GCC Quetta for managing academic records, health surveillance, discipline monitoring, and hostel allocation.
              </p>
            </div>
          </div>
          {/* Removed Enroll Cadet and Class Timetables buttons from header per user request */}
        </div>
      </div>

      {/* Grid of Key Numerical Analytics Cards - Dynamically highlights cards based on active role */}
      <div id="stats-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div 
          id="stat-cadets"
          onClick={() => setActiveTab('cadets')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-400 shadow-sm cursor-pointer group transition duration-300"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-slate-500 font-semibold text-xs tracking-wider uppercase font-sans">Enrolled Cadets</span>
              <p className="text-3xl font-sans font-black text-indigo-950 group-hover:text-indigo-900 transition">{totalCadets}</p>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-700 group-hover:bg-indigo-900 group-hover:text-white rounded-xl transition-all duration-300">
              <Users size={20} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-indigo-600 font-bold text-xs">
            <TrendingUp size={14} />
            <span>100% On-Campus Admitted</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div 
          id="stat-hostel" 
          onClick={() => setActiveTab('hostel')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-400 shadow-sm cursor-pointer group transition duration-300"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-slate-500 font-semibold text-xs tracking-wider uppercase font-sans">Hostel Occupancy</span>
              <p className="text-3xl font-sans font-black text-indigo-950 group-hover:text-indigo-900 transition">{allocatedBeds}/{totalBeds}</p>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-700 group-hover:bg-indigo-900 group-hover:text-white rounded-xl transition-all duration-300">
              <Bed size={20} />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 text-slate-500 text-xs">
            <div className="w-full bg-slate-150 bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${occupancyRate}%` }}></div>
            </div>
            <span className="font-bold text-indigo-700 shrink-0">{occupancyRate}%</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div 
          id="stat-leaves" 
          onClick={() => setActiveTab('hostel')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-400 shadow-sm cursor-pointer group transition duration-300"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-slate-500 font-semibold text-xs tracking-wider uppercase font-sans">Active Approved Leaves</span>
              <p className="text-3xl font-sans font-black text-indigo-950 group-hover:text-indigo-900 transition">{activeLeaves}</p>
            </div>
            <div className="p-3 bg-amber-50 text-amber-700 group-hover:bg-amber-600 group-hover:text-white rounded-xl transition-all duration-300">
              <Coffee size={20} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-amber-600 font-medium text-xs">
            <UserCheck size={14} />
            <span>Outing passes active today</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div 
          id="stat-discipline" 
          onClick={() => setActiveTab('discipline')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-400 shadow-sm cursor-pointer group transition duration-300"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-slate-500 font-semibold text-xs tracking-wider uppercase font-sans">Active Discipline Index</span>
              <p className="text-3xl font-sans font-black text-indigo-950 group-hover:text-indigo-900 transition">{rewardsCount}R / {punishmentsCount}P</p>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-700 group-hover:bg-indigo-900 group-hover:text-white rounded-xl transition-all duration-300">
              <Award size={20} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-indigo-600 font-bold text-xs">
            <TrendingUp size={14} />
            <span>Rewards exceed sanctions (Highly Disciplined)</span>
          </div>
        </div>
      </div>

      {/* Visual Charts section with mock interactive panels */}
      <div id="college-performance-visuals" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: SVG Visual Data Chart for Academics & Admin */}
        <div id="academic-charts-panel" className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-lg font-sans font-bold text-slate-800">Academic & Welfare Metrics</h2>
              <p className="text-xs text-slate-500">Real-time performance distribution for Cadets on Campus</p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button 
                id="btn-metric-trends"
                onClick={() => setSelectedMetric('trends')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${selectedMetric === 'trends' ? 'bg-white text-indigo-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Comparative Trends
              </button>
              <button 
                id="btn-metric-academics"
                onClick={() => setSelectedMetric('academics')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${selectedMetric === 'academics' ? 'bg-white text-indigo-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Subject Averages
              </button>
              <button 
                id="btn-metric-hostel"
                onClick={() => setSelectedMetric('hostel')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${selectedMetric === 'hostel' ? 'bg-white text-indigo-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Hostel Capacity
              </button>
            </div>
          </div>

          {selectedMetric === 'trends' ? (
            <AcademicTrendsChart marks={marks} />
          ) : selectedMetric === 'academics' ? (
            <div className="space-y-4">
              {/* Graphic showing bars */}
              <div className="space-y-3.5">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-slate-705 text-slate-700">Mathematics & Quantitative</span>
                    <span className="text-indigo-600 font-bold">89.5% Avg</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: '89.5%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-slate-700">Physics & Mechanics</span>
                    <span className="text-indigo-505 text-indigo-500 font-bold">81.2% Avg</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-2.5 rounded-full" style={{ width: '81.2%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-slate-700">Chemistry & Laboratories</span>
                    <span className="text-indigo-900 font-bold">86.7% Avg</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-900 h-2.5 rounded-full" style={{ width: '86.7%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-slate-700">British & English Literature</span>
                    <span className="text-amber-600 font-bold">85.0% Avg</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-2.5 rounded-full" style={{ width: '85.0%' }}></div>
                  </div>
                </div>
              </div>

              {/* Graphical illustration for statistics of overall class grades */}
              <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-between border border-slate-105 border-slate-100">
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 uppercase tracking-widest font-mono">Exam Status Tracker</p>
                  <p className="text-sm font-bold text-slate-800">CP1 & CP2 Exam Result Processing Complete</p>
                </div>
                <button 
                  id="btn-process-results"
                  onClick={() => setActiveTab('academics')} 
                  className="text-xs text-indigo-700 font-bold hover:underline flex items-center gap-1 shrink-0"
                >
                  Manage Grades <ChevronRight size={14} />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 font-medium">Breakdown of available bedspaces across Cadet houses / wings:</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {rooms.map((room, idx) => {
                  const percent = Math.round((room.allocatedCadets.length / room.capacity) * 100);
                  return (
                    <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-sm text-slate-700">{room.house}</span>
                        <span className="text-xs font-mono bg-slate-205 bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">{room.roomNumber}</span>
                      </div>
                      <div className="mt-4 space-y-1.5">
                        <div className="flex justify-between text-xs text-slate-505 text-slate-500">
                          <span>Occupancy</span>
                          <span className="font-semibold text-slate-700">{room.allocatedCadets.length} / {room.capacity} Beds</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-indigo-650 bg-indigo-600 h-1.5 rounded-full" style={{ width: `${percent}%` }}></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Side Bulleted Action Tickers which strictly adapts to standard admin roles */}
        <div id="action-tickers-panel" className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-sans font-bold text-slate-800">Operational Notices</h2>
            <p className="text-xs text-slate-505 text-slate-500 font-medium">Pending tasks and immediate incident monitors</p>
          </div>

          <div className="space-y-4">
            {/* Outing Leaves Tracker */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider font-bold">Leave & Outings Approved</h3>
              {pendingLeavesList.length > 0 ? (
                <div className="space-y-2">
                  {pendingLeavesList.map(item => {
                    const cdt = cadets.find(c => c.kitNumber === item.kitNumber);
                    return (
                      <div key={item.id} className="flex justify-between items-center p-2.5 bg-amber-50/60 rounded-xl border border-amber-100 text-xs shadow-3xs">
                        <div>
                          <p className="font-bold text-slate-800">
                            <button
                              onClick={() => onCadetClick && onCadetClick(item.kitNumber)}
                              className="hover:underline text-indigo-600 font-bold hover:text-indigo-800 cursor-pointer text-left transition duration-150"
                              title="Click to view full Student Overview"
                            >
                              {cdt?.fullName || "Cadet"}
                            </button>
                            <span className="text-slate-400 font-normal ml-1">(Kit {item.kitNumber})</span>
                          </p>
                          <p className="text-[11px] text-amber-800 font-semibold">{item.leaveType} | till {item.returnDate}</p>
                        </div>
                        <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold text-[10px]">
                          {item.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-400 text-xs italic">No active leaves found.</p>
              )}
            </div>

            {/* Discipline Monitors */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider font-bold">Recent Conduct Registry</h3>
              {recentDisciplineList.length > 0 ? (
                <div className="space-y-2">
                  {recentDisciplineList.map(item => {
                    const cdt = cadets.find(c => c.kitNumber === item.kitNumber);
                    const isReward = item.type === 'Reward';
                    return (
                      <div key={item.id} className={`flex gap-2 p-2.5 rounded-xl border text-xs ${isReward ? 'bg-indigo-50/50 border-indigo-100' : 'bg-rose-50/50 border-rose-100'}`}>
                        <div className="mt-0.5 shrink-0">
                          {isReward ? <Award className="text-indigo-750 text-indigo-600 w-4 h-4" /> : <ShieldAlert className="text-rose-650 text-rose-600 w-4 h-4" />}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{item.title}</p>
                          <p className="text-[11px] text-slate-500 font-medium">
                            Cadet:{" "}
                            <button
                              onClick={() => onCadetClick && onCadetClick(item.kitNumber)}
                              className="hover:underline text-indigo-600 font-bold hover:text-indigo-800 cursor-pointer transition duration-150"
                              title="Click to view full Student Overview"
                            >
                              {cdt?.fullName || "Kit "+item.kitNumber}
                            </button>{" "}
                            | {isReward ? 'Honored' : 'Sanction'}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-400 text-xs italic">No discipline logs found.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* College Entry & Academic Batch Progress Reference Timeline */}
      <div id="college-entry-progression" className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg font-sans font-bold text-slate-800">College Entry & Academic Batch Progress Registry</h2>
          <p className="text-xs text-slate-500">Official batch progression structure mapping cohorts across curriculum years</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            {
              entry: "1st Entry (Batch 2022)",
              details: [
                { year: "2022", class: "Class 8" },
                { year: "2023", class: "Class 9" },
                { year: "2024", class: "Class 10" },
                { year: "2025", class: "Class 11" },
                { year: "2026", class: "Class 12" }
              ],
              activeNow: "Class 12"
            },
            {
              entry: "2nd Entry (Batch 2023)",
              details: [
                { year: "2023", class: "Class 8" },
                { year: "2024", class: "Class 9" },
                { year: "2025", class: "Class 10" },
                { year: "2026", class: "Class 11" }
              ],
              activeNow: "Class 11"
            },
            {
              entry: "3rd Entry (Batch 2024)",
              details: [
                { year: "2024", class: "Class 8" },
                { year: "2025", class: "Class 9" },
                { year: "2026", class: "Class 10" }
              ],
              activeNow: "Class 10"
            },
            {
              entry: "4th Entry (Batch 2025)",
              details: [
                { year: "2025", class: "Class 8" },
                { year: "2026", class: "Class 9" }
              ],
              activeNow: "Class 9"
            },
            {
              entry: "5th Entry (Batch 2026)",
              details: [
                { year: "2026", class: "Class 8" }
              ],
              activeNow: "Class 8"
            }
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-50/60 hover:bg-slate-50 border border-slate-150 rounded-xl p-4 space-y-3 transition group">
              <div className="border-b border-slate-200/60 pb-2">
                <span className="text-[10px] font-mono font-bold tracking-wider text-indigo-650 uppercase block">GCC Registry</span>
                <span className="font-bold text-xs text-slate-800 font-sans block truncate" title={item.entry}>{item.entry}</span>
              </div>
              <div className="space-y-1.5">
                {item.details.map((d, dIdx) => {
                  const isCurrentYear = d.year === "2026";
                  return (
                    <div key={dIdx} className={`flex justify-between items-center text-[11px] p-1 rounded ${isCurrentYear ? 'bg-indigo-50 border border-indigo-150 text-indigo-950 font-bold' : 'text-slate-600'}`}>
                      <span className="font-mono">{d.year}</span>
                      <span>{d.class}</span>
                    </div>
                  );
                })}
              </div>
              <div className="pt-2 border-t border-dashed border-slate-200/80 flex justify-between items-center text-[10px]">
                <span className="text-slate-400 font-medium font-sans">Active (2026):</span>
                <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">{item.activeNow}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Role and Permissions Reference Quick Information Guide */}
      <div id="roles-reference-card" className="p-4 rounded-xl bg-slate-100/70 border border-slate-200 text-xs text-slate-650 text-slate-600 space-y-2">
        <h4 className="font-bold text-indigo-950">Role-Based Dashboard Features:</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 leading-relaxed font-semibold">
          <div>
            <span className="font-bold text-indigo-900">Admin</span>: Complete administrative config, cadet enrollment, fee structure, timetable configuration, and staff allocations.
          </div>
          <div>
            <span className="font-bold text-indigo-700">Principal</span>: Oversees academic, clinical statistics, discipline records, awards, generates college results and staff profiles.
          </div>
          <div>
            <span className="font-bold text-indigo-800">Teacher</span>: Subject-wise and student-wise academic marks entry, bulk uploads, class timetable reviews.
          </div>
          <div>
            <span className="font-bold text-amber-700">House Master</span>: Room assignments, medical registries, outing leave approvals and conduct monitoring.
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
