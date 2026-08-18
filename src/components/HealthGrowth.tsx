import React, { useState, useRef, useEffect } from 'react';
import { 
  Heart, 
  TrendingUp, 
  Activity, 
  Plus, 
  Check, 
  Users, 
  Camera, 
  Upload, 
  Award,
  AlertTriangle,
  Sparkles,
  BarChart2,
  X,
  RotateCcw,
  Trash2
} from 'lucide-react';
import { Cadet, HealthRecord, CadetGrowth, UserRole, GrowthRecord } from '../types';

interface HealthGrowthProps {
  cadets: Cadet[];
  healths: HealthRecord[];
  setHealths: React.Dispatch<React.SetStateAction<HealthRecord[]>>;
  growths: CadetGrowth[];
  setGrowths: React.Dispatch<React.SetStateAction<CadetGrowth[]>>;
  activeRole: UserRole;
}

export default function HealthGrowth({
  cadets,
  healths,
  setHealths,
  growths,
  setGrowths,
  activeRole
}: HealthGrowthProps) {
  // Select active cadet to inspect
  const [activeKit, setActiveKit] = useState<string>(cadets[0]?.kitNumber || '');

  // Edit / Add Growth Record form state
  const [showAddGrowth, setShowAddGrowth] = useState(false);
  const [newGrowthYear, setNewGrowthYear] = useState(2026);
  const [newWeight, setNewWeight] = useState(50);
  const [newHeight, setNewHeight] = useState(155);
  const [newImgUrl, setNewImgUrl] = useState('');

  // Camera capture states and references for physical snap verification
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera track on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      streamRef.current = stream;
      setIsCameraActive(true);
      // Wait a tick for videoRef element to mount and be set
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err: any) {
      console.error("Camera access failed", err);
      setCameraError('Unable to access camera or webcam stream. Choose default or click to try again.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        try {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setNewImgUrl(dataUrl);
        } catch (err) {
          console.error("Image canvas capture failed", err);
          setCameraError("Failed to encode picture stream frame.");
        }
      }
      stopCamera();
    }
  };

  // Edit Health Record state
  const [allergiesText, setAllergiesText] = useState('');
  const [conditionsText, setConditionsText] = useState('');
  const [vaccinesText, setVaccinesText] = useState('');
  const [medHistory, setMedHistory] = useState('');
  const [currTreatment, setCurrTreatment] = useState('');
  const [isEditingMedical, setIsEditingMedical] = useState(false);

  // Selected Cadet references
  const currentCadet = cadets.find(c => c.kitNumber === activeKit);
  const currentHealth = healths.find(h => h.kitNumber === activeKit);
  const currentGrowth = growths.find(g => g.kitNumber === activeKit);

  // Trigger editing values fill
  const handleStartEditMedical = () => {
    if (currentHealth) {
      setAllergiesText(currentHealth.allergies.join(', '));
      setConditionsText(currentHealth.medicalConditions.join(', '));
      setVaccinesText(currentHealth.vaccinations.join(', '));
      setMedHistory(currentHealth.medicalHistory);
      setCurrTreatment(currentHealth.currentTreatment);
    } else {
      setAllergiesText('');
      setConditionsText('');
      setVaccinesText('');
      setMedHistory('');
      setCurrTreatment('');
    }
    setIsEditingMedical(true);
  };

  // Save clinical health records
  const handleSaveHealthProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = [...healths];
    const existingIdx = updated.findIndex(h => h.kitNumber === activeKit);

    const freshRecord: HealthRecord = {
      id: currentHealth?.id || `HLT-${Date.now()}`,
      kitNumber: activeKit,
      medicalHistory: medHistory || "Clear history",
      lastCheckupDate: new Date().toISOString().split('T')[0],
      vaccinations: vaccinesText.split(',').map(s => s.trim()).filter(Boolean),
      allergies: allergiesText.split(',').map(s => s.trim()).filter(Boolean),
      medicalConditions: conditionsText.split(',').map(s => s.trim()).filter(Boolean),
      currentTreatment: currTreatment || "None"
    };

    if (existingIdx !== -1) {
      updated[existingIdx] = freshRecord;
    } else {
      updated.push(freshRecord);
    }

    setHealths(updated);
    setIsEditingMedical(false);
    alert(`Health profile updated for Cadet Kit ${activeKit}!`);
  };

  // Add yearly growth records
  const handleAddNewGrowth = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = [...growths];
    const existingIdx = updated.findIndex(g => g.kitNumber === activeKit);

    const newRecord: GrowthRecord = {
      year: Number(newGrowthYear),
      weightKg: Number(newWeight),
      heightCm: Number(newHeight),
      photographUrl: newImgUrl || currentCadet?.photograph || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80"
    };

    if (existingIdx !== -1) {
      // Sort and preserve unique years
      const originalRecords = updated[existingIdx].records.filter(r => r.year !== Number(newGrowthYear));
      updated[existingIdx].records = [...originalRecords, newRecord].sort((a,b) => a.year - b.year);
    } else {
      updated.push({
        kitNumber: activeKit,
        records: [newRecord]
      });
    }

    setGrowths(updated);
    stopCamera();
    setShowAddGrowth(false);
    alert(`Yearly growth record added for Cadet Kit ${activeKit} for physical audit of year ${newGrowthYear}!`);
  };

  // Quick delete vaccination helper
  const handleQuickDeleteVaccine = (v: string) => {
    if (!currentHealth) return;
    const confirmDelete = window.confirm(`Are you sure you want to delete the vaccination log "${v}" for Cadet Kit ${activeKit}?`);
    if (!confirmDelete) return;

    const updated = healths.map(h => {
      if (h.kitNumber === activeKit) {
        return {
          ...h,
          vaccinations: h.vaccinations.filter(item => item !== v)
        };
      }
      return h;
    });
    setHealths(updated);
    alert(`Vaccination record "${v}" deleted!`);
  };

  // Quick delete allergy warning helper
  const handleQuickDeleteAllergy = (allg: string) => {
    if (!currentHealth) return;
    const confirmDelete = window.confirm(`Are you sure you want to delete the allergy warning "${allg}" for Cadet Kit ${activeKit}?`);
    if (!confirmDelete) return;

    const updated = healths.map(h => {
      if (h.kitNumber === activeKit) {
        return {
          ...h,
          allergies: h.allergies.filter(item => item !== allg)
        };
      }
      return h;
    });
    setHealths(updated);
    alert(`Allergy warning "${allg}" deleted!`);
  };

  // Quick delete diagnosed medical condition helper
  const handleQuickDeleteCondition = (cond: string) => {
    if (!currentHealth) return;
    const confirmDelete = window.confirm(`Are you sure you want to delete active condition "${cond}" for Cadet Kit ${activeKit}?`);
    if (!confirmDelete) return;

    const updated = healths.map(h => {
      if (h.kitNumber === activeKit) {
        return {
          ...h,
          medicalConditions: h.medicalConditions.filter(item => item !== cond)
        };
      }
      return h;
    });
    setHealths(updated);
    alert(`Medical condition "${cond}" deleted!`);
  };

  // Calculate body indicators (BMI) for last record if exists
  const lastGrowthRecord = currentGrowth?.records[currentGrowth.records.length - 1];
  let calculatedBMI = 0;
  let bmiCategory = "Unknown";
  if (lastGrowthRecord) {
    const heightM = lastGrowthRecord.heightCm / 100;
    calculatedBMI = Math.round((lastGrowthRecord.weightKg / (heightM * heightM)) * 10) / 10;
    if (calculatedBMI < 18.5) bmiCategory = "Underweight";
    else if (calculatedBMI < 24.9) bmiCategory = "Optimal / Normal";
    else if (calculatedBMI < 29.9) bmiCategory = "Overweight";
    else bmiCategory = "Obese";
  }

  // Reporting Sick Cadet state and handlers
  const [activeSubTab, setActiveSubTab] = useState<'dossier' | 'reportingSick'>('dossier');

  interface ReportedSickCadet {
    id: string;
    kitNumber: string;
    cadetName: string;
    house: string;
    entry: string;
    problem: string;
    treatment: string;
    hospitalVisit: 'Yes' | 'No';
    advice: string;
    reportDate: string;
  }

  const [sickReports, setSickReports] = useState<ReportedSickCadet[]>(() => {
    const saved = localStorage.getItem('gccq_reporting_sick_cadets');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: '1',
        kitNumber: '101',
        cadetName: cadets[0]?.fullName || 'Ayesha Khan',
        house: cadets[0]?.house || 'Sher Dil',
        entry: cadets[0]?.entryYear || '2024',
        problem: 'Severe migraine and fever.',
        treatment: 'Paracetamol 500mg, bed rest, warm fluids.',
        hospitalVisit: 'No',
        advice: 'Excused from active physical training for 48 hours.',
        reportDate: '2026-06-27'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('gccq_reporting_sick_cadets', JSON.stringify(sickReports));
  }, [sickReports]);

  const [sickSelectedKit, setSickSelectedKit] = useState<string>(cadets[0]?.kitNumber || '');
  const [sickCadetName, setSickCadetName] = useState<string>('');
  const [sickHouse, setSickHouse] = useState<string>('');
  const [sickEntry, setSickEntry] = useState<string>('');
  const [sickProblem, setSickProblem] = useState<string>('');
  const [sickTreatment, setSickTreatment] = useState<string>('');
  const [sickHospitalVisit, setSickHospitalVisit] = useState<'Yes' | 'No'>('No');
  const [sickAdvice, setSickAdvice] = useState<string>('');

  useEffect(() => {
    const selected = cadets.find(c => c.kitNumber === sickSelectedKit);
    if (selected) {
      setSickCadetName(selected.fullName);
      setSickHouse(selected.house || '');
      setSickEntry(selected.entryYear || '');
    } else {
      setSickCadetName('');
      setSickHouse('');
      setSickEntry('');
    }
  }, [sickSelectedKit, cadets]);

  const handleAddSickReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sickCadetName.trim()) {
      alert("Please select a valid cadet.");
      return;
    }
    const newReport: ReportedSickCadet = {
      id: `SICK-${Date.now()}`,
      kitNumber: sickSelectedKit || 'N/A',
      cadetName: sickCadetName,
      house: sickHouse,
      entry: sickEntry,
      problem: sickProblem || 'General weakness / Unspecified',
      treatment: sickTreatment || 'Under review',
      hospitalVisit: sickHospitalVisit,
      advice: sickAdvice || 'Take rest as prescribed',
      reportDate: new Date().toISOString().split('T')[0]
    };
    setSickReports([newReport, ...sickReports]);
    setSickProblem('');
    setSickTreatment('');
    setSickAdvice('');
    alert(`Sick report recorded for ${sickCadetName}!`);
  };

  const handleDeleteSickReport = (id: string) => {
    if (window.confirm("Are you sure you want to delete this sick cadet report?")) {
      setSickReports(sickReports.filter(r => r.id !== id));
    }
  };

  return (
    <div className="space-y-6" id="health-growth-wing">
      {/* Search selection banner */}
      <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50 text-indigo-805 text-indigo-800 rounded-lg shrink-0">
            <Heart size={20} />
          </div>
          <div>
            <h2 className="text-lg font-sans font-bold text-neutral-800">Cadet Health & Growth</h2>
            <p className="text-xs text-neutral-500">Log yearly coordinates, vaccine checklists and medical logs</p>
          </div>
        </div>

        {activeSubTab === 'dossier' && (
          <div className="w-full sm:w-64">
            <select 
              value={activeKit}
              onChange={(e) => {
                setActiveKit(e.target.value);
                setIsEditingMedical(false);
              }}
              className="w-full bg-neutral-50 border p-2.5 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-indigo-700 focus:outline-none"
            >
              {cadets.map(c => (
                <option key={c.kitNumber} value={c.kitNumber}>Kit {c.kitNumber} &mdash; {c.fullName}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Sub tabs navigation */}
      <div className="flex border-b border-neutral-200">
        <button
          onClick={() => setActiveSubTab('dossier')}
          className={`px-5 py-2.5 text-xs font-bold border-b-2 transition ${
            activeSubTab === 'dossier'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-neutral-500 hover:text-neutral-700'
          }`}
        >
          Health & Growth Dossier
        </button>
        <button
          id="tab-reporting-sick-cadet"
          onClick={() => setActiveSubTab('reportingSick')}
          className={`px-5 py-2.5 text-xs font-bold border-b-2 transition ${
            activeSubTab === 'reportingSick'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-neutral-500 hover:text-neutral-700'
          }`}
        >
          Reporting Sick Cadet
        </button>
      </div>

      {activeSubTab === 'reportingSick' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* LEFT COLUMN: Report form */}
          <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-neutral-800 text-sm">Report Sick Cadet</h3>
              <p className="text-xs text-neutral-400">Fill medical complaint and treatment details</p>
            </div>

            <form onSubmit={handleAddSickReport} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Select Cadet (Kit No)</label>
                <select
                  value={sickSelectedKit}
                  onChange={(e) => setSickSelectedKit(e.target.value)}
                  className="w-full bg-neutral-50 border p-2.5 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-indigo-700 focus:outline-none"
                >
                  {cadets.map(c => (
                    <option key={c.kitNumber} value={c.kitNumber}>Kit {c.kitNumber} - {c.fullName}</option>
                  ))}
                </select>
              </div>

              {sickCadetName && (
                <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-150 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-neutral-400 font-bold">Selected Cadet:</span>
                    <span className="font-bold text-neutral-800">{sickCadetName}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-neutral-400">House: {sickHouse}</span>
                    <span className="text-neutral-400">Cohort: {sickEntry}</span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-neutral-650 font-bold mb-1">Medical Problem / Complaint</label>
                <textarea
                  value={sickProblem}
                  onChange={(e) => setSickProblem(e.target.value)}
                  required
                  className="w-full bg-white border p-2 rounded focus:outline-none focus:ring-1 focus:ring-indigo-700 h-16 resize-none"
                  placeholder="Enter medical problem, symptoms or complaints"
                />
              </div>

              <div>
                <label className="block text-neutral-650 font-bold mb-1">Treatment</label>
                <textarea
                  value={sickTreatment}
                  onChange={(e) => setSickTreatment(e.target.value)}
                  className="w-full bg-white border p-2 rounded focus:outline-none focus:ring-1 focus:ring-indigo-700 h-16 resize-none"
                  placeholder="Enter medical treatment/prescriptions"
                />
              </div>

              <div>
                <label className="block text-neutral-650 font-bold mb-1">Hospital Visit Required?</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSickHospitalVisit('Yes')}
                    className={`flex-1 py-1.5 rounded font-bold border transition ${
                      sickHospitalVisit === 'Yes'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-white text-neutral-600 border-neutral-200'
                    }`}
                  >
                    Yes (Hosp / CMH)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSickHospitalVisit('No')}
                    className={`flex-1 py-1.5 rounded font-bold border transition ${
                      sickHospitalVisit === 'No'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-white text-neutral-600 border-neutral-200'
                    }`}
                  >
                    No (Sick Bay Rest)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-neutral-650 font-bold mb-1">Advice / Medical Excuse</label>
                <textarea
                  value={sickAdvice}
                  onChange={(e) => setSickAdvice(e.target.value)}
                  className="w-full bg-white border p-2 rounded focus:outline-none focus:ring-1 focus:ring-indigo-700 h-16 resize-none"
                  placeholder="e.g. Excused from active drills/parade"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-900 text-white hover:bg-indigo-950 font-bold py-2.5 rounded-xl text-xs transition shadow-sm"
              >
                Submit Sick Cadet Report
              </button>
            </form>
          </div>

          {/* RIGHT 2 COLUMNS: Sick Cadets List */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
              <div>
                <h3 className="font-bold text-neutral-800 text-sm">Active Sick Reports Logs</h3>
                <p className="text-xs text-neutral-400">Current surveillance of medical leaves</p>
              </div>
              <span className="text-[10px] bg-rose-50 text-rose-700 font-mono font-bold px-2 py-0.5 rounded border border-rose-100">
                {sickReports.length} Reports active
              </span>
            </div>

            {sickReports.length === 0 ? (
              <div className="py-16 text-center text-xs italic text-neutral-400">
                Excellent! All cadets are currently active and fit for duty.
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {sickReports.map(report => (
                  <div key={report.id} className="p-4 rounded-xl border border-neutral-100 hover:border-indigo-150 transition bg-neutral-50/50 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-neutral-900 text-xs flex items-center gap-2">
                          <span>{report.cadetName}</span>
                          <span className="text-[9px] bg-indigo-550 bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded font-mono">Kit {report.kitNumber}</span>
                        </h4>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          House: <span className="font-semibold text-neutral-600">{report.house || 'N/A'}</span> &bull; Entry Year: <span className="font-semibold text-neutral-600">{report.entry || 'N/A'}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                          report.hospitalVisit === 'Yes'
                            ? 'bg-rose-50 text-rose-700 border-rose-100'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        }`}>
                          {report.hospitalVisit === 'Yes' ? 'Hospital Visit' : 'Sick Bay Rest'}
                        </span>
                        <button
                          onClick={() => handleDeleteSickReport(report.id)}
                          className="text-neutral-400 hover:text-rose-600 transition p-1 rounded"
                          title="Delete report"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] bg-white p-2.5 rounded-lg border border-neutral-100">
                      <div>
                        <span className="font-bold text-rose-500 block text-[9px] uppercase tracking-wider">Problem / Complaint</span>
                        <p className="text-neutral-800 mt-0.5 font-semibold">{report.problem || 'N/A'}</p>
                      </div>
                      <div>
                        <span className="font-bold text-neutral-400 block text-[9px] uppercase tracking-wider">Treatment Provided</span>
                        <p className="text-neutral-700 mt-0.5 font-medium">{report.treatment}</p>
                      </div>
                      <div>
                        <span className="font-bold text-neutral-400 block text-[9px] uppercase tracking-wider">Medical Advice / Leave</span>
                        <p className="text-neutral-700 mt-0.5 font-medium">{report.advice}</p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-neutral-400 font-mono">
                      <span>Report date: {report.reportDate}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : currentCadet ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* LEFT 2 COLUMNS: Physical Growth stats, charts + Camera capture */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Height & Weight chart visualization card */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="font-bold text-neutral-800 text-sm">Yearly Physical Growth Records</h3>
                  <p className="text-xs text-neutral-400 font-mono">Statistical progression profile</p>
                </div>
                {activeRole !== 'Teacher' && (
                  <button 
                    id="btn-show-add-growth"
                    onClick={() => {
                      setNewGrowthYear(2026);
                      setNewWeight(lastGrowthRecord?.weightKg || 50);
                      setNewHeight(lastGrowthRecord?.heightCm || 155);
                      setNewImgUrl(currentCadet.photograph);
                      setShowAddGrowth(true);
                    }}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                  >
                    <Plus size={14} /> Add Physical Coordinates
                  </button>
                )}
              </div>

              {showAddGrowth && (
                <form onSubmit={handleAddNewGrowth} className="p-4 bg-neutral-50/80 rounded-xl border border-neutral-150 space-y-4 animate-fade-in text-xs">
                  <div className="flex justify-between items-center border-b pb-1.5">
                    <span className="font-bold text-neutral-700">Add Growth Matrix Coordinates</span>
                    <button type="button" onClick={() => { stopCamera(); setShowAddGrowth(false); }} className="text-neutral-400 hover:text-neutral-600">Close</button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-neutral-650 font-medium mb-1">Target Assessment Year</label>
                      <input 
                        type="number" 
                        required 
                        value={newGrowthYear} 
                        onChange={(e) => setNewGrowthYear(Number(e.target.value))} 
                        className="w-full bg-white border p-2 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-650 font-medium mb-1">Height (cm)</label>
                      <input 
                        type="number" 
                        required 
                        value={newHeight} 
                        onChange={(e) => setNewHeight(Number(e.target.value))} 
                        className="w-full bg-white border p-2 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-650 font-medium mb-1">Weight (kg)</label>
                      <input 
                        type="number" 
                        required 
                        value={newWeight} 
                        onChange={(e) => setNewWeight(Number(e.target.value))} 
                        className="w-full bg-white border p-2 rounded"
                      />
                    </div>
                  </div>

                  {/* Physical Coordinates Verification Snapshot Camera Block */}
                  <div className="border-t border-neutral-200/60 pt-3 mt-3">
                    <span className="block font-bold text-neutral-700 mb-2 flex items-center gap-1.5">
                      <Camera size={14} className="text-indigo-600" /> Physical Snapshot Verification Photo
                    </span>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Active Camera Stream / Start Camera trigger panel */}
                      <div className="flex flex-col gap-2 bg-neutral-100 p-3 rounded-xl border border-neutral-200" id="coords-camera-viewport-card">
                        {isCameraActive ? (
                          <div className="relative rounded-lg overflow-hidden bg-black aspect-video flex flex-col items-center justify-center">
                            <video 
                              ref={videoRef} 
                              autoPlay 
                              playsInline 
                              className="w-full h-full object-cover scale-x-[-1]"
                              style={{ display: isCameraActive ? 'block' : 'none' }}
                            />
                            {/* Guideline Alignment Target Crosshair to make it look highly professional */}
                            <div className="absolute inset-4 border-2 border-dashed border-white/30 pointer-events-none rounded flex items-center justify-center">
                              <span className="text-[9px] text-white/50 uppercase tracking-widest font-mono select-none">Align Cadet Posture</span>
                            </div>
                            
                            <div className="absolute bottom-2.5 left-0 right-0 flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={capturePhoto}
                                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-lg shadow-md flex items-center gap-1.5 transition uppercase tracking-wider"
                                id="btn-coords-capture"
                              >
                                <Camera size={12} /> Capture Snap
                              </button>
                              <button
                                type="button"
                                onClick={stopCamera}
                                className="px-2.5 py-1.5 bg-neutral-900 hover:bg-neutral-850 text-white font-semibold text-[10px] rounded-lg transition"
                                id="btn-coords-stop-camera"
                              >
                                Stop Stream
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-8 px-4 text-center border-2 border-dashed border-neutral-350 rounded-lg bg-neutral-50/50">
                            <div className="p-3 bg-neutral-100 rounded-full text-neutral-400 mb-2.5">
                              <Camera size={20} />
                            </div>
                            <button
                              type="button"
                              onClick={startCamera}
                              className="px-4 py-1.5 bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-700 font-bold text-[11px] rounded-lg shadow-xs flex items-center gap-1.5 transition"
                              id="btn-coords-start-camera"
                            >
                              <Camera size={13} className="text-indigo-600" /> Open Device Camera
                            </button>
                            <p className="text-[10px] text-neutral-400 mt-2 max-w-[210px] mx-auto">
                              Acquire instant height & weight posture verification snapshot through live webcam feed
                            </p>
                          </div>
                        )}
                        
                        {cameraError && (
                          <div className="bg-red-50 text-red-650 border border-red-150 p-2 rounded-lg text-[10px] text-red-600 flex items-start gap-1">
                            <span className="font-bold select-none shrink-0 mt-0.5">⚠️</span>
                            <span>{cameraError}</span>
                          </div>
                        )}
                      </div>

                      {/* Photo preview check & backup address input */}
                      <div className="flex flex-col gap-3 justify-between">
                        <div className="space-y-1">
                          <label className="block text-neutral-650 font-medium">Verify or Input Photo URL Support</label>
                          <div className="relative">
                            <input 
                              type="text" 
                              placeholder="Snapshot photo link address..." 
                              value={newImgUrl} 
                              onChange={(e) => setNewImgUrl(e.target.value)} 
                              className="w-full bg-white border p-2.5 pr-14 rounded-lg text-xs outline-hidden focus:border-indigo-500 transition"
                              id="coords-custom-url-input"
                            />
                            {newImgUrl && (
                              <button
                                type="button"
                                onClick={() => setNewImgUrl('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-neutral-405 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 px-1.5 py-0.5 rounded transition"
                                title="Clear verification photograph url"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Interactive high contrast Frame preview */}
                        <div className="border border-neutral-200 bg-white p-2.5 rounded-xl flex items-center gap-3">
                          <div className="w-14 h-14 rounded-lg bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center shrink-0">
                            {newImgUrl ? (
                              <img 
                                src={newImgUrl} 
                                alt="Active verification snapshot preview" 
                                className="w-full h-full object-cover" 
                                referrerPolicy="no-referrer" 
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center text-center opacity-60">
                                <span className="text-[8px] uppercase tracking-wide text-neutral-400 font-mono">No Image</span>
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-grow">
                            <span className="text-[11px] font-bold text-neutral-850 flex items-center gap-1">
                              <span>Image Preview Guard</span>
                              {newImgUrl && <Check size={11} className="text-emerald-600" />}
                            </span>
                            <p className="text-[10px] text-neutral-405 text-neutral-400 mt-0.5 truncate">
                              {newImgUrl.startsWith('data:') 
                                ? '✓ Recorded Web-Camera Stream Snapshot' 
                                : (newImgUrl ? '✓ Registered HTTP Address' : 'Preserving current default cadet portfolio photograph')}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button 
                    id="btn-submit-growth"
                    type="submit" 
                    className="w-full bg-indigo-900 text-white font-bold py-2.5 rounded-xl transition hover:bg-indigo-950 flex items-center justify-center gap-2"
                  >
                    <span>Post Yearly Physical Log</span>
                  </button>
                </form>
              )}

              {/* Advanced Custom SVG line graphs for height & weight to prevent Recharts compilation problems */}
              {currentGrowth && currentGrowth.records.length > 0 ? (
                <div className="space-y-6">
                  {/* SVG Line Graph */}
                  <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-150">
                    <span className="text-xs font-bold text-neutral-600 uppercase font-mono tracking-wider block mb-4 flex items-center gap-1">
                      <BarChart2 size={14} className="text-indigo-700" /> Height & Weight Trends (Pure SVG)
                    </span>
                    
                    <div className="relative h-44 w-full">
                      <svg className="w-full h-full" viewBox="0 0 500 150" preserveAspectRatio="none">
                        {/* Horizontal Guidelines */}
                        <line x1="30" y1="15" x2="480" y2="15" stroke="#e5e5e5" strokeWidth="1" strokeDasharray="5,5" />
                        <line x1="30" y1="65" x2="480" y2="65" stroke="#e5e5e5" strokeWidth="1" strokeDasharray="5,5" />
                        <line x1="30" y1="115" x2="480" y2="115" stroke="#e5e5e5" strokeWidth="1" strokeDasharray="5,5" />
                        
                        {/* Generate points for Height */}
                        {(() => {
                          const records = currentGrowth.records;
                          if (records.length < 2) return null;
                          const points = records.map((r, idx) => {
                            const x = 30 + (idx * (450 / (records.length - 1)));
                            // Map height (130-180cm) to y-axis (130 -> 140, 180 -> 10)
                            const y = 140 - (((r.heightCm - 130) / 50) * 130);
                            return `${x},${y}`;
                          }).join(' ');
                          
                          return (
                            <>
                              <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" points={points} />
                              {records.map((r, idx) => {
                                const x = 30 + (idx * (450 / (records.length - 1)));
                                const y = 140 - (((r.heightCm - 130) / 50) * 130);
                                return (
                                  <g key={idx}>
                                    <circle cx={x} cy={y} r="5.5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                                    <text x={x} y={y - 12} fontSize="9" fontWeight="bold" fill="#1e40af" textAnchor="middle">{r.heightCm}cm</text>
                                    <text x={x} y="145" fontSize="8" fontWeight="semibold" fill="#64748b" textAnchor="middle">{r.year} Yr</text>
                                  </g>
                                );
                              })}
                            </>
                          );
                        })()}
                        
                        {/* Generate secondary graph line for Weight if records length is valid */}
                        {(() => {
                          const records = currentGrowth.records;
                          if (records.length < 2) return null;
                          const pointsW = records.map((r, idx) => {
                            const x = 30 + (idx * (450 / (records.length - 1)));
                            // Map weight (35-70kg) to y-axis (35 -> 140, 70 -> 20)
                            const y = 140 - (((r.weightKg - 30) / 40) * 120);
                            return `${x},${y}`;
                          }).join(' ');

                          return (
                            <>
                              <polyline fill="none" stroke="#e11d48" strokeWidth="2.5" strokeDasharray="2,2" points={pointsW} />
                              {records.map((r, idx) => {
                                const x = 30 + (idx * (450 / (records.length - 1)));
                                const y = 140 - (((r.weightKg - 30) / 40) * 120);
                                return (
                                  <g key={idx}>
                                    <circle cx={x} cy={y} r="4.5" fill="#e11d48" stroke="#ffffff" strokeWidth="1.5" />
                                    <text x={x} y={y + 16} fontSize="9" fontWeight="bold" fill="#9f1239" textAnchor="middle">{r.weightKg}kg</text>
                                  </g>
                                );
                              })}
                            </>
                          );
                        })()}
                      </svg>
                    </div>

                    <div className="flex justify-center gap-6 mt-3 text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-blue-700">
                        <span className="w-3 h-3 bg-blue-600 rounded-full inline-block"></span> Height Coordinates (cm)
                      </span>
                      <span className="flex items-center gap-1.5 font-semibold text-rose-700">
                        <span className="w-3 h-1.5 border-t-2 border-dashed border-rose-600 inline-block"></span> Weight Coordinates (kg)
                      </span>
                    </div>
                  </div>

                  {/* Summary grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-sans">
                    <div className="p-3 bg-neutral-50 rounded-xl border">
                      <span className="text-neutral-400 block font-medium">Height Metric Now</span>
                      <p className="text-lg font-bold text-neutral-800">{lastGrowthRecord?.heightCm || 'N/A'} cm</p>
                    </div>
                    <div className="p-3 bg-neutral-50 rounded-xl border">
                      <span className="text-neutral-400 block font-medium">Weight Metric Now</span>
                      <p className="text-lg font-bold text-neutral-800">{lastGrowthRecord?.weightKg || 'N/A'} kg</p>
                    </div>
                    <div className="p-3 bg-neutral-50 rounded-xl border">
                      <span className="text-neutral-400 block font-medium">Derived BMI Indicator</span>
                      <p className="text-lg font-bold text-indigo-900">{calculatedBMI || 'N/A'}</p>
                    </div>
                    <div className="p-3 bg-neutral-50 rounded-xl border">
                      <span className="text-neutral-400 block font-medium">Diagnostics Weight-Class</span>
                      <span className={`inline-block mt-1 px-2.2 py-0.5 rounded font-bold text-[10px] ${bmiCategory === 'Optimal / Normal' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                        {bmiCategory}
                      </span>
                    </div>
                  </div>

                  {/* Historic Table of Yearly Growth Audits */}
                  <div className="pt-4 border-t border-neutral-100 space-y-2">
                    <span className="text-[11px] font-bold text-neutral-600 uppercase font-mono tracking-wider block">
                      Historic Physical Audits ({currentGrowth?.records.length || 0})
                    </span>
                    <div className="overflow-x-auto rounded-xl border border-neutral-150">
                      <table className="w-full text-left font-sans text-xs">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-rose-100 text-neutral-600 font-mono text-[10px]">
                            <th className="p-2.5">Year Audit</th>
                            <th className="p-2.5">Height (cm)</th>
                            <th className="p-2.5">Weight (kg)</th>
                            {(activeRole === 'House Master' || activeRole === 'Admin') && (
                              <th className="p-2.5 text-right w-16">Actions</th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y text-neutral-700">
                          {currentGrowth.records.map((r, rIdx) => (
                            <tr key={rIdx} className="hover:bg-neutral-50/45 transition">
                              <td className="p-2.5 font-bold font-mono text-indigo-950">{r.year}</td>
                              <td className="p-2.5 font-semibold text-neutral-900">{r.heightCm} cm</td>
                              <td className="p-2.5 font-semibold text-neutral-900">{r.weightKg} kg</td>
                              {(activeRole === 'House Master' || activeRole === 'Admin') && (
                                <td className="p-2.5 text-right">
                                  <button
                                    onClick={() => {
                                      const confirmDelete = window.confirm(`Are you sure you want to delete the physical audit coordinates of year ${r.year} for Cadet Kit ${activeKit}?`);
                                      if (confirmDelete) {
                                        const updatedGrowths = growths.map(g => {
                                          if (g.kitNumber === activeKit) {
                                            return {
                                              ...g,
                                              records: g.records.filter(rec => rec.year !== r.year)
                                            };
                                          }
                                          return g;
                                        });
                                        setGrowths(updatedGrowths);
                                        alert(`Physical coordinate logs for year ${r.year} deleted!`);
                                      }
                                    }}
                                    className="p-1 text-rose-600 hover:bg-rose-50 rounded transition"
                                    title="Delete coordinate audit log"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-xs italic text-neutral-450 bg-neutral-50 rounded-xl border">
                  No previous baseline physical growth coordinate logged for this Cadet.
                </div>
              )}
            </div>

            {/* Medical history overview card */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
              <span className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-widest block">Detailed Cadet Medical Record History</span>
              <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-150 space-y-2 text-xs">
                <span className="font-bold text-neutral-800 block">Allergies & Medical Condition Overview:</span>
                <p className="text-neutral-600 leading-relaxed">
                  {currentHealth?.medicalHistory || "Baseline fitness recorded. No chronic diseases diagnosed during the term enrollment checkup."}
                </p>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Clinical details, Checkups & Allergies */}
          <div className="lg:col-span-1 space-y-6">
            
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-xs space-y-5">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-neutral-800 text-sm">Clinical Checkup Card</h3>
                {activeRole !== 'Teacher' && !isEditingMedical && (
                  <button 
                    id="btn-edit-medical"
                    onClick={handleStartEditMedical}
                    className="text-xs font-bold text-indigo-700 hover:underline"
                  >
                    Modify File
                  </button>
                )}
              </div>

              {isEditingMedical ? (
                <form onSubmit={handleSaveHealthProfile} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Medical History Summary</label>
                    <textarea 
                      value={medHistory} 
                      onChange={(e) => setMedHistory(e.target.value)}
                      rows={2}
                      className="w-full border rounded p-2"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Allergies / Critical Exclusions (Comma-separated)</label>
                    <input 
                      type="text" 
                      value={allergiesText} 
                      onChange={(e) => setAllergiesText(e.target.value)}
                      placeholder="e.g. Penicillin, Pollen, Peanuts"
                      className="w-full border rounded p-2"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Diagnosed Medical Conditions</label>
                    <input 
                      type="text" 
                      value={conditionsText} 
                      onChange={(e) => setConditionsText(e.target.value)}
                      placeholder="e.g. Mild Asthma, Shin Splints"
                      className="w-full border rounded p-2"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Vaccination Registry List</label>
                    <input 
                      type="text" 
                      value={vaccinesText} 
                      onChange={(e) => setVaccinesText(e.target.value)}
                      placeholder="e.g. Hepatitis B Standard, Tetanus"
                      className="w-full border rounded p-2"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Active Treatments & Prescriptions</label>
                    <input 
                      type="text" 
                      value={currTreatment} 
                      onChange={(e) => setCurrTreatment(e.target.value)}
                      placeholder="e.g. Ventolin inhaler on demand"
                      className="w-full border rounded p-2"
                    />
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button 
                      type="button" 
                      onClick={() => setIsEditingMedical(false)}
                      className="px-3 py-1.5 bg-neutral-200 text-neutral-850 rounded"
                    >
                      Cancel
                    </button>
                    <button 
                      id="btn-save-health-profile"
                      type="submit" 
                      className="px-3 py-1.5 bg-indigo-900 text-white rounded font-bold hover:bg-indigo-950 transition"
                    >
                      Save Medical File
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-5 text-xs text-neutral-700">
                  {/* Last Checkup Date */}
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-neutral-450 font-medium">Last Inspection:</span>
                    <span className="font-mono bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded font-bold">
                      {currentHealth?.lastCheckupDate || "Not checked this term"}
                    </span>
                  </div>

                  {/* Vaccine checklist block */}
                  <div className="space-y-2">
                    <span className="font-bold text-neutral-800 block text-xs">Vaccination Records:</span>
                    <div className="space-y-1.5">
                      {currentHealth && currentHealth.vaccinations.length > 0 ? (
                        currentHealth.vaccinations.map(v => (
                          <div key={v} className="flex items-center justify-between text-xs font-semibold text-neutral-800 bg-neutral-50 p-1.5 rounded-lg border border-neutral-100">
                            <span className="flex items-center gap-1.5">
                              <span className="p-0.5 bg-indigo-50 text-indigo-700 rounded-full"><Check size={12} /></span>
                              <span>{v}</span>
                            </span>
                            {(activeRole === 'House Master' || activeRole === 'Admin') && (
                              <button 
                                onClick={() => handleQuickDeleteVaccine(v)}
                                className="text-neutral-400 hover:text-rose-600 transition p-0.5 rounded cursor-pointer"
                                title="Delete immunization record"
                              >
                                <X size={12} />
                              </button>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-neutral-400 italic">No immunization checklists recorded.</p>
                      )}
                    </div>
                  </div>

                  {/* Allergy Warnings list */}
                  <div className="space-y-2">
                    <span className="font-bold text-neutral-800 block text-xs text-rose-800">Allergies & Critical Warnings:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {currentHealth && currentHealth.allergies.length > 0 ? (
                        currentHealth.allergies.map(allg => (
                          <span key={allg} className="bg-rose-50 text-rose-750 text-rose-700 font-bold border border-rose-100 px-2 py-0.5 rounded text-[10px] flex items-center gap-1 shadow-2xs">
                            <span>{allg}</span>
                            {(activeRole === 'House Master' || activeRole === 'Admin') && (
                              <button 
                                onClick={() => handleQuickDeleteAllergy(allg)}
                                className="hover:text-rose-900 font-black cursor-pointer text-xs ml-0.5"
                                title="Delete allergen exclusion warn"
                              >
                                &times;
                              </button>
                            )}
                          </span>
                        ))
                      ) : (
                        <span className="bg-indigo-50 text-indigo-900 font-semibold px-2 py-0.5 rounded text-[10px] border border-indigo-150">
                          Nil Allergies reported
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Medical diagnosed Conditions */}
                  <div className="space-y-2">
                    <span className="font-bold text-neutral-800 block text-xs">Active Medical Conditions:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {currentHealth && currentHealth.medicalConditions.length > 0 ? (
                        currentHealth.medicalConditions.map(cond => (
                          <span key={cond} className="bg-amber-50 text-amber-700 border border-amber-100 font-bold px-2 py-0.5 rounded text-[10px] flex items-center gap-1 shadow-2xs">
                            <span>{cond}</span>
                            {(activeRole === 'House Master' || activeRole === 'Admin') && (
                              <button 
                                onClick={() => handleQuickDeleteCondition(cond)}
                                className="hover:text-rose-900 font-black cursor-pointer text-xs ml-0.5"
                                title="Delete condition"
                              >
                                &times;
                              </button>
                            )}
                          </span>
                        ))
                      ) : (
                        <p className="text-neutral-400 italic">No health conditions reported, fit for active drill duty.</p>
                      )}
                    </div>
                  </div>

                  {/* Active Treatments */}
                  <div className="space-y-2">
                    <span className="font-bold text-neutral-800 block text-xs">Active Daily Treatment:</span>
                    <p className="text-neutral-600 italic leading-relaxed">
                      {currentHealth?.currentTreatment || "Regular multivitamins and peak physical endurance."}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Medical Room Duty Notice banner */}
            <div className="p-4 rounded-xl bg-orange-50 border border-orange-100 text-xs text-orange-800 flex gap-2">
              <AlertTriangle size={20} className="shrink-0 text-orange-600 mt-0.5" />
              <div>
                <span className="font-bold block">Duty Officer Directive:</span>
                Assemble all cadet immunization cards prior to the winter cross-province excursion. Warn kitchen regarding peanut exclusion targets.
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="py-20 text-center text-xs italic text-neutral-400">
          Enroll cadets first to generate physical growth tracking files.
        </div>
      )}
    </div>
  );
}
