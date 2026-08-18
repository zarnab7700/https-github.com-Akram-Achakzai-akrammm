import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  BookOpen, 
  Mail, 
  Phone, 
  Plus, 
  Sparkles, 
  X,
  PlusCircle,
  GraduationCap,
  Search,
  Edit2,
  Trash2,
  Camera,
  Upload,
  User,
  MapPin,
  Briefcase,
  Award,
  BookMarked,
  FileText,
  Activity,
  Milestone,
  Check,
  RefreshCw
} from 'lucide-react';
import { TeacherProfile, ClassLevel, SectionName, UserRole, FacultyLeaveRecord } from '../types';

interface StaffManagementProps {
  teachers: TeacherProfile[];
  setTeachers: React.Dispatch<React.SetStateAction<TeacherProfile[]>>;
  activeRole: UserRole;
  facultyLeaves?: FacultyLeaveRecord[];
  setFacultyLeaves?: React.Dispatch<React.SetStateAction<FacultyLeaveRecord[]>>;
  searchTermOverride?: string;
  onClearSearchOverride?: () => void;
}

export default function StaffManagement({
  teachers,
  setTeachers,
  activeRole,
  facultyLeaves = [],
  setFacultyLeaves,
  searchTermOverride,
  onClearSearchOverride
}: StaffManagementProps) {
  // Navigation: directory | leaves
  const [activeSubSection, setActiveSubSection] = useState<'directory' | 'leaves'>('directory');

  // Modal states
  const [showAddTeacher, setShowAddTeacher] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherProfile | null>(null);
  const [selectedTeacherForView, setSelectedTeacherForView] = useState<TeacherProfile | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Sychronize and apply global search filters
  useEffect(() => {
    if (searchTermOverride) {
      setSearchTerm(searchTermOverride);
      if (onClearSearchOverride) {
        onClearSearchOverride();
      }
    }
  }, [searchTermOverride, onClearSearchOverride]);

  const isFilterApplied = searchTerm.trim() !== '';
  const filteredTeachers = isFilterApplied ? teachers.filter(t => {
    const term = searchTerm.toLowerCase().trim();
    return (
      (t.fullName && t.fullName.toLowerCase().includes(term)) ||
      (t.id && t.id.toLowerCase().includes(term)) ||
      (t.qualification && t.qualification.toLowerCase().includes(term)) ||
      (t.email && t.email.toLowerCase().includes(term)) ||
      (t.fatherName && t.fatherName.toLowerCase().includes(term)) ||
      (t.researchInterest && t.researchInterest.toLowerCase().includes(term)) ||
      (t.assignedSubjects && t.assignedSubjects.some(s => s.toLowerCase().includes(term)))
    );
  }) : [];

  // Forms state for Add / Edit
  const [tfName, setTfName] = useState('');
  const [tfFatherName, setTfFatherName] = useState('');
  const [tfPhone, setTfPhone] = useState('');
  const [tfEmail, setTfEmail] = useState('');
  const [tfQual, setTfQual] = useState('');
  const [tfSubjects, setTfSubjects] = useState('');
  const [tfCert, setTfCert] = useState('');
  const [tfTraining, setTfTraining] = useState('');
  const [tfResearch, setTfResearch] = useState('');
  const [tfPubs, setTfPubs] = useState('');
  const [tfProjects, setTfProjects] = useState('');
  const [tfExp, setTfExp] = useState('');
  const [tfAddress, setTfAddress] = useState('');
  const [tfImg, setTfImg] = useState('https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=150&q=80');
  
  // Custom added profile states
  const [tfJoiningDate, setTfJoiningDate] = useState('2026-06-01');
  const [tfDesignation, setTfDesignation] = useState('Lecturer');
  const [tfDepartment, setTfDepartment] = useState('General Education');
  const [tfStatus, setTfStatus] = useState<'Head of Department' | 'Faculty Member'>('Faculty Member');
  const [tfEmployment, setTfEmployment] = useState<'Regular' | 'Contract'>('Regular');

  // Allocation forms state
  const [allocatingTeacherId, setAllocatingTeacherId] = useState<string | null>(null);
  const [allocClass, setAllocClass] = useState<ClassLevel>('11');
  const [allocSection, setAllocSection] = useState<SectionName>('A');

  // Faculty Leave Requests State Management
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [editingLeaveId, setEditingLeaveId] = useState<string | null>(null);
  const [leaveTeacherId, setLeaveTeacherId] = useState(teachers[0]?.id || '');
  const [leaveType, setLeaveType] = useState<'Casual' | 'Sick' | 'Earned' | 'Maternity/Paternity' | 'Official'>('Casual');
  const [leaveStartDate, setLeaveStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [leaveEndDate, setLeaveEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveStatus, setLeaveStatus] = useState<'Pending' | 'Approved' | 'Declined'>('Pending');
  const [leaveRemarks, setLeaveRemarks] = useState('');
  const [leaveAuthorizedBy, setLeaveAuthorizedBy] = useState('');

  const handleSaveLeaveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveTeacherId) {
      alert("Please select a valid teacher profile.");
      return;
    }
    if (!setFacultyLeaves) {
      alert("Leave state controls is not active.");
      return;
    }

    if (editingLeaveId) {
      setFacultyLeaves(prev => prev.map(item => item.id === editingLeaveId ? {
        ...item,
        teacherId: leaveTeacherId,
        leaveType,
        startDate: leaveStartDate,
        endDate: leaveEndDate,
        reason: leaveReason,
        status: leaveStatus,
        remarks: leaveRemarks,
        authorizedBy: leaveStatus !== 'Pending' ? (leaveAuthorizedBy || 'Authorized Officer') : undefined
      } : item));
      alert("Faculty leave request updated successfully.");
      setEditingLeaveId(null);
    } else {
      const newLeave: FacultyLeaveRecord = {
        id: `FLV-${Date.now().toString().slice(-4)}`,
        teacherId: leaveTeacherId,
        leaveType,
        startDate: leaveStartDate,
        endDate: leaveEndDate,
        reason: leaveReason,
        status: leaveStatus,
        remarks: leaveRemarks,
        authorizedBy: leaveStatus !== 'Pending' ? (leaveAuthorizedBy || 'Authorized Officer') : undefined
      };
      setFacultyLeaves(prev => [...prev, newLeave]);
      alert("Applied and saved Faculty Leave request successfully!");
    }
    setShowLeaveForm(false);
    resetLeaveForm();
  };

  const resetLeaveForm = () => {
    setEditingLeaveId(null);
    setLeaveTeacherId(teachers[0]?.id || '');
    setLeaveType('Casual');
    setLeaveStartDate(new Date().toISOString().split('T')[0]);
    setLeaveEndDate(new Date().toISOString().split('T')[0]);
    setLeaveReason('');
    setLeaveStatus('Pending');
    setLeaveRemarks('');
    setLeaveAuthorizedBy('');
  };

  const startEditLeave = (req: FacultyLeaveRecord) => {
    setEditingLeaveId(req.id);
    setLeaveTeacherId(req.teacherId);
    setLeaveType(req.leaveType);
    setLeaveStartDate(req.startDate);
    setLeaveEndDate(req.endDate);
    setLeaveReason(req.reason);
    setLeaveStatus(req.status);
    setLeaveRemarks(req.remarks || '');
    setLeaveAuthorizedBy(req.authorizedBy || '');
    setShowLeaveForm(true);
    setActiveSubSection('leaves');
  };

  const handleDeleteLeave = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to cancel/delete leave request for ${name}?`)) {
      if (setFacultyLeaves) {
        setFacultyLeaves(prev => prev.filter(item => item.id !== id));
        alert("Log removed.");
      }
    }
  };

  // Webcam states & refs
  const [useWebcam, setUseWebcam] = useState(false);
  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  // Unique lists
  const classes: ClassLevel[] = ['8', '9', '10', '11', '12'];
  const sections: SectionName[] = ['A', 'B', 'C'];

  // Handle opening Camera
  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 300, height: 300, facingMode: 'user' } 
      });
      setWebcamStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setCameraError("Could not access your camera. Make sure permissions are correct or upload an image instead.");
    }
  };

  // Handle shutting off Camera
  const stopCamera = () => {
    if (webcamStream) {
      webcamStream.getTracks().forEach(track => track.stop());
      setWebcamStream(null);
    }
  };

  // Capture static block frame
  const captureSnapshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 300;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw the video frame to canvas
        ctx.drawImage(videoRef.current, 0, 0, 300, 300);
        const base64 = canvas.toDataURL('image/jpeg');
        setTfImg(base64);
        stopCamera();
        setUseWebcam(false);
      }
    }
  };

  // Clean-up camera on unmount/toggle
  useEffect(() => {
    return () => {
      if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [webcamStream]);

  // Handle uploaded photograph
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setTfImg(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Open Edit Form and populate states
  const handleStartEdit = (t: TeacherProfile) => {
    setEditingTeacher(t);
    setTfName(t.fullName);
    setTfFatherName(t.fatherName || '');
    setTfPhone(t.contactNumber);
    setTfEmail(t.email);
    setTfQual(t.qualification);
    setTfSubjects(t.assignedSubjects.join(', '));
    setTfCert(t.certification || '');
    setTfTraining(t.training || '');
    setTfResearch(t.researchInterest || '');
    setTfPubs(t.publications || '');
    setTfProjects(t.projects || '');
    setTfExp(t.experience || '');
    setTfAddress(t.address || '');
    setTfImg(t.photograph);
    setTfJoiningDate(t.dateOfJoining || '2026-06-01');
    setTfDesignation(t.designation || 'Lecturer');
    setTfDepartment(t.department || 'General Education');
    setTfStatus(t.status || 'Faculty Member');
    setTfEmployment(t.employment || 'Regular');
    setUseWebcam(false);
    stopCamera();
    setShowAddTeacher(false);
  };

  // Open Add Form and reset states
  const handleStartAdd = () => {
    setShowAddTeacher(true);
    setEditingTeacher(null);
    setTfName('');
    setTfFatherName('');
    setTfPhone('');
    setTfEmail('');
    setTfQual('');
    setTfSubjects('');
    setTfCert('');
    setTfTraining('');
    setTfResearch('');
    setTfPubs('');
    setTfProjects('');
    setTfExp('');
    setTfAddress('');
    setTfImg('https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=150&q=80');
    setTfJoiningDate('2026-06-01');
    setTfDesignation('Lecturer');
    setTfDepartment('General Education');
    setTfStatus('Faculty Member');
    setTfEmployment('Regular');
    setUseWebcam(false);
    stopCamera();
  };

  // Create or Update Profile handler
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tfName || !tfEmail) {
      alert("Instructor name and college email address are mandatory.");
      return;
    }

    const cleanSubjects = tfSubjects.split(',').map(s => s.trim()).filter(Boolean);

    if (editingTeacher) {
      // Update logic
      setTeachers(teachers.map(t => {
        if (t.id === editingTeacher.id) {
          return {
            ...t,
            fullName: tfName,
            fatherName: tfFatherName,
            contactNumber: tfPhone || "+92 300 0000000",
            email: tfEmail,
            qualification: tfQual || "Masters Degree",
            assignedSubjects: cleanSubjects,
            certification: tfCert,
            training: tfTraining,
            researchInterest: tfResearch,
            publications: tfPubs,
            projects: tfProjects,
            experience: tfExp,
            address: tfAddress,
            photograph: tfImg,
            dateOfJoining: tfJoiningDate,
            designation: tfDesignation,
            department: tfDepartment,
            status: tfStatus,
            employment: tfEmployment
          };
        }
        return t;
      }));
      setEditingTeacher(null);
      alert(`Faculty Profile for ${tfName} was updated successfully!`);
    } else {
      // Create logic
      const nextId = `TCH-00${teachers.length + 1}`;
      const newT: TeacherProfile = {
        id: nextId,
        fullName: tfName,
        fatherName: tfFatherName,
        contactNumber: tfPhone || "+92 300 0000000",
        email: tfEmail,
        qualification: tfQual || "Masters Degree",
        assignedSubjects: cleanSubjects,
        certification: tfCert,
        training: tfTraining,
        researchInterest: tfResearch,
        publications: tfPubs,
        projects: tfProjects,
        experience: tfExp,
        address: tfAddress,
        classAllocations: [],
        photograph: tfImg,
        dateOfJoining: tfJoiningDate,
        designation: tfDesignation,
        department: tfDepartment,
        status: tfStatus,
        employment: tfEmployment
      };

      setTeachers([...teachers, newT]);
      setShowAddTeacher(false);
      alert(`Registered new Faculty Profile: ${tfName} (ID: ${nextId})`);
    }

    // Reset forms
    stopCamera();
  };

  // Delete Profile
  const handleDeleteFaculty = (t: TeacherProfile) => {
    if (window.confirm(`Are you sure you want to completely DELETE the faculty profile and records for ${t.fullName} (${t.id})?`)) {
      setTeachers(teachers.filter(item => item.id !== t.id));
      if (selectedTeacherForView?.id === t.id) {
        setSelectedTeacherForView(null);
      }
      alert(`Faculty profile for ${t.fullName} deleted.`);
    }
  };

  // 2. Assign Class Allocation block
  const handleAllocateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocatingTeacherId) return;

    const teacher = teachers.find(t => t.id === allocatingTeacherId);
    if (!teacher) return;

    // Check if class/section already assigned
    const alreadyAssigned = teacher.classAllocations.some(a => a.classLevel === allocClass && a.section === allocSection);
    if (alreadyAssigned) {
      alert(`Class ${allocClass}-${allocSection} is already allocated to ${teacher.fullName}.`);
      return;
    }

    setTeachers(teachers.map(t => {
      if (t.id === allocatingTeacherId) {
        return {
          ...t,
          classAllocations: [...t.classAllocations, { classLevel: allocClass, section: allocSection }]
        };
      }
      return t;
    }));

    setAllocatingTeacherId(null);
    alert(`Allotted Class ${allocClass}-${allocSection} to ${teacher.fullName} successfully!`);
  };

  // 3. Remove allocation
  const handleRemoveAllocation = (teacherId: string, classLevel: ClassLevel, section: SectionName) => {
    if (window.confirm(`Remove ${classLevel}-${section} classroom allocation from this teacher?`)) {
      setTeachers(teachers.map(t => {
        if (t.id === teacherId) {
          return {
            ...t,
            classAllocations: t.classAllocations.filter(a => !(a.classLevel === classLevel && a.section === section))
          };
        }
        return t;
      }));
    }
  };

  return (
    <div className="space-y-6" id="faculty-profile-wing">
      {/* Upper info banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-neutral-100 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="p-2.5 bg-indigo-50 text-indigo-850 rounded-lg shrink-0">
            <Users size={22} className="text-indigo-900" />
          </div>
          <div>
            <h2 className="text-base font-sans font-bold text-neutral-800">Faculty Profiles & Directory</h2>
            <p className="text-xs text-neutral-500">Coordinate official profiles, research achievements, training, and teaching load allocations</p>
          </div>
        </div>

        {!showAddTeacher && !editingTeacher && activeSubSection === 'directory' && (
          <button 
            id="btn-show-add-teacher"
            onClick={handleStartAdd}
            className="w-full sm:w-auto bg-indigo-900 hover:bg-indigo-950 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shrink-0 shadow-xs"
          >
            <Plus size={16} /> Add Faculty Profile
          </button>
        )}
      </div>

      {/* Sub-Navigation Tabs */}
      {!showAddTeacher && !editingTeacher && !showLeaveForm && (
        <div className="flex rounded-xl bg-neutral-150 p-1 w-full" id="faculty-subsection-tab-selector">
          <button 
            id="tab-faculty-directory"
            onClick={() => {
              setActiveSubSection('directory');
              setShowLeaveForm(false);
            }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeSubSection === 'directory' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
          >
            <Users size={15} /> Faculty Profiles & Members
          </button>
          <button 
            id="tab-faculty-leaves"
            onClick={() => {
              setActiveSubSection('leaves');
              setShowLeaveForm(false);
            }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeSubSection === 'leaves' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
          >
            <Briefcase size={15} /> Faculty Leave Requests
          </button>
        </div>
      )}

      {/* local Faculty search utility */}
      {!showAddTeacher && !editingTeacher && activeSubSection === 'directory' && (
        <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xs" id="staff-search-filter-row">
          <label className="text-xs font-bold text-slate-705 flex items-center gap-2 select-none">
            <span className="text-neutral-700">Explore Faculty Profiles:</span>
            <span className="font-mono bg-indigo-50 text-indigo-900 px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-indigo-100">{filteredTeachers.length} Registered Profiles</span>
          </label>
          
          <div className="relative w-full sm:max-w-xs">
            <input 
              type="text" 
              placeholder="Search by name, ID, qualification, research..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="w-full pl-8 pr-8 py-1.5 bg-neutral-50 hover:bg-neutral-100/50 border border-neutral-200 focus:bg-white focus:border-indigo-500 rounded-lg text-xs outline-hidden transition"
              id="staff-local-search-input"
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
      )}

      {/* ADD or EDIT Form Container */}
      {(showAddTeacher || editingTeacher) && (
        <div id="add-teacher-form" className="bg-white rounded-2xl border border-neutral-150 shadow-md max-w-2xl mx-auto overflow-hidden animate-fade-in text-xs">
          <div className="bg-indigo-950 text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-amber-400 shrink-0" />
              <span className="font-bold text-sm tracking-wide">
                {editingTeacher ? `Edit Faculty Profile — ${editingTeacher.fullName} (ID: ${editingTeacher.id})` : 'Register New Faculty Profile'}
              </span>
            </div>
            <button 
              type="button" 
              onClick={() => {
                setShowAddTeacher(false);
                setEditingTeacher(null);
                stopCamera();
              }} 
              className="text-indigo-200 hover:text-white transition"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="p-6 space-y-5">
            {/* Section A: Photo capturing & Upload */}
            <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-4">
              <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block border-b pb-1">Faculty Photograph Setup</span>
              
              <div className="flex flex-col md:flex-row gap-5 items-center">
                <div className="relative">
                  <img 
                    src={tfImg} 
                    alt="Preview Snapshot" 
                    className="w-24 h-24 rounded-xl object-cover border-2 border-indigo-200 shadow-inner bg-neutral-200"
                    referrerPolicy="no-referrer"
                  />
                  {tfImg.startsWith('data:') && (
                    <span className="absolute -bottom-1 -right-1 bg-green-600 text-white p-0.5 rounded-full text-[9px] font-mono px-1">Active Snap</span>
                  )}
                </div>

                <div className="flex-grow space-y-2.5">
                  <p className="text-slate-500 text-[10px]">Provide photograph credentials by uploading a file or capturing a fresh mugshot using your webcam.</p>
                  
                  <div className="flex flex-wrap gap-2">
                    <label className="bg-white border hover:bg-slate-50 text-slate-700 hover:text-indigo-900 border-slate-300 font-bold px-3 py-1.5 rounded-lg text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition">
                      <Upload size={13} className="text-slate-500" />
                      Upload File
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageUpload} 
                        className="hidden" 
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setUseWebcam(true);
                        startCamera();
                      }}
                      className="bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-900 font-bold px-3 py-1.5 rounded-lg text-[10px] inline-flex items-center gap-1.5 transition"
                    >
                      <Camera size={13} />
                      Capture from Webcam Camera
                    </button>
                  </div>
                </div>
              </div>

              {/* Webcam stream view */}
              {useWebcam && (
                <div className="bg-neutral-900 p-4 rounded-xl flex flex-col items-center space-y-3 border-2 border-dashed border-indigo-300">
                  <div className="flex justify-between items-center w-full">
                    <span className="text-white text-xs font-semibold">Live Camera Stream</span>
                    <button 
                      type="button" 
                      onClick={() => {
                        stopCamera();
                        setUseWebcam(false);
                      }} 
                      className="text-neutral-400 hover:text-white"
                    >
                      Close Webcam
                    </button>
                  </div>

                  {cameraError ? (
                    <div className="text-red-400 text-center font-bold p-4 bg-red-950/40 rounded-lg">{cameraError}</div>
                  ) : (
                    <div className="relative border-4 border-white/10 rounded-lg overflow-hidden w-64 h-64 bg-black flex items-center justify-center">
                      <video 
                        ref={videoRef} 
                        className="w-full h-full object-cover" 
                        playsInline 
                        muted 
                      />
                      <div className="absolute inset-0 border-2 border-indigo-400 rounded pointer-events-none opacity-40"></div>
                    </div>
                  )}

                  {!cameraError && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={captureSnapshot}
                        className="bg-green-600 hover:bg-green-700 text-white font-bold p-2 px-4 rounded-lg flex items-center gap-1.5 text-xs shadow-md"
                      >
                        <Check size={14} /> Take Photo Snapshot
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          stopCamera();
                          startCamera();
                        }}
                        className="bg-neutral-700 hover:bg-neutral-600 text-neutral-200 font-bold p-2 px-3 rounded-lg flex items-center gap-1.5 text-xs"
                      >
                        <RefreshCw size={13} /> Restart stream
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Part B: Personal credentials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1 font-sans">Full Name *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Professor Dr. Rubina Yasmin" 
                  value={tfName} 
                  onChange={(e) => setTfName(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1">Father's Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Malik Muhammad Rafique" 
                  value={tfFatherName} 
                  onChange={(e) => setTfFatherName(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1 font-sans">College Official Email *</label>
                <input 
                  type="email" 
                  required 
                  placeholder="e.g. rubina.yasmin@gcc.edu.pk" 
                  value={tfEmail} 
                  onChange={(e) => setTfEmail(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1 font-sans">Contact Number</label>
                <input 
                  type="text" 
                  placeholder="e.g. +92 333 1234567" 
                  value={tfPhone} 
                  onChange={(e) => setTfPhone(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>
            </div>

            {/* Custom added fields: Designation, Department, Date of Joining, Status, Employment */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1 font-sans">Designation</label>
                <input 
                  type="text" 
                  placeholder="e.g. Assistant Professor" 
                  value={tfDesignation} 
                  onChange={(e) => setTfDesignation(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1 font-sans">Department</label>
                <input 
                  type="text" 
                  placeholder="e.g. Pakistan Studies" 
                  value={tfDepartment} 
                  onChange={(e) => setTfDepartment(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1 font-sans">Date of Joining</label>
                <input 
                  type="date" 
                  value={tfJoiningDate} 
                  onChange={(e) => setTfJoiningDate(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500 font-mono" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1 font-sans">Status / Role</label>
                <select 
                  value={tfStatus} 
                  onChange={(e) => setTfStatus(e.target.value as 'Head of Department' | 'Faculty Member')} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500 font-bold"
                >
                  <option value="Faculty Member">Faculty Member</option>
                  <option value="Head of Department">Head of Department (HOD)</option>
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1 font-sans">Employment Term</label>
                <select 
                  value={tfEmployment} 
                  onChange={(e) => setTfEmployment(e.target.value as 'Regular' | 'Contract')} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500 font-bold"
                >
                  <option value="Regular">Regular</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>
            </div>

            {/* Part C: Professional & academic metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Academics & Qualifications</label>
                <input 
                  type="text" 
                  placeholder="e.g. Ph.D. in Pakistan Studies (QAU)" 
                  value={tfQual} 
                  onChange={(e) => setTfQual(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1">Years of Teaching Experience</label>
                <input 
                  type="text" 
                  placeholder="e.g. 14 Years (Post Graduate and College level)" 
                  value={tfExp} 
                  onChange={(e) => setTfExp(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>
            </div>

            {/* Subjects and Training records */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Teaching Subjects (Comma-separated)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Pakistan Studies, History" 
                  value={tfSubjects} 
                  onChange={(e) => setTfSubjects(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
                <p className="text-[10px] text-neutral-400 mt-0.5">Separate multiple subjects with commas for cataloging</p>
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1">Professional Training & Programs</label>
                <input 
                  type="text" 
                  placeholder="e.g. Senior Cadet College Leadership Course, PM's Educator Training" 
                  value={tfTraining} 
                  onChange={(e) => setTfTraining(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>
            </div>

            {/* Certifications and Research */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Certifications Held</label>
                <input 
                  type="text" 
                  placeholder="e.g. HEC Certified Master Trainer, British Council TEFL Certificate" 
                  value={tfCert} 
                  onChange={(e) => setTfCert(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1">Research Interests & Focus Area</label>
                <input 
                  type="text" 
                  placeholder="e.g. Modern South-Asian Geo-Strategy, Islamic Jurisprudential History" 
                  value={tfResearch} 
                  onChange={(e) => setTfResearch(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                />
              </div>
            </div>

            {/* Publications and Projects */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Significant Publications</label>
                <textarea 
                  rows={2}
                  placeholder="e.g. 'Women in Modern Pakistan History' (HEC Y-Category, 2024)" 
                  value={tfPubs} 
                  onChange={(e) => setTfPubs(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500 font-mono text-[11px] leading-relaxed" 
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1">Active Projects & Initiatives</label>
                <textarea 
                  rows={2}
                  placeholder="e.g. Supervision of Annual All-Pakistan Inter-Collegiate Debating Championship" 
                  value={tfProjects} 
                  onChange={(e) => setTfProjects(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500 font-sans leading-relaxed" 
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral-700 font-bold mb-1">Residential Address</label>
              <input 
                type="text" 
                placeholder="e.g. House #24-B, Sector G-10/2, Islamabad, Pakistan" 
                value={tfAddress} 
                onChange={(e) => setTfAddress(e.target.value)} 
                className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
              />
            </div>

            {/* Submit layout buttons */}
            <div className="flex gap-3 justify-end pt-3 border-t">
              <button 
                type="button"
                onClick={() => {
                  setShowAddTeacher(false);
                  setEditingTeacher(null);
                  stopCamera();
                }}
                className="px-4 py-2 bg-neutral-200 text-neutral-800 hover:bg-neutral-300 transition rounded-xl font-bold"
              >
                Cancel Action
              </button>
              <button 
                id="btn-submit-teacher"
                type="submit" 
                className="bg-indigo-900 text-white font-bold p-2 px-6 rounded-xl transition hover:bg-indigo-950 flex items-center gap-1.5 shadow-md"
              >
                <Check size={15} /> {editingTeacher ? 'Update Profile Data' : 'Save & Register Faculty'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Class Allocation dialog popup box */}
      {allocatingTeacherId && (
        <div id="allocation-card-popup" className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs">
          <div className="bg-white p-5 rounded-xl border max-w-sm w-full space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="font-bold text-neutral-800 text-sm flex items-center gap-1.5">
                <Milestone size={16} className="text-indigo-800" />
                Allocate Class Streams
              </span>
              <button 
                type="button" 
                onClick={() => setAllocatingTeacherId(null)} 
                className="text-neutral-400 hover:text-neutral-600 font-extrabold text-sm"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAllocateClass} className="space-y-4">
              <div>
                <label className="block font-bold text-neutral-650 mb-1.5">Select Class Level</label>
                <select value={allocClass} onChange={(e) => setAllocClass(e.target.value as ClassLevel)} className="w-full bg-neutral-50 border p-2 rounded text-xs">
                  {classes.map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                </select>
              </div>

              <div>
                <label className="block font-bold text-neutral-650 mb-1.5">Select Section Zone</label>
                <select value={allocSection} onChange={(e) => setAllocSection(e.target.value as SectionName)} className="w-full bg-neutral-50 border p-2 rounded text-xs">
                  {sections.map(s => <option key={s} value={s}>Section {s}</option>)}
                </select>
              </div>

              <button 
                id="btn-confirm-allocation-class"
                type="submit" 
                className="w-full bg-indigo-900 text-white font-bold py-2.5 rounded-lg transition hover:bg-indigo-950"
              >
                Save Teaching Allotment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Teachers Cards List display */}
      {!showAddTeacher && !editingTeacher && activeSubSection === 'directory' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="faculty-list-grid">
          {filteredTeachers.map(teacher => (
            <div key={teacher.id} className="bg-white rounded-2xl border border-neutral-100 shadow-xs hover:shadow transition p-5 flex flex-col justify-between relative hover:border-indigo-300 transition duration-300">
              
              {/* Profile Card Upper Segment */}
              <div className="flex gap-4 items-start">
                <img 
                  src={teacher.photograph} 
                  alt="Faculty profile preview" 
                  className="w-20 h-20 rounded-xl object-cover border shrink-0 bg-neutral-100 shadow-xs"
                  referrerPolicy="no-referrer"
                />

                <div className="flex-grow space-y-1 text-xs">
                  <div className="flex justify-between items-start gap-1">
                    <span className="bg-neutral-100 text-neutral-700 font-mono px-2 py-0.5 rounded font-bold text-[9px] uppercase tracking-wider">{teacher.id}</span>
                    
                    {/* Actions button strip (Edit / Delete) */}
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleStartEdit(teacher)}
                        className="p-1 hover:bg-slate-100 text-indigo-900 rounded-md transition"
                        title="Edit Profile"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDeleteFaculty(teacher)}
                        className="p-1 hover:bg-red-50 text-rose-600 rounded-md transition"
                        title="Delete Profile"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-neutral-850 truncate">{teacher.fullName}</h3>
                  <p className="text-[11px] text-neutral-500 font-medium flex items-center gap-1">
                    <GraduationCap size={13} className="text-indigo-700 shrink-0" />
                    {teacher.qualification}
                  </p>
                  
                  {/* Designation and Status badge tags */}
                  <div className="flex flex-wrap gap-1 mt-1 justify-start">
                    <span className="bg-emerald-50 text-emerald-800 border-emerald-200 border px-1.5 py-0.5 rounded text-[9px] font-semibold">
                      {teacher.designation || 'Lecturer'}
                    </span>
                    <span className="bg-cyan-50 text-cyan-800 border-cyan-200 border px-1.5 py-0.5 rounded text-[9px] font-semibold">
                      {teacher.status || 'Faculty Member'}
                    </span>
                    <span className="bg-indigo-50 text-indigo-900 border-indigo-150 border px-1.5 py-0.5 rounded text-[9px] font-semibold">
                      Exp: {teacher.experience || "Not listed"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Lower detailed section */}
              <div className="mt-4 pt-3 border-t border-dashed border-neutral-100 space-y-2.5 text-xs">
                {/* Father name & Contact */}
                <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-600">
                  <div>
                    <span className="text-[9px] font-bold text-neutral-400 block uppercase tracking-wider">Father's Name</span>
                    <span className="font-medium text-neutral-800">{teacher.fatherName || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-neutral-400 block uppercase tracking-wider">Contact Number</span>
                    <span className="font-mono text-neutral-700">{teacher.contactNumber}</span>
                  </div>
                </div>

                {/* Email and Address */}
                <div className="text-[11px] text-neutral-600 space-y-1">
                  <p className="flex items-center gap-1.5">
                    <Mail size={12} className="text-neutral-400" />
                    <span>{teacher.email}</span>
                  </p>
                  {teacher.address && (
                    <p className="flex items-start gap-1.5 leading-tight">
                      <MapPin size={12} className="text-neutral-400 mt-0.5 shrink-0" />
                      <span className="truncate" title={teacher.address}>{teacher.address}</span>
                    </p>
                  )}
                </div>

                {/* Course catalog assigned */}
                <div className="space-y-1">
                  <span className="text-[9px] font-extrabold uppercase text-neutral-400 tracking-wider block">Assigned Teaching Subjects:</span>
                  <div className="flex flex-wrap gap-1">
                    {teacher.assignedSubjects.length > 0 ? (
                      teacher.assignedSubjects.map(sub => (
                        <span key={sub} className="bg-indigo-50/60 text-indigo-900 font-semibold px-2 py-0.5 rounded text-[10px] border border-indigo-150">
                          {sub}
                        </span>
                      ))
                    ) : (
                      <span className="text-neutral-400 italic text-[10px]">No subjects mapped directly</span>
                    )}
                  </div>
                </div>

                {/* Live Class Stream allocations */}
                <div className="space-y-1.5 bg-neutral-50 p-2.5 rounded-xl border border-neutral-150">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold uppercase text-neutral-400 tracking-wider">Designated Class Streams:</span>
                    {activeRole === 'Admin' && (
                      <button 
                        id={`btn-allot-class-${teacher.id}`}
                        onClick={() => setAllocatingTeacherId(teacher.id)}
                        className="text-[9px] text-indigo-900 font-bold hover:underline"
                      >
                        + Add Allotment
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {teacher.classAllocations.length > 0 ? (
                      teacher.classAllocations.map(alloc => (
                        <span key={`${alloc.classLevel}-${alloc.section}`} className="bg-white text-indigo-900 border border-neutral-200 px-1.5 py-0.5 rounded font-mono font-bold text-[9px] inline-flex items-center gap-1">
                          Class {alloc.classLevel}-{alloc.section}
                          {activeRole === 'Admin' && (
                            <button 
                              type="button" 
                              onClick={() => handleRemoveAllocation(teacher.id, alloc.classLevel, alloc.section)}
                              className="hover:bg-red-200 text-red-700 rounded-full font-sans cursor-pointer h-3 w-3 inline-flex items-center justify-center font-bold text-[8px]"
                            >
                              &times;
                            </button>
                          )}
                        </span>
                      ))
                    ) : (
                      <span className="text-neutral-400 italic text-[9px]">No designated classrooms</span>
                    )}
                  </div>
                </div>
              </div>

              {/* View Full Profile details trigger */}
              <div className="pt-2 mt-2 border-t">
                <button
                  onClick={() => setSelectedTeacherForView(teacher)}
                  className="w-full text-center py-1.5 text-[11px] bg-slate-50 hover:bg-slate-100 text-slate-800 hover:text-indigo-900 font-bold rounded-lg border border-slate-205 transition"
                >
                  View Full Academic Profile
                </button>
              </div>

            </div>
          ))}

          {filteredTeachers.length === 0 && (
            <div className="col-span-full py-12 text-center bg-white border rounded-2xl border-neutral-100 text-neutral-500" id="staff-local-search-empty">
              {!isFilterApplied ? (
                <>
                  <p className="text-sm font-bold text-slate-700 font-sans">No data displayed by default</p>
                  <p className="text-xs text-neutral-400 mt-1">Please enter a search term in the box above to load and explore faculty profiles.</p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold font-sans">No instructors found matching your filter criteria.</p>
                  <p className="text-xs text-neutral-400 mt-1">Try refining your search terms or register a fresh faculty profile.</p>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: FACULTY LEAVES LOG MODULE */}
      {activeSubSection === 'leaves' && (
        <div className="space-y-6" id="faculty-leaves-section">
          {/* Header Action Button */}
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-neutral-100 shadow-xs">
            <div>
              <h3 className="font-bold text-neutral-800 text-sm font-sans">Faculty Leave Management</h3>
              <p className="text-xs text-neutral-400">Track and manage official leaves of absence and authorizations for lecturers</p>
            </div>
            {!showLeaveForm && (
              <button
                id="btn-add-faculty-leave"
                onClick={() => {
                  resetLeaveForm();
                  setShowLeaveForm(true);
                }}
                className="bg-indigo-900 hover:bg-indigo-950 text-white font-bold py-2 px-4 rounded-xl text-xs transition flex items-center gap-1.5"
              >
                <Plus size={15} /> File Faculty Leave Request
              </button>
            )}
          </div>

          {/* Leave Form */}
          {showLeaveForm && (
            <div id="faculty-leave-form-container" className="bg-white p-6 rounded-2xl border border-neutral-150 shadow-md max-w-xl mx-auto space-y-4 animate-fade-in text-xs">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-bold text-neutral-805 text-sm font-sans">
                  {editingLeaveId ? `Modify Leave Request (${editingLeaveId})` : 'File New Leave Request'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowLeaveForm(false);
                    resetLeaveForm();
                  }}
                  className="text-neutral-400 hover:text-neutral-600 font-bold"
                >
                  Close &times;
                </button>
              </div>

              <form onSubmit={handleSaveLeaveRequest} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Target Teacher *</label>
                    <select
                      value={leaveTeacherId}
                      onChange={(e) => setLeaveTeacherId(e.target.value)}
                      className="w-full bg-neutral-50 border p-2 rounded"
                      required
                    >
                      <option value="">-- Choose Instructor --</option>
                      {teachers.map(t => (
                        <option key={t.id} value={t.id}>{t.fullName} ({t.id})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Leave Category *</label>
                    <select
                      value={leaveType}
                      onChange={(e) => setLeaveType(e.target.value as any)}
                      className="w-full bg-neutral-50 border p-2 rounded"
                      required
                    >
                      <option value="Casual">Casual Leave</option>
                      <option value="Sick">Sick Leave</option>
                      <option value="Earned">Earned Leave</option>
                      <option value="Maternity/Paternity">Maternity/Paternity</option>
                      <option value="Official">Official Duty / Event Leave</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Start Date *</label>
                    <input
                      type="date"
                      value={leaveStartDate}
                      onChange={(e) => setLeaveStartDate(e.target.value)}
                      className="w-full bg-neutral-50 border p-2 rounded"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">End Date *</label>
                    <input
                      type="date"
                      value={leaveEndDate}
                      onChange={(e) => setLeaveEndDate(e.target.value)}
                      className="w-full bg-neutral-50 border p-2 rounded"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-700 font-bold mb-1">Reason for Leave *</label>
                  <textarea
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="Provide description or emergency context..."
                    className="w-full border p-2 rounded"
                    rows={2}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Authorization Status</label>
                    <select
                      value={leaveStatus}
                      onChange={(e) => setLeaveStatus(e.target.value as any)}
                      className="w-full bg-neutral-50 border p-2 rounded font-bold"
                    >
                      <option value="Pending">Pending Decision</option>
                      <option value="Approved">Approved / Authorized</option>
                      <option value="Declined">Declined / Rejected</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Authorized By</label>
                    <input
                      type="text"
                      value={leaveAuthorizedBy}
                      onChange={(e) => setLeaveAuthorizedBy(e.target.value)}
                      placeholder="e.g. Principal / Director"
                      className="w-full bg-neutral-50 border p-2 rounded"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-700 font-bold mb-1">Approver Remarks</label>
                  <input
                    type="text"
                    value={leaveRemarks}
                    onChange={(e) => setLeaveRemarks(e.target.value)}
                    placeholder="e.g. Medical documentation verified, classes reallocated"
                    className="w-full border p-2 rounded"
                  />
                </div>

                <button
                  id="btn-confirm-faculty-leave"
                  type="submit"
                  className="w-full bg-indigo-900 text-white font-bold py-2 rounded transition hover:bg-indigo-950 font-sans"
                >
                  {editingLeaveId ? 'Save & Update Details' : 'File Leave Request'}
                </button>
              </form>
            </div>
          )}

          {/* Leaves List Table */}
          <div className="bg-white rounded-xl border border-neutral-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-neutral-50 font-mono text-neutral-500 uppercase text-xs border-b">
                    <th className="p-3">Ref Code</th>
                    <th className="p-3">Faculty Instructor</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Dates</th>
                    <th className="p-3">Reason</th>
                    <th className="p-3">Approver Remarks</th>
                    <th className="p-3 text-right">Action Logs</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-xs text-neutral-750">
                  {facultyLeaves.map(leave => {
                    const tutor = teachers.find(t => t.id === leave.teacherId);
                    return (
                      <tr key={leave.id} className="hover:bg-neutral-50/50">
                        <td className="p-3 font-mono font-bold text-indigo-900">{leave.id}</td>
                        <td className="p-3">
                          <div className="font-semibold text-neutral-850">{tutor?.fullName || leave.teacherId}</div>
                          <div className="text-[10px] text-neutral-450 font-mono">Code: {leave.teacherId}</div>
                        </td>
                        <td className="p-3 font-medium">
                          <span className="bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded-full font-bold text-[10px]">
                            {leave.leaveType}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-[11px] whitespace-nowrap">
                          <p>Start: {leave.startDate}</p>
                          <p>End: {leave.endDate}</p>
                        </td>
                        <td className="p-3 max-w-xs truncate leading-relaxed" title={leave.reason}>{leave.reason}</td>
                        <td className="p-3 text-neutral-600 max-w-xs">
                          {leave.remarks ? (
                            <p className="italic">"{leave.remarks}"</p>
                          ) : (
                            <span className="text-neutral-400 italic">No notes</span>
                          )}
                          {leave.authorizedBy && (
                            <p className="text-[10px] text-indigo-900 font-bold mt-0.5">By: {leave.authorizedBy}</p>
                          )}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          {/* Status badge */}
                          <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] mr-2 align-middle uppercase ${
                            leave.status === 'Approved' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                            leave.status === 'Declined' ? 'bg-red-50 text-red-800 border border-red-200' :
                            'bg-amber-50 text-amber-855 border border-amber-200'
                          }`}>
                            {leave.status}
                          </span>

                          {/* Quick Edit/Delete controls */}
                          <button
                            id={`btn-edit-faculty-leave-${leave.id}`}
                            onClick={() => startEditLeave(leave)}
                            className="text-[11px] font-bold text-indigo-900 hover:underline mr-2.5 align-middle"
                          >
                            Edit
                          </button>
                          <button
                            id={`btn-delete-faculty-leave-${leave.id}`}
                            onClick={() => handleDeleteLeave(leave.id, tutor?.fullName || leave.teacherId)}
                            className="text-[11px] font-bold text-rose-600 hover:underline align-middle"
                          >
                            Cancel
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {facultyLeaves.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-neutral-400 italic font-mono leading-relaxed">
                        No faculty leave files are registered in active database. Click the "File Faculty Leave Request" button above to file a request.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DETAILED MODAL DIALOG POPUP for Viewing FULL Academic profiles */}
      {selectedTeacherForView && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs font-sans">
          <div className="bg-white rounded-2xl border max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
            {/* Header banner */}
            <div className="bg-indigo-950 text-white p-4 flex justify-between items-center sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-indigo-300" />
                <span className="font-bold text-sm tracking-wide">Full Professional Faculty Profile</span>
              </div>
              <button 
                type="button" 
                onClick={() => setSelectedTeacherForView(null)} 
                className="text-indigo-200 hover:text-white transition font-extrabold text-sm"
              >
                Close &times;
              </button>
            </div>

            {/* Content segment */}
            <div className="p-6 space-y-6 flex-1">
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <img 
                  src={selectedTeacherForView.photograph} 
                  alt="Faculty photo" 
                  className="w-24 h-24 rounded-xl object-cover border-2 border-indigo-100 shadow-sm shrink-0 bg-neutral-100 mx-auto sm:mx-0"
                  referrerPolicy="no-referrer"
                />

                <div className="space-y-2 flex-grow text-center sm:text-left">
                  <div className="inline-block bg-indigo-50 text-indigo-900 border border-indigo-100 font-mono font-bold px-2.5 py-0.5 rounded-full text-[10px]">
                    System Code: {selectedTeacherForView.id}
                  </div>
                  <h3 className="text-lg font-bold text-neutral-850 leading-tight">{selectedTeacherForView.fullName}</h3>
                  <p className="text-xs text-indigo-700 font-semibold">{selectedTeacherForView.qualification}</p>
                  
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-slate-500 text-[11px]">
                    <span className="flex items-center gap-1"><Phone size={11} /> {selectedTeacherForView.contactNumber}</span>
                    <span className="flex items-center gap-1"><Mail size={11} /> {selectedTeacherForView.email}</span>
                  </div>

                  {/* Custom Faculty Field Badge Row */}
                  <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start pt-1">
                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[9px] font-bold">
                      💼 {selectedTeacherForView.designation || 'Lecturer'} - {selectedTeacherForView.department || 'General Academic'}
                    </span>
                    <span className="bg-cyan-50 text-cyan-800 border border-cyan-200 px-2 py-0.5 rounded text-[9px] font-bold">
                      ⚡ Role: {selectedTeacherForView.status || 'Faculty Member'}
                    </span>
                    <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded text-[9px] font-bold">
                      📝 Term: {selectedTeacherForView.employment || 'Regular'}
                    </span>
                    {selectedTeacherForView.dateOfJoining && (
                      <span className="bg-purple-50 text-purple-800 border border-purple-200 px-2 py-0.5 rounded font-mono text-[9px] font-bold">
                        📅 Joined: {selectedTeacherForView.dateOfJoining}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bento Grid Specifications */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Father Info */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">Father's Name</span>
                  <p className="text-neutral-800 font-bold font-sans text-xs">{selectedTeacherForView.fatherName || <span className="text-neutral-400 italic font-medium">Not specified</span>}</p>
                </div>

                {/* Years Experience */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">Teaching & Leadership Experience</span>
                  <p className="text-neutral-800 font-bold text-xs">{selectedTeacherForView.experience || <span className="text-neutral-400 italic font-medium">Not specified</span>}</p>
                </div>

                {/* Certification */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 col-span-1 sm:col-span-2">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1 flex items-center gap-1"><Award size={13} className="text-amber-500" /> Certifications Mandated</span>
                  <p className="text-neutral-800 font-medium text-xs leading-relaxed">{selectedTeacherForView.certification || <span className="text-neutral-400 italic">No certifications registered</span>}</p>
                </div>

                {/* Training */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 col-span-1 sm:col-span-2">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1 flex items-center gap-1"><Briefcase size={12} className="text-indigo-600" /> Professional Training</span>
                  <p className="text-neutral-800 font-medium text-xs leading-relaxed">{selectedTeacherForView.training || <span className="text-neutral-400 italic">No training history listed</span>}</p>
                </div>

                {/* Research Focus */}
                <div className="bg-indigo-50/40 p-3.5 rounded-xl border border-indigo-100 col-span-1 sm:col-span-2">
                  <span className="text-[9px] text-indigo-900 font-bold uppercase tracking-wider block mb-1 flex items-center gap-1"><BookMarked size={12} className="text-indigo-800" /> Research Interests & Domains</span>
                  <p className="text-neutral-800 font-medium text-xs leading-relaxed">{selectedTeacherForView.researchInterest || <span className="text-neutral-400 italic">No specific research domains submitted</span>}</p>
                </div>

                {/* Publications Academic */}
                <div className="bg-indigo-50/40 p-3.5 rounded-xl border border-indigo-100 col-span-1 sm:col-span-2">
                  <span className="text-[9px] text-indigo-900 font-bold uppercase tracking-wider block mb-1 flex items-center gap-1"><FileText size={12} className="text-indigo-800" /> Key Publications</span>
                  <p className="text-neutral-800 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">{selectedTeacherForView.publications || <span className="text-neutral-400 italic font-sans">No published metrics registered</span>}</p>
                </div>

                {/* Active Projects */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-205 col-span-1 sm:col-span-2">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1 flex items-center gap-1"><Activity size={12} className="text-green-600" /> Active Projects & Initiatives</span>
                  <p className="text-neutral-850 font-medium text-xs leading-relaxed">{selectedTeacherForView.projects || <span className="text-neutral-400 italic">No current administrative or educational projects assigned</span>}</p>
                </div>

                {/* Residential Address */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-205 col-span-1 sm:col-span-2">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">Residential Address</span>
                  <p className="text-neutral-800 font-medium text-xs leading-normal">{selectedTeacherForView.address || <span className="text-neutral-400 italic">No residence record on file</span>}</p>
                </div>

              </div>
            </div>

            {/* Footer segment */}
            <div className="p-4 bg-slate-100 border-t flex justify-end">
              <button
                onClick={() => setSelectedTeacherForView(null)}
                className="px-5 py-2.5 bg-indigo-900 hover:bg-indigo-950 text-white font-bold rounded-xl transition text-xs shadow-md"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
