import React, { useState } from 'react';
import { 
  Award, 
  ShieldAlert, 
  Plus, 
  Trash2, 
  Check, 
  Search, 
  Filter, 
  AlertOctagon, 
  BadgeAlert, 
  Dribbble, 
  Trophy,
  Users
} from 'lucide-react';
import { Cadet, DisciplineRecord, ExtraCurricularActivity, UserRole } from '../types';

interface DisciplineBehaviorProps {
  cadets: Cadet[];
  discipline: DisciplineRecord[];
  setDiscipline: React.Dispatch<React.SetStateAction<DisciplineRecord[]>>;
  activities: ExtraCurricularActivity[];
  setActivities: React.Dispatch<React.SetStateAction<ExtraCurricularActivity[]>>;
  activeRole: UserRole;
}

export default function DisciplineBehavior({
  cadets,
  discipline,
  setDiscipline,
  activities,
  setActivities,
  activeRole
}: DisciplineBehaviorProps) {
  // Navigation: 'discipline' | 'activities'
  const [subTab, setSubTab] = useState<'discipline' | 'activities'>('discipline');

  // Search/Filters
  const [disciplineFilter, setDisciplineFilter] = useState<'All' | 'Punishment' | 'Reward' | 'Incident Report'>('All');
  const [cadetSearch, setCadetSearch] = useState('');

  // New Conduct Record Form states
  const [showAddConduct, setShowAddConduct] = useState(false);
  const [conductKit, setConductKit] = useState(cadets[0]?.kitNumber || '');
  const [conductType, setConductType] = useState<'Punishment' | 'Reward' | 'Incident Report'>('Reward');
  const [conductTitle, setConductTitle] = useState('');
  const [conductDesc, setConductDesc] = useState('');
  const [conductSeverity, setConductSeverity] = useState<'Low' | 'Medium' | 'High'>('Low');
  const [conductAuthority, setConductAuthority] = useState('College Principal');

  // New Activity Form states
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [actKit, setActKit] = useState(cadets[0]?.kitNumber || '');
  const [actCategory, setActCategory] = useState<'Sports' | 'Clubs' | 'Debates' | 'Events' | 'Other'>('Sports');
  const [actName, setActName] = useState('');
  const [actAchievements, setActAchievements] = useState('');

  // Filter processes
  const filteredDiscipline = discipline.filter(d => {
    const cadet = cadets.find(c => c.kitNumber === d.kitNumber);
    const matchesSearch = cadet?.fullName.toLowerCase().includes(cadetSearch.toLowerCase()) || d.kitNumber.includes(cadetSearch);
    const matchesFilter = disciplineFilter === 'All' || d.type === disciplineFilter;
    return matchesSearch && matchesFilter;
  });

  const filteredActivities = activities.filter(a => {
    const cadet = cadets.find(c => c.kitNumber === a.kitNumber);
    return cadet?.fullName.toLowerCase().includes(cadetSearch.toLowerCase()) || a.kitNumber.includes(cadetSearch);
  });

  // 1. Submit Discipline/Conduct log
  const handleAddConductRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conductTitle || !conductDesc) {
      alert("Please fill in the record title and explanation.");
      return;
    }

    const newRecord: DisciplineRecord = {
      id: `DISC-${Date.now()}`,
      kitNumber: conductKit,
      type: conductType,
      title: conductTitle,
      description: conductDesc,
      date: new Date().toISOString().split('T')[0],
      severity: conductSeverity,
      authority: conductAuthority,
      status: conductType === 'Reward' ? 'Awarded' : 'Active'
    };

    setDiscipline([newRecord, ...discipline]);
    setShowAddConduct(false);
    setConductTitle('');
    setConductDesc('');
    alert(`Conduct file logged on Cadet Kit #${conductKit}: [${conductType}] ${conductTitle}`);
  };

  // 2. Submit Extra-Curricular milestone
  const handleAddActivityRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actName) {
      alert("Please enter a sport or club naming description.");
      return;
    }

    const newAct: ExtraCurricularActivity = {
      id: `EX-${Date.now()}`,
      kitNumber: actKit,
      category: actCategory,
      name: actName,
      achievements: actAchievements || "Active Participant",
      date: new Date().toISOString().split('T')[0],
    };

    setActivities([newAct, ...activities]);
    setShowAddActivity(false);
    setActName('');
    setActAchievements('');
    alert(`Extra-Curricular record added for Cadet Kit #${actKit}!`);
  };

  // 3. Resolve punishment index (Only Warden or Principal)
  const handleResolveSanction = (id: string) => {
    setDiscipline(discipline.map(d => {
      if (d.id === id) {
        return { ...d, status: 'Solved' };
      }
      return d;
    }));
    alert("Sanction status flagged as: 'Resolved Corrective Drills Completed'.");
  };

  return (
    <div className="space-y-6" id="conduct-enrichment-wing">
      {/* Module navigations tabs */}
      <div className="flex border-b border-neutral-200">
        <button 
          id="tab-discipline"
          type="button"
          onClick={() => setSubTab('discipline')}
          className={`py-3 px-6 text-sm font-bold tracking-wide border-b-2 flex items-center gap-2 transition ${subTab === 'discipline' ? 'border-indigo-700 text-indigo-950 bg-white' : 'border-transparent text-slate-505 hover:text-slate-800'}`}
        >
          <ShieldAlert size={16} /> Conduct & Moral Registry
        </button>
        <button 
          id="tab-extracurricular"
          type="button"
          onClick={() => setSubTab('activities')}
          className={`py-3 px-6 text-sm font-bold tracking-wide border-b-2 flex items-center gap-2 transition ${subTab === 'activities' ? 'border-indigo-700 text-indigo-955 bg-white' : 'border-transparent text-slate-505 hover:text-slate-800'}`}
        >
          <Trophy size={16} /> Extra-Curricular Milestones
        </button>
      </div>

      {/* SEARCH AND QUICK ADD BAR */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-neutral-100">
        {/* Search Input bar */}
        <div className="w-full sm:flex-1">
          <input 
            type="text" 
            placeholder="Search record by Cadet full name or Kit Number..."
            value={cadetSearch}
            onChange={(e) => setCadetSearch(e.target.value)}
            className="w-full bg-neutral-50 border p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-indigo-700 focus:outline-none"
          />
        </div>

        {/* Filters/Add Buttons according to Active Tab */}
        {subTab === 'discipline' ? (
          <div className="flex w-full sm:w-auto gap-2 text-xs">
            <select 
              value={disciplineFilter} 
              onChange={(e: any) => setDisciplineFilter(e.target.value)}
              className="bg-white border rounded-lg px-2 py-1.5 focus:outline-none"
            >
              <option value="All">All Types</option>
              <option value="Reward">Rewards Only</option>
              <option value="Punishment">Sanctions / Punishments</option>
              <option value="Incident Report">Incident Logs</option>
            </select>
            {activeRole !== 'Teacher' && !showAddConduct && (
              <button 
                id="btn-show-add-conduct"
                 onClick={() => setShowAddConduct(true)}
                className="bg-indigo-900 hover:bg-indigo-955 text-white font-bold p-2 px-3.5 rounded-xl font-sans transition flex items-center gap-1 shrink-0"
              >
                <Plus size={14} /> Log Conduct Note
              </button>
            )}
          </div>
        ) : (
          <div>
            {!showAddActivity && (
              <button 
                id="btn-show-add-activity"
                onClick={() => setShowAddActivity(true)}
                className="bg-indigo-800 hover:bg-indigo-900 text-white font-bold py-2 px-4 rounded-xl text-xs transition flex items-center gap-1 shrink-0"
              >
                <Plus size={14} /> Record Milestone
              </button>
            )}
          </div>
        )}
      </div>

      {/* MODE 1: CONDUCT REGISTRY */}
      {subTab === 'discipline' && (
        <div className="space-y-6">
          {showAddConduct && (
            <div id="add-conduct-form" className="bg-white p-6 rounded-2xl border border-neutral-150 shadow-md max-w-xl mx-auto space-y-4 animate-fade-in text-xs">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-bold text-neutral-800 text-sm">Create Conduct / Behavior Entry</span>
                <button type="button" onClick={() => setShowAddConduct(false)} className="text-neutral-400 hover:text-neutral-600">Close</button>
              </div>

              <form onSubmit={handleAddConductRecord} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-650 font-bold mb-1">Target Cadet Kit *</label>
                    <select value={conductKit} onChange={(e) => setConductKit(e.target.value)} className="w-full bg-neutral-50 border p-2 rounded">
                      {cadets.map(c => <option key={c.kitNumber} value={c.kitNumber}>Kit {c.kitNumber} - {c.fullName}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-650 font-bold mb-1">Registry Category</label>
                    <select value={conductType} onChange={(e: any) => setConductType(e.target.value)} className="w-full bg-neutral-50 border p-2 rounded">
                      <option value="Reward">Reward / Moral Commendation</option>
                      <option value="Punishment">Sanction / Disciplinary Punishment</option>
                      <option value="Incident Report">General Incident Note</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-650 font-bold mb-1">Title Designation *</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="e.g. Best Clean Cabinet badge or Late PT Rollcall"
                      value={conductTitle}
                      onChange={(e) => setConductTitle(e.target.value)}
                      className="w-full bg-neutral-50 border p-2 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-650 font-bold mb-1">Severity Indicator</label>
                    <select value={conductSeverity} onChange={(e: any) => setConductSeverity(e.target.value)} className="w-full bg-neutral-50 border p-2 rounded">
                      <option value="Low">Low (Minor Warning)</option>
                      <option value="Medium">Medium (Correction Drill)</option>
                      <option value="High">High (Warden board hearing)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-650 font-bold mb-1">Authority official</label>
                    <input 
                      type="text" 
                      value={conductAuthority}
                      onChange={(e) => setConductAuthority(e.target.value)}
                      className="w-full bg-neutral-50 border p-2 rounded"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-650 font-bold mb-1">Full Context / Description *</label>
                  <textarea 
                    required 
                    rows={3} 
                    value={conductDesc} 
                    placeholder="Enter detailed description of what took place."
                    onChange={(e) => setConductDesc(e.target.value)}
                    className="w-full border p-2 rounded"
                  />
                </div>

                <button 
                  id="btn-submit-conduct"
                  type="submit" 
                  className="w-full bg-indigo-900 text-white font-bold py-2 rounded transition hover:bg-indigo-950"
                >
                  Post Conduct Note
                </button>
              </form>
            </div>
          )}

          {/* Table display of conducts */}
          <div className="bg-white rounded-xl border border-neutral-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs sm:text-sm">
                <thead>
                  <tr className="bg-neutral-50 text-neutral-500 font-mono text-xs border-b">
                    <th className="p-3">Cadet Identity</th>
                    <th className="p-3">Category Type</th>
                    <th className="p-3">Title Description</th>
                    <th className="p-3">Conduct Details</th>
                    <th className="p-3">Warden Authority</th>
                    <th className="p-3 text-right">Status code</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-xs text-neutral-700">
                  {filteredDiscipline.map(record => {
                    const cdt = cadets.find(c => c.kitNumber === record.kitNumber);
                    const isReward = record.type === 'Reward';
                    return (
                      <tr key={record.id} className="hover:bg-neutral-50/50">
                        <td className="p-3">
                          <p className="font-bold text-neutral-800">{cdt?.fullName || "Cadet"}</p>
                          <p className="text-[10px] text-neutral-400 font-mono">Kit {record.kitNumber}</p>
                        </td>
                        <td className="p-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold text-[10px] ${
                            isReward ? 'bg-emerald-50 text-emerald-800 border-emerald-100 border' : 
                            record.type === 'Punishment' ? 'bg-red-50 text-red-800 border-red-100 border' :
                            'bg-amber-50 text-amber-800 border border-amber-100'
                          }`}>
                            {isReward ? <Award size={10} /> : <ShieldAlert size={10} />}
                            {record.type}
                          </span>
                        </td>
                        <td className="p-3 font-semibold text-neutral-900">{record.title}</td>
                        <td className="p-3 text-neutral-600 max-w-xs">{record.description}</td>
                        <td className="p-3 text-neutral-500 font-mono text-[11px]">
                          <p>{record.authority}</p>
                          <p className="text-neutral-400">{record.date}</p>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-neutral-400">Severity: {record.severity}</span>
                            <span className={`inline-block px-1.5 py-0.2 rounded font-bold text-[10px] ${record.status === 'Solved' ? 'bg-neutral-250 text-neutral-600 bg-neutral-100' : 'bg-rose-100 text-rose-800'}`}>
                              {record.status}
                            </span>
                            
                            {record.type === 'Punishment' && record.status === 'Active' && activeRole !== 'Teacher' && (
                              <button 
                                id={`btn-resolve-sanction-${record.id}`}
                                onClick={() => handleResolveSanction(record.id)}
                                className="text-[10px] text-indigo-700 font-bold hover:underline mt-1"
                              >
                                Resolve Drills
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: EXTRA-CURRICULAR LOGS */}
      {subTab === 'activities' && (
        <div className="space-y-6">
          {showAddActivity && (
            <div id="add-activity-form" className="bg-white p-6 rounded-2xl border border-neutral-150 shadow-md max-w-xl mx-auto space-y-4 animate-fade-in text-xs">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-bold text-neutral-800 text-sm">Add Extra-Curricular Milestone Record</span>
                <button type="button" onClick={() => setShowAddActivity(false)} className="text-neutral-400 hover:text-neutral-600">Close</button>
              </div>

              <form onSubmit={handleAddActivityRecord} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-650 font-bold mb-1">Target Cadet *</label>
                    <select value={actKit} onChange={(e) => setActKit(e.target.value)} className="w-full bg-neutral-50 border p-2 rounded">
                      {cadets.map(c => <option key={c.kitNumber} value={c.kitNumber}>Kit {c.kitNumber} - {c.fullName}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-650 font-bold mb-1">Activity Category</label>
                    <select value={actCategory} onChange={(e: any) => setActCategory(e.target.value)} className="w-full bg-neutral-50 border p-2 rounded">
                      <option value="Sports">Sports & Physical squads</option>
                      <option value="Clubs">College Clubs (Science, Drama)</option>
                      <option value="Debates">Declamation & English Debates</option>
                      <option value="Events">College Cultural Events</option>
                      <option value="Other">Other hobbies</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-650 font-bold mb-1">Club Name / Sport squad *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Volleyball High Guard or Mathematics Olympiad"
                    value={actName}
                    onChange={(e) => setActName(e.target.value)}
                    className="w-full bg-neutral-50 border p-2 rounded"
                  />
                </div>

                <div>
                  <label className="block text-neutral-650 font-bold mb-1">Achievements / Medals acquired</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Winner Gold Cup, Best Debater or Active Member"
                    value={actAchievements}
                    onChange={(e) => setActAchievements(e.target.value)}
                    className="w-full bg-neutral-50 border p-2 rounded"
                  />
                </div>

                <button 
                  id="btn-submit-activity"
                  type="submit" 
                  className="w-full bg-indigo-900 text-white font-bold py-2 rounded transition hover:bg-indigo-950"
                >
                  Record Milestone
                </button>
              </form>
            </div>
          )}

          {/* Cards bento design for extracurriculars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredActivities.map(activity => {
              const cdt = cadets.find(c => c.kitNumber === activity.kitNumber);
              return (
                <div key={activity.id} className="bg-white p-5 rounded-xl border border-neutral-150 flex gap-4 items-start shadow-xs hover:border-indigo-300 transition-all duration-300">
                  <div className="p-3 bg-indigo-50 text-indigo-700 rounded-xl shrink-0">
                    <Dribbble size={20} />
                  </div>

                  <div className="space-y-1 w-full text-xs">
                    <div className="flex justify-between items-center bg-indigo-50/20 px-2 py-0.5 rounded">
                      <span className="font-bold text-indigo-800 uppercase tracking-widest text-[9px]">{activity.category}</span>
                      <span className="text-[10px] text-neutral-450 font-mono">{activity.date}</span>
                    </div>

                    <h4 className="font-bold text-neutral-850 text-sm pt-1">{activity.name}</h4>
                    
                    <div className="flex items-center gap-1.5 text-xs text-neutral-700 pt-0.5">
                      <Trophy size={14} className="text-amber-500" />
                      <span className="font-medium">Awarded: <span className="font-bold text-neutral-900">{activity.achievements}</span></span>
                    </div>

                    <div className="pt-2 border-t border-dashed mt-2 flex justify-between items-center">
                      <span className="text-[10px] text-neutral-450">Trainee Cadet:</span>
                      <span className="font-bold font-mono text-neutral-750">Kit {activity.kitNumber} &mdash; {cdt?.fullName || "Cadet"}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
