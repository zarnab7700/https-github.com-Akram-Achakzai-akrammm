import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Upload, 
  Camera, 
  User, 
  Shield, 
  CreditCard, 
  Check, 
  X, 
  PlusCircle, 
  Trash2, 
  Users, 
  FileText,
  BadgeAlert,
  MapPin,
  Flame,
  UserCheck,
  Edit
} from 'lucide-react';
import { Cadet, Guardian, Visitor, ParentInfo, FamilyFinancials, UserRole, ClassLevel, SectionName } from '../types';
import { pakistanGeography } from '../data/pakistanGeography';

interface CadetManagementProps {
  cadets: Cadet[];
  setCadets: React.Dispatch<React.SetStateAction<Cadet[]>>;
  activeRole: UserRole;
  showAddFormByDefault?: boolean;
  searchTermOverride?: string;
  onClearSearchOverride?: () => void;
  userAccount?: any;
  onCadetClick?: (kit: string) => void;
}

export default function CadetManagement({
  cadets,
  setCadets,
  activeRole,
  showAddFormByDefault = false,
  searchTermOverride,
  onClearSearchOverride,
  userAccount,
  onCadetClick
}: CadetManagementProps) {
  const hasPermission = (action: 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'export', subModule?: string) => {
    if (activeRole === 'Admin') return true;
    if (!userAccount) {
      if (action === 'create' || action === 'edit' || action === 'delete') {
        return activeRole === 'Principal' || activeRole === 'Adjutant';
      }
      return true;
    }
    const dp = userAccount.detailedPermissions?.['cadets'];
    if (!dp) return true;
    if (subModule && dp.subModules?.[subModule] === false) return false;
    return !!dp[action];
  };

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
  const [selectedBatch, setSelectedBatch] = useState('All');
  const [showAddForm, setShowAddForm] = useState(showAddFormByDefault);
  const [selectedCadet, setSelectedCadet] = useState<Cadet | null>(null);
  
  // Edit & Delete state management
  const [editingCadet, setEditingCadet] = useState<Cadet | null>(null);
  const [cadetToDelete, setCadetToDelete] = useState<Cadet | null>(null);

  // New Cadet Form state divided by Tabs: 1, 2, 3
  const [activeFormTab, setActiveFormTab] = useState<1 | 2 | 3>(1);

  // TAB 1: Basic Information
  const [kitNumber, setKitNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [cnicBForm, setCnicBForm] = useState('');
  const [bloodGroup, setBloodGroup] = useState('A+');
  const [photograph, setPhotograph] = useState('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80');
  const [entryYear, setEntryYear] = useState('2026');
  const [batch, setBatch] = useState('2026');
  const [language, setLanguage] = useState('Urdu');
  const [religion, setReligion] = useState('Islam');
  const [province, setProvince] = useState('Khyber Pakhtunkhwa (KP)');
  const [division, setDivision] = useState('Peshawar Division');
  const [district, setDistrict] = useState('Peshawar');
  const [classLevel, setClassLevel] = useState<ClassLevel>('8');
  const [section, setSection] = useState<SectionName>('A');
  const [entry, setEntry] = useState<string>('1st Entry');
  const [cadetStatus, setCadetStatus] = useState<'Active' | 'Dropped' | 'Left College' | 'Graduate'>('Active');
  const [enrollmentStatusTab, setEnrollmentStatusTab] = useState<'Enrolled' | 'Graduated' | 'Dropped/Left'>('Enrolled');

  const getOrdinalSuffix = (num: number) => {
    const j = num % 10, k = num % 100;
    if (j === 1 && k !== 11) return "st";
    if (j === 2 && k !== 12) return "nd";
    if (j === 3 && k !== 13) return "rd";
    return "th";
  };

  const batchOptions = Array.from({ length: 15 }, (_, i) => String(2022 + i));
  const entriesOptions = Array.from({ length: 30 }, (_, i) => `${i + 1}${getOrdinalSuffix(i + 1)} Entry`);
  const classesOptions: ClassLevel[] = ['8', '9', '10', '11', '12'];
  const sectionsOptions: SectionName[] = ['A', 'B', 'C'];
  const pakLanguages = [
    'Urdu',
    'Punjabi',
    'Pashto',
    'Sindhi',
    'Balochi',
    'Saraiki',
    'Hindko',
    'Brahui',
    'Kashmiri',
    'Shina',
    'Balti',
    'English'
  ];

  // Pakistan regions hierarchy getters/handlers
  const getProvinces = () => Object.keys(pakistanGeography);
  
  const getDivisionsForProvince = (prov: string) => {
    if (!prov || !pakistanGeography[prov]) return [];
    return Object.keys(pakistanGeography[prov]);
  };

  const getDistrictsForDivision = (prov: string, div: string) => {
    if (!prov || !pakistanGeography[prov] || !div || !pakistanGeography[prov][div]) return [];
    return pakistanGeography[prov][div];
  };

  const handleProvinceChange = (newProvince: string) => {
    setProvince(newProvince);
    const divisions = getDivisionsForProvince(newProvince);
    if (divisions.length > 0) {
      const firstDiv = divisions[0];
      setDivision(firstDiv);
      const districts = getDistrictsForDivision(newProvince, firstDiv);
      if (districts.length > 0) {
        setDistrict(districts[0]);
      } else {
        setDistrict('');
      }
    } else {
      setDivision('');
      setDistrict('');
    }
  };

  const handleDivisionChange = (newDivision: string) => {
    setDivision(newDivision);
    const districts = getDistrictsForDivision(province, newDivision);
    if (districts.length > 0) {
      setDistrict(districts[0]);
    } else {
      setDistrict('');
    }
  };

  const findProvinceForCadet = (cadet: Cadet): string => {
    if (cadet.province) return cadet.province;
    
    // Fallback: search for division or district in our geography database
    const divisionToFind = cadet.division;
    const districtToFind = cadet.district;
    
    for (const [prov, divisions] of Object.entries(pakistanGeography)) {
      if (divisionToFind && divisions[divisionToFind]) {
        return prov;
      }
      for (const [div, districts] of Object.entries(divisions)) {
        if (districtToFind && districts.includes(districtToFind)) {
          return prov;
        }
      }
    }
    return 'Khyber Pakhtunkhwa (KP)'; // Default fallback
  };
  const [permanentAddress, setPermanentAddress] = useState('');
  const [postalAddress, setPostalAddress] = useState('');

  // Built-in Camera simulation / capture controls
  const [webcamActive, setWebcamActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // TAB 2: Parent / Guardian
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [parentContact, setParentContact] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [caste, setCaste] = useState('');
  const [sector, setSector] = useState('');
  const [parentCnic, setParentCnic] = useState('');
  const [parentStatus, setParentStatus] = useState('Active');
  const [qualification, setQualification] = useState('');
  const [professionalStatus, setProfessionalStatus] = useState('');
  const [departmentName, setDepartmentName] = useState('');
  const [designation, setDesignation] = useState('');
  const [grade, setGrade] = useState('');
  const [officeNumber, setOfficeNumber] = useState('');

  // Additional Guardians (up to 3)
  const [guardiansList, setGuardiansList] = useState<Guardian[]>([]);
  const [gName, setGName] = useState('');
  const [gContact, setGContact] = useState('');
  const [gRelation, setGRelation] = useState('');

  // Visitor List (up to 3)
  const [visitorsList, setVisitorsList] = useState<Visitor[]>([]);
  const [vName, setVName] = useState('');
  const [vContact, setVContact] = useState('');
  const [vRelation, setVRelation] = useState('');

  // TAB 3: Family Financials
  const [monthlyIncome, setMonthlyIncome] = useState(150000);
  const [annualIncome, setAnnualIncome] = useState(1800000);
  const [familyExpenditires, setFamilyExpenditires] = useState(80000);
  const [accommodationType, setAccommodationType] = useState('Owned');
  const [earningDetails, setEarningDetails] = useState('');

  // Reset form states cleanly
  const clearFormStates = () => {
    setKitNumber('');
    setFullName('');
    setDob('');
    setCnicBForm('');
    setBloodGroup('A+');
    setPhotograph('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80');
    setEntryYear('2026');
    setBatch('2026');
    setLanguage('Urdu');
    setReligion('Islam');
    setProvince('Khyber Pakhtunkhwa (KP)');
    setDivision('Peshawar Division');
    setDistrict('Peshawar');
    setClassLevel('8');
    setSection('A');
    setEntry('1st Entry');
    setPermanentAddress('');
    setPostalAddress('');
    setFatherName('');
    setMotherName('');
    setParentContact('');
    setEmergencyContact('');
    setCaste('');
    setSector('');
    setParentCnic('');
    setParentStatus('Active');
    setQualification('');
    setProfessionalStatus('');
    setDepartmentName('');
    setDesignation('');
    setGrade('');
    setOfficeNumber('');
    setGuardiansList([]);
    setVisitorsList([]);
    setMonthlyIncome(150000);
    setAnnualIncome(1800000);
    setFamilyExpenditires(80000);
    setAccommodationType('Owned');
    setEarningDetails('');
    setCadetStatus('Active');
    setEditingCadet(null);
  };

  // Populate form with cadet details for editing
  const handleEditCadetClick = (cadet: Cadet) => {
    setEditingCadet(cadet);
    setKitNumber(cadet.kitNumber);
    setFullName(cadet.fullName);
    setDob(cadet.dateOfBirth);
    setCnicBForm(cadet.cnicBForm || '');
    setBloodGroup(cadet.bloodGroup || 'A+');
    setPhotograph(cadet.photograph || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80');
    setEntryYear(cadet.entryYear);
    const cleanBatch = cadet.batch ? (cadet.batch.match(/\d{4}/)?.[0] || '2026') : '2026';
    setBatch(cleanBatch);
    setLanguage(cadet.language || 'Urdu');
    setClassLevel(cadet.classLevel || '8');
    setSection(cadet.section || 'A');
    setEntry(cadet.entry || '1st Entry');
    setReligion(cadet.religion || 'Islam');
    setCadetStatus(cadet.status || 'Active');
    const inferredProvince = findProvinceForCadet(cadet);
    setProvince(inferredProvince);
    setDivision(cadet.division || '');
    setDistrict(cadet.district || '');
    setPermanentAddress(cadet.permanentAddress || '');
    setPostalAddress(cadet.postalAddress || '');
    if (cadet.parentInfo) {
      setFatherName(cadet.parentInfo.fatherName || '');
      setMotherName(cadet.parentInfo.motherName || '');
      setParentContact(cadet.parentInfo.contactInfo || '');
      setEmergencyContact(cadet.parentInfo.emergencyContact || '');
      setCaste(cadet.parentInfo.caste || '');
      setSector(cadet.parentInfo.sector || '');
      setParentCnic(cadet.parentInfo.cnicNumber || '');
      setParentStatus(cadet.parentInfo.status || 'Active');
      setQualification(cadet.parentInfo.qualification || '');
      setProfessionalStatus(cadet.parentInfo.professionalStatus || '');
      setDepartmentName(cadet.parentInfo.departmentName || '');
      setDesignation(cadet.parentInfo.designation || '');
      setGrade(cadet.parentInfo.grade || '');
      setOfficeNumber(cadet.parentInfo.officeNumber || '');
    }
    setGuardiansList(cadet.guardians || []);
    setVisitorsList(cadet.visitors || []);
    if (cadet.financials) {
      setMonthlyIncome(cadet.financials.monthlyIncome || 0);
      setAnnualIncome(cadet.financials.annualIncome || 0);
      setFamilyExpenditires(cadet.financials.familyExpenditures || 0);
      setAccommodationType(cadet.financials.typeOfAccommodation || 'Owned');
      setEarningDetails(cadet.financials.earningMembersDetails || '');
    }
    setShowAddForm(true);
    setActiveFormTab(1);
    setSelectedCadet(null); // Close inspect modal if open
  };

  // Delete handler helper
  const handleConfirmDelete = (cadetId: string) => {
    const cadet = cadets.find(c => c.id === cadetId);
    if (cadet) {
      setCadets(cadets.filter(c => c.id !== cadetId));
      setCadetToDelete(null);
      setSelectedCadet(null); // Close inspect modal if open
      alert(`Cadet ${cadet.fullName} (Kit #${cadet.kitNumber}) has been retired from GCC registry.`);
    }
  };

  // Filters
  const isFilterApplied = true;
  const filteredCadets = cadets.filter(c => {
    const matchesSearch = searchTerm.trim() === '' || 
                          c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.kitNumber.includes(searchTerm) || 
                          c.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.division.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (c.province && c.province.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesBatch = selectedBatch === 'All' || c.batch.includes(selectedBatch);
    
    let matchesStatus = false;
    if (enrollmentStatusTab === 'Enrolled') {
      matchesStatus = !c.status || c.status === 'Active';
    } else if (enrollmentStatusTab === 'Graduated') {
      matchesStatus = c.status === 'Graduate';
    } else if (enrollmentStatusTab === 'Dropped/Left') {
      matchesStatus = c.status === 'Dropped' || c.status === 'Left College' || c.status === 'Dropped/Left College';
    }
    return matchesSearch && matchesBatch && matchesStatus;
  });

  // Unique batches for filter helper
  const batches = ['All', ...new Set(cadets.map(c => c.batch.split(' - ')[0]))];

  // Camera capture simulation
  const startWebcam = async () => {
    try {
      setWebcamActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 300, height: 300 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.warn("Unable to access real webcam in sandbox back-up simulation. Loading premium placeholder avatars.", err);
      // Fallback: Generate custom avatar randomly
      const randSeed = Math.floor(Math.random() * 1000);
      setPhotograph(`https://picsum.photos/seed/${randSeed}/150/150`);
      setWebcamActive(false);
      alert("Real webcam couldn't be loaded (unsupported in standard iframe previews). Implemented high-fidelity cadet avatar generator instead!");
    }
  };

  const capturePhoto = () => {
    if (webcamActive && videoRef.current && canvasRef.current) {
      const c = canvasRef.current;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, 150, 150);
        const dataUrl = c.toDataURL('image/png');
        setPhotograph(dataUrl);
        
        // Stop the tracks
        const stream = videoRef.current.srcObject as MediaStream;
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        setWebcamActive(false);
      }
    }
  };

  // Guard additions
  const handleAddGuardian = () => {
    if (guardiansList.length >= 3) {
      alert("Only up to 3 guardians can be added.");
      return;
    }
    if (gName && gContact && gRelation) {
      setGuardiansList([...guardiansList, { name: gName, contactNumber: gContact, relation: gRelation }]);
      setGName('');
      setGContact('');
      setGRelation('');
    } else {
      alert("Please fill name, contact, and relation fields for the guardian.");
    }
  };

  // Visitor additions
  const handleAddVisitor = () => {
    if (visitorsList.length >= 3) {
      alert("Only up to 3 visitors can be registered.");
      return;
    }
    if (vName && vContact && vRelation) {
      setVisitorsList([...visitorsList, { name: vName, contactNumber: vContact, relation: vRelation }]);
      setVName('');
      setVContact('');
      setVRelation('');
    } else {
      alert("Please fill name, contact, and relation fields for the visitor.");
    }
  };

  // Submit complete 3-tab wizard (handles Add and Edit)
  const handleEnrollCadet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !kitNumber || !cnicBForm) {
      alert("Please complete core Cadet details: Kit Number, CNIC/B-Form, and Full Name.");
      return;
    }

    // Validation checks for Kit Number clashes
    if (editingCadet) {
      if (editingCadet.kitNumber !== kitNumber && cadets.find(c => c.kitNumber === kitNumber)) {
        alert(`Another cadet with Kit Number ${kitNumber} already exists in college registry.`);
        return;
      }
    } else {
      if (cadets.find(c => c.kitNumber === kitNumber)) {
        alert(`Cadet with Kit Number ${kitNumber} already exists in college registry.`);
        return;
      }
    }

    const parentData: ParentInfo = {
      fatherName: fatherName || "N/A",
      motherName: motherName || "N/A",
      contactInfo: parentContact || "N/A",
      emergencyContact: emergencyContact || "N/A",
      caste: caste || "N/A",
      sector: sector || "N/A",
      cnicNumber: parentCnic || "N/A",
      status: parentStatus,
      qualification: qualification || "N/A",
      professionalStatus: professionalStatus || "N/A",
      departmentName: departmentName || "N/A",
      designation: designation || "N/A",
      grade: grade || "N/A",
      officeNumber: officeNumber || "N/A"
    };

    const financialsData: FamilyFinancials = {
      monthlyIncome: Number(monthlyIncome),
      annualIncome: Number(annualIncome),
      familyExpenditures: Number(familyExpenditires),
      typeOfAccommodation: accommodationType,
      earningMembersDetails: earningDetails || "None stated"
    };

    if (editingCadet) {
      const updatedCadet: Cadet = {
        ...editingCadet,
        kitNumber,
        fullName,
        dateOfBirth: dob || "2009-01-01",
        cnicBForm,
        bloodGroup,
        photograph,
        entryYear,
        batch,
        language,
        religion,
        district,
        division,
        province,
        permanentAddress,
        postalAddress,
        parentInfo: parentData,
        guardians: guardiansList,
        visitors: visitorsList,
        financials: financialsData,
        classLevel,
        section,
        entry,
        status: cadetStatus
      };

      setCadets(cadets.map(c => c.id === editingCadet.id ? updatedCadet : c));
      setShowAddForm(false);
      clearFormStates();
      alert(`Cadet portfolio for ${fullName} (Kit #${kitNumber}) has been updated successfully!`);
    } else {
      const newCadet: Cadet = {
        id: `CC-${entryYear}-${kitNumber}`,
        kitNumber,
        fullName,
        dateOfBirth: dob || "2009-01-01",
        cnicBForm,
        bloodGroup,
        photograph,
        entryYear,
        batch,
        language,
        religion,
        district,
        division,
        province,
        permanentAddress,
        postalAddress,
        parentInfo: parentData,
        guardians: guardiansList,
        visitors: visitorsList,
        financials: financialsData,
        classLevel,
        section,
        entry,
        status: cadetStatus
      };

      setCadets([...cadets, newCadet]);
      setShowAddForm(false);
      clearFormStates();
      alert(`Cadet ${fullName} holds Kit #${kitNumber} is successfully enrolled into Girls Cadet College!`);
    }
  };

  return (
    <div className="space-y-6" id="cadet-management-wing">
      {/* Header and Filter utilities */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-neutral-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-900 rounded-xl">
            <Users size={22} />
          </div>
          <div>
            <h2 className="text-xl font-sans font-bold text-neutral-800">Cadet Management</h2>
            <p className="text-xs text-neutral-500">Manage, search, and enroll military-cadet basic portfolios</p>
          </div>
        </div>

        {activeRole === 'Admin' && !showAddForm && (
          <button 
            id="btn-show-add-cadet-form"
            onClick={() => setShowAddForm(true)}
            className="w-full sm:w-auto bg-indigo-900 text-white hover:bg-indigo-950 font-bold px-4 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition"
          >
            <Plus size={18} /> Enroll New Cadet
          </button>
        )}
      </div>

      {showAddForm ? (
        /* Dynamic 3-Tab Cadet enrollment Form Wizard */
        <div id="enrollment-wizard-form" className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden animate-fade-in">
          <div className="bg-neutral-50 p-4 border-b border-neutral-100 flex justify-between items-center">
            <span className="font-semibold text-neutral-800 font-sans text-sm tracking-wide uppercase">
              {editingCadet ? `Edit Cadet: Kit ${editingCadet.kitNumber}` : 'Cadet Admission Wizard'}
            </span>
            <button 
              id="btn-close-wizard"
              onClick={() => {
                clearFormStates();
                setShowAddForm(false);
              }} 
              className="text-neutral-400 hover:text-neutral-600 p-1"
            >
              <X size={20} />
            </button>
          </div>

          {/* Wizard Tabs Navigation Header */}
          <div className="flex border-b border-neutral-100 bg-neutral-50/50">
            <button 
              id="wizard-tab-1"
              type="button"
              onClick={() => setActiveFormTab(1)}
              className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider border-b-2 transition ${activeFormTab === 1 ? 'border-indigo-700 text-indigo-950 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              1. Basic Information
            </button>
            <button 
              id="wizard-tab-2"
              type="button"
              onClick={() => setActiveFormTab(2)}
              className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider border-b-2 transition ${activeFormTab === 2 ? 'border-indigo-700 text-indigo-950 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              2. Parents & Guardians
            </button>
            <button 
              id="wizard-tab-3"
              type="button"
              onClick={() => setActiveFormTab(3)}
              className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider border-b-2 transition ${activeFormTab === 3 ? 'border-indigo-700 text-indigo-950 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              3. Family Financial Info
            </button>
          </div>

          <form onSubmit={handleEnrollCadet} className="p-6 space-y-6">
            
            {/* TAB 1: BASIC DETAILS */}
            {activeFormTab === 1 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Visual Portrait update block - camera option */}
                  <div className="md:col-span-1 flex flex-col items-center justify-center p-4 bg-neutral-50 rounded-xl border border-neutral-150 space-y-4">
                    <span className="text-xs font-bold text-neutral-600 uppercase font-sans tracking-wide">Cadet Portrait Photograph</span>
                    <div className="relative w-36 h-36 bg-neutral-200 rounded-xl overflow-hidden shadow-inner border-2 border-dashed border-neutral-300 flex items-center justify-center">
                      {webcamActive ? (
                        <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" />
                      ) : (
                        <img src={photograph} alt="Preview" className="w-full h-full object-cover" />
                      )}
                    </div>
                    
                    <div className="flex flex-col w-full gap-2">
                      {webcamActive ? (
                        <button 
                          id="btn-camera-capture"
                          type="button" 
                          onClick={capturePhoto}
                          className="w-full py-1.5 px-3 text-xs bg-indigo-700 text-white font-bold rounded-lg hover:bg-indigo-800 transition flex items-center justify-center gap-1"
                        >
                          <Check size={14} /> Freeze Capture
                        </button>
                      ) : (
                        <button 
                          id="btn-camera-activate"
                          type="button" 
                          onClick={startWebcam}
                          className="w-full py-1.5 px-3 text-xs bg-indigo-50 text-indigo-700 font-bold rounded-lg hover:bg-indigo-100 transition flex items-center justify-center gap-1 border border-indigo-200"
                        >
                          <Camera size={14} /> Capture via Front Camera
                        </button>
                      )}
                      <label className="w-full text-center py-1.5 px-3 text-xs bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-medium rounded-lg cursor-pointer transition border border-neutral-300">
                        <Upload size={14} className="inline mr-1" /> Choose Image File
                        <input 
                          type="file" 
                          className="hidden" 
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              const r = new FileReader();
                              r.onload = () => setPhotograph(r.result as string);
                              r.readAsDataURL(e.target.files[0]);
                            }
                          }}
                        />
                      </label>
                    </div>
                    <canvas ref={canvasRef} className="hidden" width={150} height={150} />
                  </div>

                  {/* Text Basic fields */}
                  <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Kit Number *</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="e.g. 402 or 521"
                        value={kitNumber}
                        onChange={(e) => setKitNumber(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Full Name *</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Enter Cadet Full Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Date of Birth</label>
                      <input 
                        type="date" 
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">CNIC / B-Form Number *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="37405-XXXXXXX-X"
                        value={cnicBForm}
                        onChange={(e) => setCnicBForm(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Blood Group</label>
                      <select 
                        value={bloodGroup}
                        onChange={(e) => setBloodGroup(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        {['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'].map(bg => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Admission Entry Year</label>
                      <input 
                        type="number" 
                        value={entryYear}
                        onChange={(e) => setEntryYear(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Batch *</label>
                      <select 
                        value={batch}
                        onChange={(e) => setBatch(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        {batchOptions.map(bo => (
                          <option key={bo} value={bo}>{bo}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Entry *</label>
                      <select 
                        value={entry}
                        onChange={(e) => setEntry(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        {entriesOptions.map(eo => (
                          <option key={eo} value={eo}>{eo}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Class *</label>
                      <select 
                        value={classLevel}
                        onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        {classesOptions.map(cl => (
                          <option key={cl} value={cl}>Class {cl}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Section *</label>
                      <select 
                        value={section}
                        onChange={(e) => setSection(e.target.value as SectionName)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        {sectionsOptions.map(sn => (
                          <option key={sn} value={sn}>Section {sn}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Enrollment Status *</label>
                      <select 
                        value={cadetStatus}
                        onChange={(e) => setCadetStatus(e.target.value as any)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold text-indigo-900"
                      >
                        <option value="Active">🟢 Active / Enrolled</option>
                        <option value="Graduate">🎓 Graduate</option>
                        <option value="Dropped">🔴 Dropped</option>
                        <option value="Left College">🚫 Left College</option>
                        <option value="Dropped/Left College">🚫 Dropped/Left College</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Language *</label>
                      <select 
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        {pakLanguages.map(lang => (
                          <option key={lang} value={lang}>{lang}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Religion</label>
                    <input 
                      type="text" 
                      value={religion}
                      onChange={(e) => setReligion(e.target.value)}
                      className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Province *</label>
                    <select 
                      value={province}
                      onChange={(e) => handleProvinceChange(e.target.value)}
                      className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {getProvinces().map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Division *</label>
                    <select 
                      value={division}
                      onChange={(e) => handleDivisionChange(e.target.value)}
                      className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {getDivisionsForProvince(province).map(divName => (
                        <option key={divName} value={divName}>{divName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">District *</label>
                    <select 
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {getDistrictsForDivision(province, division).map(distName => (
                        <option key={distName} value={distName}>{distName}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Permanent Address</label>
                    <textarea 
                      value={permanentAddress}
                      onChange={(e) => setPermanentAddress(e.target.value)}
                      rows={2}
                      className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Postal Address</label>
                    <textarea 
                      value={postalAddress}
                      onChange={(e) => setPostalAddress(e.target.value)}
                      rows={2}
                      className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-50 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button 
                    id="btn-next-tab-2"
                    type="button" 
                    onClick={() => setActiveFormTab(2)}
                    className="bg-indigo-900 hover:bg-indigo-950 text-white text-sm px-6 py-2.5 rounded-xl transition font-medium"
                  >
                    Proceed to Parent Details &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: PARENTS & GUARDIANS DETAILS */}
            {activeFormTab === 2 && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-150">
                  <h3 className="text-sm font-bold text-neutral-800 mb-3 flex items-center gap-1.5 border-b pb-1.5">
                    <UserCheck size={16} className="text-indigo-700" /> Basic Parents Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Father's Name</label>
                      <input 
                        type="text" 
                        value={fatherName}
                        onChange={(e) => setFatherName(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-55"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Mother's Name</label>
                      <input 
                        type="text" 
                        value={motherName}
                        onChange={(e) => setMotherName(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-55"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Contact Information</label>
                      <input 
                        type="text" 
                        value={parentContact}
                        placeholder="+92 3XX XXXXXXX"
                        onChange={(e) => setParentContact(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Emergency Contact Number</label>
                      <input 
                        type="text" 
                        value={emergencyContact}
                        onChange={(e) => setEmergencyContact(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Caste / Tribe</label>
                      <input 
                        type="text" 
                        value={caste}
                        onChange={(e) => setCaste(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Sector (e.g. Army, Gov, Private)</label>
                      <input 
                        type="text" 
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Parent CNIC Number</label>
                      <input 
                        type="text" 
                        value={parentCnic}
                        placeholder="XXXXX-XXXXXXX-X"
                        onChange={(e) => setParentCnic(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Father status</label>
                      <select 
                        value={parentStatus}
                        onChange={(e) => setParentStatus(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      >
                        <option value="Active">Active Duty / Earning</option>
                        <option value="Retired">Retired</option>
                        <option value="Deceased">Deceased</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Qualification</label>
                      <input 
                        type="text" 
                        value={qualification}
                        onChange={(e) => setQualification(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Professional Status / Job Description</label>
                      <input 
                        type="text" 
                        value={professionalStatus}
                        onChange={(e) => setProfessionalStatus(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Department Name</label>
                      <input 
                        type="text" 
                        value={departmentName}
                        onChange={(e) => setDepartmentName(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Designation</label>
                      <input 
                        type="text" 
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Grade (BPS Scale or rank)</label>
                      <input 
                        type="text" 
                        value={grade}
                        placeholder="Grade 18, Major, Colonel, BPS-19"
                        onChange={(e) => setGrade(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Office Number</label>
                      <input 
                        type="text" 
                        value={officeNumber}
                        onChange={(e) => setOfficeNumber(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Additional Guardians and Visitors section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Additional Guardians list - MAX 3 */}
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-150 space-y-3">
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">Additional Guardians (Up to 3)</span>
                      <span className="text-xs bg-neutral-200 text-neutral-700 px-2 py-0.5 rounded font-mono">{guardiansList.length}/3</span>
                    </div>

                    <div className="space-y-2">
                      {guardiansList.map((g, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs p-2 bg-white rounded border border-neutral-150">
                          <div>
                            <span className="font-bold">{g.name}</span> ({g.relation})
                            <p className="text-neutral-500">{g.contactNumber}</p>
                          </div>
                          <button 
                            type="button" 
                            onClick={() => setGuardiansList(guardiansList.filter((_, i) => i !== idx))}
                            className="text-red-600 hover:text-red-800 p-1"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>

                    {guardiansList.length < 3 ? (
                      <div className="space-y-2 pt-2 border-t border-dashed border-neutral-200">
                        <div className="grid grid-cols-3 gap-2">
                          <input 
                            type="text" 
                            placeholder="Name" 
                            value={gName}
                            onChange={(e) => setGName(e.target.value)}
                            className="bg-white border rounded text-xs p-1.5 col-span-1"
                          />
                          <input 
                            type="text" 
                            placeholder="Contact" 
                            value={gContact}
                            onChange={(e) => setGContact(e.target.value)}
                            className="bg-white border rounded text-xs p-1.5 col-span-1"
                          />
                          <input 
                            type="text" 
                            placeholder="Relation" 
                            value={gRelation}
                            onChange={(e) => setGRelation(e.target.value)}
                            className="bg-white border rounded text-xs p-1.5 col-span-1"
                          />
                        </div>
                        <button 
                          type="button" 
                          onClick={handleAddGuardian}
                          className="w-full py-1 text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded flex items-center justify-center gap-1 border border-indigo-200"
                        >
                          <PlusCircle size={12} /> Add Ancillary Guardian
                        </button>
                      </div>
                    ) : (
                      <p className="text-[11px] text-neutral-400 italic text-center">Guardian limit reached (max 3 allowed)</p>
                    )}
                  </div>

                  {/* Registered Visitor list - MAX 3 */}
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-150 space-y-3">
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">Registered Visitors (Up to 3)</span>
                      <span className="text-xs bg-neutral-200 text-neutral-700 px-2 py-0.5 rounded font-mono">{visitorsList.length}/3</span>
                    </div>

                    <div className="space-y-2">
                      {visitorsList.map((v, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs p-2 bg-white rounded border border-neutral-150">
                          <div>
                            <span className="font-bold">{v.name}</span> ({v.relation})
                            <p className="text-neutral-500">{v.contactNumber}</p>
                          </div>
                          <button 
                            type="button" 
                            onClick={() => setVisitorsList(visitorsList.filter((_, i) => i !== idx))}
                            className="text-red-600 hover:text-red-800 p-1"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>

                    {visitorsList.length < 3 ? (
                      <div className="space-y-2 pt-2 border-t border-dashed border-neutral-200">
                        <div className="grid grid-cols-3 gap-2">
                          <input 
                            type="text" 
                            placeholder="Visitor Name" 
                            value={vName}
                            onChange={(e) => setVName(e.target.value)}
                            className="bg-white border rounded text-xs p-1.5 col-span-1"
                          />
                          <input 
                            type="text" 
                            placeholder="Contact" 
                            value={vContact}
                            onChange={(e) => setVContact(e.target.value)}
                            className="bg-white border rounded text-xs p-1.5 col-span-1"
                          />
                          <input 
                            type="text" 
                            placeholder="Relation" 
                            value={vRelation}
                            onChange={(e) => setVRelation(e.target.value)}
                            className="bg-white border rounded text-xs p-1.5 col-span-1"
                          />
                        </div>
                        <button 
                          type="button" 
                          onClick={handleAddVisitor}
                          className="w-full py-1 text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded flex items-center justify-center gap-1 border border-indigo-200"
                        >
                          <PlusCircle size={12} /> Add Registered Visitor
                        </button>
                      </div>
                    ) : (
                      <p className="text-[11px] text-neutral-400 italic text-center">Visitor spots filled (max 3 allowed)</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-between pt-4 border-t">
                  <button 
                    id="btn-prev-tab-1"
                    type="button" 
                    onClick={() => setActiveFormTab(1)}
                    className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-sm px-5 py-2.5 rounded-xl font-medium"
                  >
                    Back to Basic Info
                  </button>
                  <button 
                    id="btn-next-tab-3"
                    type="button" 
                    onClick={() => setActiveFormTab(3)}
                    className="bg-indigo-900 hover:bg-indigo-950 text-white text-sm px-6 py-2.5 rounded-xl transition font-medium"
                  >
                    Proceed to Financial details &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: FAMILY FINANCIAL INFO */}
            {activeFormTab === 3 && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-neutral-50 p-5 rounded-xl border border-neutral-150 space-y-4">
                  <h3 className="text-sm font-bold text-neutral-800 flex items-center gap-2 border-b pb-2">
                    <CreditCard size={16} className="text-indigo-700" /> Confidential Family Economy Registry
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Monthly Earned Income (PKR)</label>
                      <input 
                        type="number" 
                        value={monthlyIncome}
                        onChange={(e) => {
                          setMonthlyIncome(Number(e.target.value));
                          setAnnualIncome(Number(e.target.value) * 12);
                        }}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Calculated Annual Income (PKR)</label>
                      <input 
                        type="number" 
                        value={annualIncome}
                        onChange={(e) => setAnnualIncome(Number(e.target.value))}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-neutral-100"
                        disabled
                      />
                      <p className="text-[10px] text-neutral-400 mt-1">Automatically computed from monthly inputs.</p>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Estimated Monthly Expenditures</label>
                      <input 
                        type="number" 
                        value={familyExpenditires}
                        onChange={(e) => setFamilyExpenditires(Number(e.target.value))}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Housing / Residence Structure</label>
                      <select 
                        value={accommodationType}
                        onChange={(e) => setAccommodationType(e.target.value)}
                        className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-white"
                      >
                        <option value="Owned House">Owned House / Villa</option>
                        <option value="Government Quarter">Government Provided Accommodation</option>
                        <option value="Rented Villa">Rented House / Flat</option>
                        <option value="Ancestral Haveli">Family Ancestral Estate</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Details of Earning Family Members</label>
                    <textarea 
                      value={earningDetails}
                      placeholder="e.g. Father, Senior Officer and Mother runs a private clinic."
                      onChange={(e) => setEarningDetails(e.target.value)}
                      rows={3}
                      className="w-full border border-neutral-200 p-2.5 rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-4 border-t">
                  <button 
                    id="btn-prev-tab-2-conf"
                    type="button" 
                    onClick={() => setActiveFormTab(2)}
                    className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-sm px-5 py-2.5 rounded-xl font-medium"
                  >
                    Back to Parents / Guardians
                  </button>
                  <button 
                    id="btn-submit-enrollment"
                    type="submit" 
                    className="bg-indigo-900 hover:bg-indigo-950 text-white text-sm px-8 py-2.5 rounded-xl transition font-bold"
                  >
                    {editingCadet ? 'Save & Update Cadet Portfolio' : 'Verify & Finalize Enrollment'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      ) : (
        /* Regular Cadets List and Search Directory with comprehensive Cadet layout */
        <div className="space-y-4">
          {/* Enrollment Status Filter Tabs */}
          <div className="flex border-b border-neutral-150 bg-white p-2 rounded-xl border border-neutral-100 shadow-xs flex-wrap gap-1">
            <button 
              type="button"
              onClick={() => setEnrollmentStatusTab('Enrolled')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition ${enrollmentStatusTab === 'Enrolled' ? 'bg-indigo-50 text-indigo-900 font-black ring-1 ring-indigo-200' : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'}`}
            >
              🟢 Currently Enrolled ({cadets.filter(c => !c.status || c.status === 'Active').length})
            </button>
            <button 
              type="button"
              onClick={() => setEnrollmentStatusTab('Graduated')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition ${enrollmentStatusTab === 'Graduated' ? 'bg-amber-50 text-amber-900 font-black ring-1 ring-amber-200' : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'}`}
            >
              🎓 Graduated Alumni ({cadets.filter(c => c.status === 'Graduate').length})
            </button>
            <button 
              type="button"
              onClick={() => setEnrollmentStatusTab('Dropped/Left')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition ${enrollmentStatusTab === 'Dropped/Left' ? 'bg-rose-50 text-rose-900 font-black ring-1 ring-rose-200' : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'}`}
            >
              🔴 Dropped / Left ({cadets.filter(c => c.status === 'Dropped' || c.status === 'Left College').length})
            </button>
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3.5 text-neutral-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search cadets by full name, kit number, or home district, province..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-200 pl-10 pr-4 py-3 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 shadow-sm"
              />
            </div>
            <div className="w-full md:w-56">
              <select 
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="w-full bg-white border border-slate-200 p-3 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-indigo-600 shadow-sm"
              >
                {batches.map(b => (
                  <option key={b} value={b}>{b === 'All' ? 'All Batches' : b}</option>
                ))}
              </select>
            </div>
          </div>

          <div id="cadets-table" className="bg-white rounded-xl border border-neutral-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-100 text-xs font-mono text-neutral-500 uppercase">
                    <th className="py-3 px-4">Kit Card / Portrait</th>
                    <th className="py-3 px-4">Cadet Name</th>
                    <th className="py-3 px-4">Registration Batch</th>
                    <th className="py-3 px-4">Ancestral District</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm">
                  {filteredCadets.length > 0 ? (
                    filteredCadets.map(cadet => (
                      <tr key={cadet.id} className="hover:bg-neutral-50/50 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img 
                              src={cadet.photograph} 
                              alt="Cadet Portrait" 
                              className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-105 ring-indigo-100 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <span className="bg-indigo-50 text-indigo-900 font-mono text-xs font-bold px-2 py-0.5 rounded border border-indigo-150 border-indigo-100">
                                Kit {cadet.kitNumber}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div>
                            <button
                              onClick={() => onCadetClick && onCadetClick(cadet.kitNumber)}
                              className="font-bold text-indigo-600 hover:text-indigo-850 hover:underline text-left cursor-pointer transition duration-150"
                              title="Click to view full Student Overview"
                            >
                              {cadet.fullName}
                            </button>
                            {cadet.status && cadet.status !== 'Active' && (
                              <span className={`inline-block ml-2 text-[10px] px-1.5 py-0.5 font-bold rounded-sm uppercase tracking-wider font-mono ${
                                cadet.status === 'Graduate' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                                cadet.status === 'Dropped' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                                'bg-neutral-100 text-neutral-800 border border-neutral-200'
                              }`}>
                                {cadet.status}
                              </span>
                            )}
                            <p className="text-xs text-neutral-500 font-mono mt-0.5">B-Form: {cadet.cnicBForm}</p>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-xs text-neutral-700">
                            <p>{cadet.batch}</p>
                            <p className="text-neutral-400 font-mono">Session: {cadet.entryYear}</p>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-neutral-600">
                          <p className="flex items-center gap-1">
                            <MapPin size={12} className="text-neutral-400 shrink-0" />
                            {cadet.district}, {cadet.division}{cadet.province ? `, ${cadet.province}` : ''}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex gap-1.5 justify-end">
                            <button 
                              id={`btn-view-profile-${cadet.kitNumber}`}
                              onClick={() => setSelectedCadet(cadet)}
                              className="text-xs font-bold text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg transition flex items-center gap-1"
                              title="Inspection Sheet / View Details"
                            >
                              <FileText size={12} /> Inspect
                            </button>
                            {(activeRole === 'Admin' || activeRole === 'Teacher') && (
                              <button 
                                id={`btn-edit-profile-${cadet.kitNumber}`}
                                onClick={() => handleEditCadetClick(cadet)}
                                className="text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 border border-amber-200"
                                title="Edit Cadet Portfolio"
                              >
                                <Edit size={12} /> Edit
                              </button>
                            )}
                            {activeRole === 'Admin' && (
                              <button 
                                id={`btn-delete-profile-${cadet.kitNumber}`}
                                onClick={() => setCadetToDelete(cadet)}
                                className="text-xs font-bold text-rose-800 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 border border-rose-200"
                                title="Delete Cadet Portfolio"
                              >
                                <Trash2 size={12} /> Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-neutral-450 text-xs">
                        {!isFilterApplied ? (
                          <div className="flex flex-col items-center justify-center space-y-2 py-6">
                            <span className="text-sm font-bold text-slate-700">No data displayed by default</span>
                            <span className="text-slate-400 max-w-md">Please enter a search term or select a batch filter above to load cadet records.</span>
                          </div>
                        ) : (
                          <span className="italic">No cadets found matching search criteria.</span>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL / BOTTOM SHEET: Detailed Cadet regimental inspection sheet */}
      {selectedCadet && (
        <div id="inspector-sheet-modal" className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="bg-neutral-900 text-white p-5 rounded-t-2xl flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-400">Military Cadet Personal Record</span>
                <h3 className="text-xl font-sans font-bold flex items-center gap-2">
                  Kit {selectedCadet.kitNumber} &mdash; {selectedCadet.fullName}
                </h3>
              </div>
              <button 
                id="btn-close-inspector-modal"
                onClick={() => setSelectedCadet(null)} 
                className="text-white/60 hover:text-white p-1 rounded-full hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Profile card summary */}
              <div className="flex flex-col md:flex-row gap-6 border-b border-neutral-100 pb-6">
                <img 
                  src={selectedCadet.photograph} 
                  alt="Cadet Snapshot" 
                  className="w-32 h-32 rounded-xl object-cover border border-neutral-200 self-center"
                  referrerPolicy="no-referrer"
                />
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-4 gap-x-6 flex-1 text-sm">
                  <div>
                    <p className="text-xs font-mono text-neutral-400 uppercase">General Batch</p>
                    <p className="font-semibold text-neutral-800">{selectedCadet.batch}</p>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-neutral-400 uppercase">B-Form / CNIC</p>
                    <p className="font-bold text-neutral-800">{selectedCadet.cnicBForm}</p>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-neutral-400 uppercase">Blood Group</p>
                    <p className="font-bold text-red-600">{selectedCadet.bloodGroup}</p>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-neutral-400 uppercase">District, Division & Province</p>
                    <p className="text-neutral-800">{selectedCadet.district} ({selectedCadet.division}){selectedCadet.province ? `, ${selectedCadet.province}` : ''}</p>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-neutral-400 uppercase">Date of Birth</p>
                    <p className="text-neutral-800">{selectedCadet.dateOfBirth}</p>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-neutral-400 uppercase">Languages Spoken</p>
                    <p className="text-neutral-800">{selectedCadet.language}</p>
                  </div>
                  <div className="sm:col-span-3">
                    <p className="text-xs font-mono text-neutral-400 uppercase">Permanent Base Address</p>
                    <p className="text-neutral-700">{selectedCadet.permanentAddress || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Parents & Guardians list */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-indigo-900 uppercase tracking-widest border-b pb-1">
                  1. Parents & Family Guardian Records
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                    <p className="font-bold text-neutral-500 mb-1">Father's Info</p>
                    <p className="font-semibold text-neutral-800 text-sm">{selectedCadet.parentInfo.fatherName}</p>
                    <p className="text-neutral-550">CNIC: {selectedCadet.parentInfo.cnicNumber}</p>
                    <p className="text-neutral-550">Contact: {selectedCadet.parentInfo.contactInfo}</p>
                  </div>
                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                    <p className="font-bold text-neutral-500 mb-1">Occupation & Sector</p>
                    <p className="text-neutral-800 font-semibold">{selectedCadet.parentInfo.professionalStatus}</p>
                    <p className="text-neutral-550">{selectedCadet.parentInfo.departmentName} - {selectedCadet.parentInfo.designation}</p>
                    <p className="text-neutral-550">BPS Rank/Grade: {selectedCadet.parentInfo.grade || 'N/A'}</p>
                  </div>
                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                    <p className="font-bold text-neutral-500 mb-1">Maternal & Emergency contact</p>
                    <p className="text-neutral-800 font-semibold">Mother: {selectedCadet.parentInfo.motherName}</p>
                    <p className="text-neutral-550">Emergency Key: {selectedCadet.parentInfo.emergencyContact}</p>
                    <p className="text-neutral-550">Office Landline: {selectedCadet.parentInfo.officeNumber || 'N/A'}</p>
                  </div>
                </div>

                {/* Guardians list & Visitors list */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-neutral-550 uppercase">Authorized Guardians List</p>
                    {selectedCadet.guardians && selectedCadet.guardians.length > 0 ? (
                      selectedCadet.guardians.map((g, idx) => (
                        <div key={idx} className="bg-neutral-50/50 p-2 rounded text-xs border border-neutral-100">
                          <span className="font-bold text-neutral-800">{g.name}</span> ({g.relation}) &mdash; <span className="text-neutral-600">{g.contactNumber}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-neutral-400 text-xs italic">No secondary family guardians recorded.</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-neutral-550 uppercase">Authorized Visitor Roster</p>
                    {selectedCadet.visitors && selectedCadet.visitors.length > 0 ? (
                      selectedCadet.visitors.map((v, idx) => (
                        <div key={idx} className="bg-neutral-50/50 p-2 rounded text-xs border border-neutral-100">
                          <span className="font-bold text-neutral-800">{v.name}</span> ({v.relation}) &mdash; <span className="text-neutral-600">{v.contactNumber}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-neutral-400 text-xs italic">No visitors listed for outing pickups.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Financial audit section */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-indigo-900 uppercase tracking-widest border-b pb-1">
                  2. Family Financial Registry
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                    <span className="text-neutral-500 font-medium">Monthly Earned Income</span>
                    <p className="text-base font-bold text-slate-800">PKR {selectedCadet.financials.monthlyIncome.toLocaleString()}</p>
                  </div>
                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                    <span className="text-neutral-500 font-medium">Annualized Aggregate</span>
                    <p className="text-base font-bold text-slate-800">PKR {selectedCadet.financials.annualIncome.toLocaleString()}</p>
                  </div>
                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                    <span className="text-neutral-500 font-medium">Accommodation Type</span>
                    <p className="text-sm font-semibold text-slate-800">{selectedCadet.financials.typeOfAccommodation}</p>
                  </div>
                </div>
                <div className="bg-neutral-50/60 p-3 rounded-lg border border-neutral-100 text-xs">
                  <span className="font-bold text-neutral-700 block">Earning Members & Backing Details:</span>
                  <p className="text-neutral-600 mt-1">{selectedCadet.financials.earningMembersDetails}</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-neutral-50 p-4 border-t flex flex-wrap justify-between items-center gap-3">
              <div className="flex gap-2">
                {(activeRole === 'Admin' || activeRole === 'Teacher') && (
                  <button 
                    id="btn-inspect-edit-cadet"
                    onClick={() => handleEditCadetClick(selectedCadet)}
                    className="text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-4 py-2 rounded-xl transition flex items-center gap-1"
                  >
                    <Edit size={14} /> Edit Portfolio
                  </button>
                )}
                {activeRole === 'Admin' && (
                  <button 
                    id="btn-inspect-delete-cadet"
                    onClick={() => setCadetToDelete(selectedCadet)}
                    className="text-xs font-bold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-4 py-2 rounded-xl transition flex items-center gap-1"
                  >
                    <Trash2 size={14} /> Retire Cadet
                  </button>
                )}
              </div>
              <button 
                id="btn-close-bottom-inspector"
                onClick={() => setSelectedCadet(null)}
                className="bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-xs font-bold px-4 py-2 rounded-xl transition Magnet"
              >
                Close Register
              </button>
            </div>
          </div>
        </div>
      )}
      {/* CONFIRMATION DIALOG: Delete Cadet portfolio */}
      {cadetToDelete && (
        <div id="delete-confirmation-dialog" className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[60] animate-fade-in">
          <div className="bg-white rounded-2xl border border-neutral-150 shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-sans font-extrabold text-[#111] flex items-center gap-2">
              <BadgeAlert className="text-rose-600" size={22} /> Confirm Portfolio Retirement
            </h3>
            <p className="text-sm text-neutral-600">
              Are you sure you want to retire <strong>{cadetToDelete.fullName}</strong> (Kit #{cadetToDelete.kitNumber}) from the Girls Cadet College regimental registry?
            </p>
            <div className="bg-rose-50 text-rose-800 p-3.5 rounded-xl text-xs border border-rose-150 space-y-1">
              <span className="font-bold">⚠️ Irreversible Warning:</span>
              <p>Retiring this cadet will remove their personal records, parent information, family financial logs, and active credentials immediately.</p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button 
                id="btn-delete-cancel"
                onClick={() => setCadetToDelete(null)}
                className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold px-4 py-2.5 rounded-xl transition"
              >
                Cancel
              </button>
              <button 
                id="btn-delete-confirm"
                onClick={() => handleConfirmDelete(cadetToDelete.id)}
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition shadow-xs"
              >
                Yes, Retire Cadet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
