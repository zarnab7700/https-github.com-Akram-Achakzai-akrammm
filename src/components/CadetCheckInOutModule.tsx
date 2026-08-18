import React, { useState } from 'react';
import { 
  ArrowRightLeft, 
  LogIn, 
  LogOut, 
  Search, 
  Plus, 
  X, 
  Check, 
  Trash2, 
  Edit, 
  ShieldAlert, 
  UserCheck, 
  Clock, 
  Calendar,
  Sparkles,
  Award
} from 'lucide-react';
import { Cadet, CheckInOutRecord } from '../types';

interface CadetCheckInOutModuleProps {
  checkInOutRecords: CheckInOutRecord[];
  setCheckInOutRecords: React.Dispatch<React.SetStateAction<CheckInOutRecord[]>>;
  cadets: Cadet[];
}

export default function CadetCheckInOutModule({
  checkInOutRecords,
  setCheckInOutRecords,
  cadets
}: CadetCheckInOutModuleProps) {
  // Navigation internal tabs
  const [activeSubTab, setActiveSubTab] = useState<'all-logs' | 'currently-out' | 'active-presence'>('all-logs');

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Completed' | 'Active' | 'Delayed'>('all');

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);

  // Form variables
  const [formKitNumber, setFormKitNumber] = useState(cadets[0]?.kitNumber || '');
  const [formType, setFormType] = useState<'Check-In' | 'Check-Out'>('Check-Out');
  const [formDateTime, setFormDateTime] = useState(() => {
    // Current local ISO
    const now = new Date();
    // Format to datetime-local string
    const offset = now.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(now.getTime() - offset)).toISOString().slice(0, 16);
    return localISOTime;
  });
  const [formPurpose, setFormPurpose] = useState('Weekend visit');
  const [formAuthorizedBy, setFormAuthorizedBy] = useState('House Warden');
  const [formStatus, setFormStatus] = useState<'Completed' | 'Active' | 'Delayed'>('Active');
  const [formGatePassNo, setFormGatePassNo] = useState(`GP-${Math.floor(1000 + Math.random() * 9000)}`);
  const [formRemarks, setFormRemarks] = useState('');

  // Purposes list
  const purposes = [
    'Weekend visit',
    'Emergency medical',
    'Outing',
    'Sports Tournament',
    'Annual Winter Break',
    'Summer Vacation Leave',
    'Official Representative Duty',
    'Parental visit'
  ];

  // Authorities
  const authorities = [
    'Commandant / Principal',
    'Vice Principal',
    'Adjutant of Cadets',
    'House Warden',
    'Duty Officer',
    'Medical Officer'
  ];

  // Save/Update record handler
  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formKitNumber) {
      alert("Please select a cadet profile first.");
      return;
    }

    if (!formGatePassNo.trim()) {
      alert("A unique Gate Pass security serial number is required.");
      return;
    }

    if (editingRecordId) {
      // Modify
      setCheckInOutRecords(prev => prev.map(rec => rec.id === editingRecordId ? {
        ...rec,
        kitNumber: formKitNumber,
        type: formType,
        dateTime: formDateTime.replace('T', ' '),
        purpose: formPurpose,
        authorizedBy: formAuthorizedBy,
        status: formStatus,
        gatePassNo: formGatePassNo,
        remarks: formRemarks
      } : rec));
      setEditingRecordId(null);
      alert("Cadet Check-In/Check-Out entry updated successfully.");
    } else {
      // Create new
      const newRec: CheckInOutRecord = {
        id: `GP-LOG-${Date.now().toString().slice(-4)}`,
        kitNumber: formKitNumber,
        type: formType,
        dateTime: formDateTime.replace('T', ' '),
        purpose: formPurpose,
        authorizedBy: formAuthorizedBy,
        status: formStatus,
        gatePassNo: formGatePassNo,
        remarks: formRemarks
      };
      setCheckInOutRecords(prev => [newRec, ...prev]);
      alert(`Cadet ${formType} event recorded successfully! Gate Pass authorized.`);
    }

    setShowForm(false);
    resetFormValues();
  };

  const resetFormValues = () => {
    setFormKitNumber(cadets[0]?.kitNumber || '');
    setFormType('Check-Out');
    setFormPurpose('Weekend visit');
    setFormAuthorizedBy('House Warden');
    setFormStatus('Active');
    setFormRemarks('');
    setFormGatePassNo(`GP-${Math.floor(1000 + Math.random() * 9000)}`);
    setEditingRecordId(null);
  };

  const startEdit = (rec: CheckInOutRecord) => {
    setEditingRecordId(rec.id);
    setFormKitNumber(rec.kitNumber);
    setFormType(rec.type);
    
    // Check if space separated date can parse into HTML datetime format
    const formattedDate = rec.dateTime.includes(' ') ? rec.dateTime.replace(' ', 'T') : rec.dateTime;
    setFormDateTime(formattedDate);
    setFormPurpose(rec.purpose);
    setFormAuthorizedBy(rec.authorizedBy);
    setFormStatus(rec.status);
    setFormGatePassNo(rec.gatePassNo);
    setFormRemarks(rec.remarks || '');
    setShowForm(true);
  };

  const startQuickCheckIn = (checkoutRecord: CheckInOutRecord) => {
    // Generate Check-In for currently checked out cadet
    setEditingRecordId(null);
    setFormKitNumber(checkoutRecord.kitNumber);
    setFormType('Check-In');
    setFormPurpose(`Returning from: ${checkoutRecord.purpose}`);
    setFormAuthorizedBy(checkoutRecord.authorizedBy);
    setFormStatus('Completed');
    setFormGatePassNo(`RET-${checkoutRecord.gatePassNo}`);
    setFormRemarks(`Linked with outgoing gate pass ${checkoutRecord.gatePassNo}`);
    setShowForm(true);
  };

  const handleDeleteRecord = (id: string) => {
    if (window.confirm("Are you sure you want to permanently delete this secure Log Book entrance event?")) {
      setCheckInOutRecords(prev => prev.filter(rec => rec.id !== id));
      alert("Event removed from system logs.");
    }
  };

  // Logic: Identify current status of each cadet based on their LATEST log
  const getCadetCurrentStatus = (kitNumber: string): 'Inside' | 'Checked-Out' => {
    const cadetLogs = checkInOutRecords
      .filter(r => r.kitNumber === kitNumber)
      .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
    
    if (cadetLogs.length === 0) return 'Inside'; // Default behavior
    return cadetLogs[0].type === 'Check-Out' ? 'Checked-Out' : 'Inside';
  };

  // Helper counters
  const totalLogs = checkInOutRecords.length;
  const currentlyOutCount = cadets.filter(c => getCadetCurrentStatus(c.kitNumber) === 'Checked-Out').length;
  const insideCount = cadets.length - currentlyOutCount;

  // Filter logs for exhibition
  const logsToDisplay = checkInOutRecords.filter(rec => {
    // SubTab filtering
    if (activeSubTab === 'currently-out') {
      // Only checkout records that haven't been resolved or status of cadet is checked-out
      if (rec.type !== 'Check-Out') return false;
      if (rec.status === 'Completed') return false;
    } else if (activeSubTab === 'active-presence') {
      // Only check-ins
      if (rec.type !== 'Check-In') return false;
    }

    // Status Filter
    if (statusFilter !== 'all' && rec.status !== statusFilter) return false;

    // Search input
    const cadetObj = cadets.find(c => c.kitNumber === rec.kitNumber);
    const cadetName = cadetObj ? cadetObj.fullName.toLowerCase() : '';
    const query = searchTerm.toLowerCase().trim();

    return (
      rec.kitNumber.toLowerCase().includes(query) ||
      rec.gatePassNo.toLowerCase().includes(query) ||
      rec.purpose.toLowerCase().includes(query) ||
      rec.authorizedBy.toLowerCase().includes(query) ||
      cadetName.includes(query)
    );
  });

  return (
    <div className="space-y-6" id="checkin-checkout-wrapper">
      
      {/* Module Title card header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-neutral-105 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-rose-50 text-rose-800 rounded-xl shrink-0 animate-pulse">
            <ArrowRightLeft size={22} className="text-rose-800" />
          </div>
          <div>
            <h2 className="text-base font-sans font-bold text-neutral-850">Cadet Gate Check-In & Check-Out Register</h2>
            <p className="text-xs text-neutral-500 font-medium font-sans">Cadet movement telemetry. Log weekend passes, emergency releases, medical returns, and gate security compliance</p>
          </div>
        </div>

        {!showForm && (
          <button 
            id="btn-register-movement"
            onClick={() => {
              resetFormValues();
              setShowForm(true);
            }}
            className="w-full sm:w-auto bg-rose-900 hover:bg-rose-950 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shrink-0 shadow-xs"
          >
            <Plus size={16} /> Record Border Crossing
          </button>
        )}
      </div>

      {/* Analytical Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* On-campus strength */}
        <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-3xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
            <UserCheck size={20} />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-none">Inside HQ (On Campus)</span>
            <span className="text-xl font-bold text-slate-800 mt-1 block font-mono">
              {insideCount} <span className="text-xs font-semibold text-neutral-400">/ {cadets.length} Cadets</span>
            </span>
            <span className="text-[10px] text-emerald-600 font-medium">Safe in wings and barracks</span>
          </div>
        </div>

        {/* Out-campus strength */}
        <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-3xs flex items-center gap-3">
          <div className="p-3 bg-red-50 text-red-600 rounded-lg shrink-0">
            <LogOut size={20} className="text-red-600" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-none">Currently Checked-Out</span>
            <span className="text-xl font-bold text-rose-800 mt-1 block font-mono">{currentlyOutCount} cadets</span>
            <span className="text-[10px] text-rose-600 font-semibold">Holding active gate passes</span>
          </div>
        </div>

        {/* Security alerts */}
        <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-3xs flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg shrink-0">
            <ShieldAlert size={20} />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-none">Delayed Resumption Passes</span>
            <span className="text-xl font-bold text-slate-800 mt-1 block font-mono">
              {checkInOutRecords.filter(r => r.status === 'Delayed').length} incidents
            </span>
            <span className="text-[10px] text-amber-600 font-medium">Overdue check-in response logs</span>
          </div>
        </div>

      </div>

      {/* Movement subtab filters */}
      <div className="flex rounded-xl bg-neutral-100 p-1 w-full" id="gate-subtab-selector">
        <button 
          id="tab-gate-all-logs"
          onClick={() => {
            setActiveSubTab('all-logs');
            setShowForm(false);
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeSubTab === 'all-logs' ? 'bg-white text-rose-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
        >
          <ArrowRightLeft size={14} /> Full Entrance Log Book ({totalLogs})
        </button>
        <button 
          id="tab-gate-currently-out"
          onClick={() => {
            setActiveSubTab('currently-out');
            setShowForm(false);
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeSubTab === 'currently-out' ? 'bg-white text-rose-950 shadow-xs' : 'text-rose-500 hover:text-rose-900 font-bold'}`}
        >
          <LogOut size={14} /> Outstanding Checked-Out Passes ({currentlyOutCount})
        </button>
        <button 
          id="tab-gate-active-presence"
          onClick={() => {
            setActiveSubTab('active-presence');
            setShowForm(false);
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeSubTab === 'active-presence' ? 'bg-white text-rose-950 shadow-xs' : 'text-slate-500 hover:text-neutral-900'}`}
        >
          <LogIn size={14} /> Check-In Logs
        </button>
      </div>

      {/* RECORD MOVEMENT EVENT FORM */}
      {showForm && (
        <div id="check-in-out-record-form" className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-md max-w-xl mx-auto space-y-4 text-xs animate-fade-in">
          <div className="flex justify-between items-center border-b pb-2">
            <span className="font-bold text-neutral-800 text-sm flex items-center gap-1">
              <Sparkles size={15} className="text-rose-800" />
              {editingRecordId ? 'Update Gate Pass Entry record' : 'Register Secure Gate Crossing Event'}
            </span>
            <button 
              type="button" 
              onClick={() => setShowForm(false)} 
              className="text-neutral-400 hover:text-neutral-600 font-extrabold text-sm"
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleSaveRecord} className="space-y-4">
            
            {/* Choose Cadet */}
            <div>
              <label className="block text-neutral-700 font-bold mb-1">Cadet Identity *</label>
              <select 
                value={formKitNumber} 
                onChange={(e) => setFormKitNumber(e.target.value)} 
                className="w-full bg-neutral-50 border border-neutral-300 p-2.5 rounded text-xs focus:bg-white focus:border-rose-500 font-medium"
              >
                {cadets.map(c => (
                  <option key={c.kitNumber} value={c.kitNumber}>
                    {c.kitNumber} - {c.fullName} ({c.batch}) - Currently: {getCadetCurrentStatus(c.kitNumber)}
                  </option>
                ))}
              </select>
            </div>

            {/* Check-In vs Check-Out */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Movement Direction Type *</label>
                <select 
                  value={formType} 
                  onChange={(e) => setFormType(e.target.value as 'Check-In' | 'Check-Out')} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-rose-500 font-bold"
                >
                  <option value="Check-Out">Check-Out (Exit Campus)</option>
                  <option value="Check-In">Check-In (Re-enter Campus)</option>
                </select>
              </div>

              {/* Gate Pass Serial */}
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Gate Pass Authorization # *</label>
                <input 
                  type="text" 
                  value={formGatePassNo} 
                  onChange={(e) => setFormGatePassNo(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-rose-500 font-mono font-bold" 
                  placeholder="e.g. GP-9921"
                />
              </div>
            </div>

            {/* DateTime, Status */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Event Entry Date/Time *</label>
                <input 
                  type="datetime-local" 
                  value={formDateTime} 
                  onChange={(e) => setFormDateTime(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-rose-500 font-mono font-bold" 
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1">Pass Status *</label>
                <select 
                  value={formStatus} 
                  onChange={(e) => setFormStatus(e.target.value as 'Completed' | 'Active' | 'Delayed')} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-rose-500 font-bold"
                >
                  <option value="Active">Active (Away / Out)</option>
                  <option value="Completed">Completed (Returned / Logged)</option>
                  <option value="Delayed">Delayed (Overdue return)</option>
                </select>
              </div>
            </div>

            {/* Purpose & Authorised by */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Departure Purpose *</label>
                <select 
                  value={formPurpose} 
                  onChange={(e) => setFormPurpose(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-rose-500"
                >
                  {purposes.map(pur => <option key={pur} value={pur}>{pur}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1">Signing Authority Officer *</label>
                <select 
                  value={formAuthorizedBy} 
                  onChange={(e) => setFormAuthorizedBy(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-rose-500"
                >
                  {authorities.map(auth => <option key={auth} value={auth}>{auth}</option>)}
                </select>
              </div>
            </div>

            {/* Remarks */}
            <div>
              <label className="block text-neutral-700 font-bold mb-1">Gate Guard / Escort Security Remarks</label>
              <textarea 
                rows={2}
                placeholder="Describe parent signature collection, physical state checks, baggage inspect status..."
                value={formRemarks} 
                onChange={(e) => setFormRemarks(e.target.value)} 
                className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-rose-500"
              />
            </div>

            {/* Submit */}
            <button 
              id="submit-movement-btn"
              type="submit" 
              className="w-full bg-rose-900 text-white font-bold py-2.5 rounded-xl transition hover:bg-rose-950 flex items-center justify-center gap-1 shadow-xs"
            >
              <Check size={14} /> Authorize Log Entry
            </button>
          </form>
        </div>
      )}

      {/* FILTER SEARCH PANEL */}
      {!showForm && (
        <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-3xs flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Search terms */}
            <div className="relative w-full sm:w-64">
              <input 
                type="text" 
                placeholder="Search logs by Cadet or Gate Pass..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="w-full pl-8 pr-8 py-1.5 bg-neutral-50 hover:bg-neutral-100/55 border border-neutral-200 focus:bg-white focus:border-rose-500 rounded-lg text-xs outline-hidden transition"
              />
              <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                <Search size={14} />
              </div>
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')} 
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-neutral-400 hover:text-neutral-600 rounded-full"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Status dropdown */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-neutral-50 border border-neutral-200 rounded-lg text-xs p-1.5 focus:outline-hidden font-bold"
            >
              <option value="all">All Gate Pass Statuses</option>
              <option value="Active">Active Passes</option>
              <option value="Completed">Completed Logs</option>
              <option value="Delayed">Delayed Resumptions</option>
            </select>
          </div>

          <span className="text-[10px] font-mono font-bold text-rose-905 bg-rose-50 px-2.5 py-1 rounded border border-rose-100">
            Total ledger events matching filters: {logsToDisplay.length} entries
          </span>
        </div>
      )}

      {/* DIRECTORY VIEW TABLE */}
      {!showForm && (
        <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-4 space-y-4">
          
          <div className="border-b pb-2 flex justify-between items-center">
            <h3 className="text-xs font-bold text-neutral-800 flex items-center gap-1.5 select-none">
              <LogIn size={15} className="text-rose-800 animate-pulse" />
              Institutional Gate Movement Diary
            </h3>
            <span className="text-[10px] text-neutral-405 font-medium bg-rose-50 text-rose-900 border px-2 py-0.5 rounded">Security Logbook</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b text-neutral-650 font-sans font-bold text-[10px] uppercase tracking-wider">
                  <th className="p-3">Gate Pass / ID</th>
                  <th className="p-3">Cadet (Kit #)</th>
                  <th className="p-3">Direction</th>
                  <th className="p-3">Timing Entry</th>
                  <th className="p-3">Sanction Purpose</th>
                  <th className="p-3">Authorized Signatory</th>
                  <th className="p-3 text-center">Duty Status</th>
                  <th className="p-3 text-right">Settings</th>
                </tr>
              </thead>
              <tbody className="divide-y text-neutral-705 text-xs">
                {logsToDisplay.map(rec => {
                  const cadet = cadets.find(c => c.kitNumber === rec.kitNumber);
                  
                  // Status pill
                  let pillStyle = '';
                  switch (rec.status) {
                    case 'Completed':
                      pillStyle = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                      break;
                    case 'Active':
                      pillStyle = 'bg-blue-50 text-blue-800 border-blue-200';
                      break;
                    case 'Delayed':
                      pillStyle = 'bg-amber-50 text-amber-800 border-amber-250 border font-bold animate-pulse';
                      break;
                  }

                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/50 transition">
                      
                      {/* Pass details */}
                      <td className="p-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-neutral-850 font-mono tracking-tighter">{rec.gatePassNo}</span>
                          <span className="text-[9px] text-neutral-400 uppercase font-mono">{rec.id}</span>
                        </div>
                      </td>

                      {/* Cadet info */}
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-sm bg-neutral-100 text-slate-800 font-bold flex items-center justify-center text-[10px] shrink-0 border">
                            {rec.kitNumber}
                          </span>
                          <div>
                            <p className="font-extrabold text-neutral-850 leading-none">{cadet?.fullName || "Unlinked Cadet"}</p>
                            <p className="text-[9px] text-neutral-400 pt-0.5 font-sans font-medium">{cadet?.batch || "Unknown Cohort"}</p>
                          </div>
                        </div>
                      </td>

                      {/* Direction */}
                      <td className="p-3 font-semibold">
                        {rec.type === 'Check-Out' ? (
                          <span className="text-red-700 bg-red-50 px-2 py-0.5 rounded flex items-center gap-1 w-fit border border-red-100">
                            <LogOut size={11} /> Exit Gate
                          </span>
                        ) : (
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1 w-fit border border-emerald-100">
                            <LogIn size={11} /> Re-entry
                          </span>
                        )}
                      </td>

                      {/* Hours logs */}
                      <td className="p-3">
                        <div className="flex items-center gap-1 text-slate-600 text-[11px] font-mono leading-none">
                          <Clock size={11} className="text-neutral-400" />
                          <span>{rec.dateTime}</span>
                        </div>
                      </td>

                      {/* Reason */}
                      <td className="p-3">
                        <div className="font-bold text-neutral-800">{rec.purpose}</div>
                        {rec.remarks && <p className="text-[10px] text-neutral-450 italic font-mono pt-0.5">{rec.remarks}</p>}
                      </td>

                      {/* Authorizer */}
                      <td className="p-3 text-neutral-500 font-medium">
                        {rec.authorizedBy}
                      </td>

                      {/* Status */}
                      <td className="p-3 text-center">
                        <span className={`border text-[10px] font-mono font-bold py-0.5 px-2 rounded-full inline-block ${pillStyle}`}>
                          {rec.status}
                        </span>
                      </td>

                      {/* Tools actions */}
                      <td className="p-3 text-right space-x-1 whitespace-nowrap">
                        {rec.type === 'Check-Out' && rec.status === 'Active' && (
                          <button
                            onClick={() => startQuickCheckIn(rec)}
                            className="p-1 px-2 text-cyan-800 hover:text-cyan-900 border border-cyan-200 bg-cyan-50 rounded-lg text-[10px] font-bold inline-block transition hover:shadow-3xs"
                            title="Instant Re-entry Check-In Event Creation"
                          >
                            <LogIn size={10} className="inline mr-1" /> Re-enter
                          </button>
                        )}
                        <button
                          onClick={() => startEdit(rec)}
                          className="p-1 text-neutral-600 hover:text-indigo-900 border border-neutral-200 rounded-lg hover:bg-slate-100 inline-block transition"
                          title="Modify details"
                        >
                          <Edit size={11} />
                        </button>
                        <button
                          onClick={() => handleDeleteRecord(rec.id)}
                          className="p-1 text-rose-600 border border-neutral-200 rounded-lg hover:bg-rose-50 inline-block transition"
                          title="Erase entrance telemetry"
                        >
                          <Trash2 size={11} />
                        </button>
                      </td>

                    </tr>
                  );
                })}

                {logsToDisplay.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-16 text-neutral-400 italic">
                      No matching Check-In/Check-Out movement logs exist for active search keywords. Record the border crossing to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Guidelines on Check-In and Checkout procedures */}
          <div className="p-3 bg-rose-50/70 rounded-xl border border-rose-100 flex gap-2 items-start text-neutral-600 text-xs text-[11px] leading-relaxed select-none">
            <ShieldAlert size={16} className="text-rose-800 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-neutral-800 block">Military Leave Regulations (SO-401)</span>
              <span>
                Every outing, leave, or emergency medical evacuation has to be logged with an approved Gate Pass before the cadet exits physical campus bounds. Guard desks must immediately finalize the check-in once the cadet returns to ensure visual counts remain perfect.
              </span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
