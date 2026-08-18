export type UserRole = 'Admin' | 'Principal' | 'Teacher' | 'House Master' | 'Adjutant' | 'Administration Office' | 'Chief Security Officer (CSO)' | 'Gate Clearance' | 'Director of Studies (DoS)' | 'Section Head' | 'College Administration Office' | 'Faculty/ Teacher' | 'Librarian';

export interface ModulePermission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
  export: boolean;
  subModules: Record<string, boolean>;
}

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean; // True = Allow Access, False = Deny Access
  permissions: {
    dashboard: boolean;
    cadets: boolean;
    academics: boolean;
    health: boolean;
    hostel: boolean;
    discipline: boolean;
    staff: boolean;
    courseAllocation: boolean;
    materialDistribution: boolean;
    checkInCheckOut: boolean;
    timetable: boolean;
    reports: boolean;
    facultyDuties: boolean;
    libraryManagement: boolean;
  };
  detailedPermissions?: Record<string, ModulePermission>;
}

export interface Guardian {
  name: string;
  contactNumber: string;
  relation: string;
}

export interface Visitor {
  name: string;
  contactNumber: string;
  relation: string;
}

export interface FamilyFinancials {
  monthlyIncome: number;
  annualIncome: number;
  familyExpenditures: number;
  typeOfAccommodation: string;
  earningMembersDetails: string;
}

export interface ParentInfo {
  fatherName: string;
  motherName: string;
  contactInfo: string;
  emergencyContact: string;
  caste: string;
  sector: string;
  cnicNumber: string;
  status: string; // Active, Deceased, Retired, etc.
  qualification: string;
  professionalStatus: string;
  departmentName: string;
  designation: string;
  grade: string;
  officeNumber: string;
}

export interface Cadet {
  id: string; // Kit Number
  kitNumber: string; // Kit number as identifier
  fullName: string;
  dateOfBirth: string;
  cnicBForm: string;
  bloodGroup: string;
  photograph: string; // Data URL or placeholder
  entryYear: string;
  batch: string; // e.g. "12th Batch - Sher Dil"
  language: string;
  religion: string;
  district: string;
  division: string;
  province?: string;
  permanentAddress: string;
  postalAddress: string;
  classLevel?: ClassLevel;
  section?: SectionName;
  house?: string;
  roomNo?: string;
  bedNo?: string;
  entry?: string;
  status?: string;
  
  // Tab 2 Details
  parentInfo: ParentInfo;
  guardians: Guardian[]; // Up to 3
  visitors: Visitor[]; // Up to 3
  
  // Tab 3 Details
  financials: FamilyFinancials;
}

export type ClassLevel = '8' | '9' | '10' | '11' | '12';
export type SectionName = 'A' | 'B' | 'C';

export type ExamType = 'CP1' | 'CP2' | 'Midterm Examination' | 'Pre-Board Examination';

export interface ExamSchedule {
  id: string;
  examType: ExamType;
  classLevel: ClassLevel;
  subject: string;
  date: string;
  time: string;
  location: string;
}

export interface SubjectMarks {
  subject: string;
  obtainedMarks: number;
  totalMarks: number;
  remarks: string;
}

export interface CadetMarks {
  id: string;
  kitNumber: string;
  examType: ExamType;
  academicYear: string;
  classLevel: ClassLevel;
  section: SectionName;
  subjects: { [subjectName: string]: SubjectMarks }; // key: e.g. "Mathematics" -> stats
}

export interface HealthRecord {
  id: string;
  kitNumber: string;
  medicalHistory: string;
  lastCheckupDate: string;
  vaccinations: string[];
  allergies: string[];
  medicalConditions: string[];
  currentTreatment: string;
}

export interface GrowthRecord {
  year: number; // e.g., 2024, 2025
  weightKg: number;
  heightCm: number;
  photographUrl: string; // yearly photo update
}

export interface CadetGrowth {
  kitNumber: string;
  records: GrowthRecord[];
}

export interface ExtraCurricularActivity {
  id: string;
  kitNumber: string;
  category: 'Sports' | 'Clubs' | 'Debates' | 'Events' | 'Other';
  name: string; // e.g., "Basket Ball Wing", "Science Club Member"
  achievements: string; // e.g., "Gold Medalist", "Best Speaker"
  date: string;
}

export interface TeacherProfile {
  id: string;
  fullName: string;
  fatherName?: string;
  contactNumber: string;
  email: string;
  qualification: string;
  assignedSubjects: string[]; // e.g. ["Mathematics", "Physics"]
  certification?: string;
  training?: string;
  researchInterest?: string;
  publications?: string;
  projects?: string;
  experience?: string;
  address?: string;
  classAllocations: { classLevel: ClassLevel; section: SectionName }[];
  photograph: string;
  dateOfJoining?: string;
  designation?: string;
  department?: string;
  status?: 'Head of Department' | 'Faculty Member';
  employment?: 'Regular' | 'Contract';
}

export interface FacultyLeaveRecord {
  id: string;
  teacherId: string;
  leaveType: 'Casual' | 'Sick' | 'Earned' | 'Maternity/Paternity' | 'Official';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Declined';
  authorizedBy?: string;
  remarks?: string;
}

export interface TimetableEntry {
  id: string;
  classLevel: ClassLevel;
  section: SectionName;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  period: number; // 1 to 6
  time: string; // e.g., "08:00 - 08:45"
  subject: string;
  teacherId: string;
  roomNumber: string;
}

export interface HostelRoom {
  house: 'Hafsa House' | 'Ayesha House' | 'Khadija House';
  roomNumber: string;
  capacity: number;
  allocatedCadets: string[]; // Kit numbers
}

export interface MessRecord {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  mealType: 'Breakfast' | 'Lunch' | 'Dinner';
  menuItems: string;
  caloriesKcal?: number;
}

export interface LeaveRecord {
  id: string;
  kitNumber: string;
  leaveType: 'Outing' | 'Emergency' | 'Weekend visit';
  departureDate: string;
  returnDate: string;
  status: 'Pending' | 'Approved' | 'Declined' | 'Returned';
  remarks: string;
}

export interface CourseAllocation {
  id: string;
  teacherId: string;
  subject: string;
  classLevel: ClassLevel;
  section: SectionName;
  entryBatch: string; // e.g., "15th Entry"
  hoursPerWeek: number;
}

export interface DisciplineRecord {
  id: string;
  kitNumber: string;
  type: 'Punishment' | 'Reward' | 'Incident Report';
  title: string; // e.g. "Resilience Award", "Uniform Misconduct"
  description: string;
  date: string;
  severity: 'Low' | 'Medium' | 'High';
  authority: string; // Who assigned it (e.g. Principal, House Warden)
  status: string; // e.g., "Solved", "Active", "Awarded"
}

export type MaterialDistributionStatus = 'Distributed' | 'Pending' | 'Returned' | 'Not Issued';

export interface MaterialDistribution {
  id: string;
  kitNumber: string;
  category: 'Kit' | 'Stationary';
  itemName: string;
  quantity: number;
  size?: string;
  distributedDate: string;
  status: MaterialDistributionStatus;
  remarks?: string;
}

export interface CheckInOutRecord {
  id: string;
  kitNumber: string;
  type: 'Check-In' | 'Check-Out';
  dateTime: string;
  purpose: string;
  authorizedBy: string;
  status: 'Completed' | 'Active' | 'Delayed';
  gatePassNo: string;
  remarks?: string;
}

export const DEFAULT_SUB_MODULES: Record<string, string[]> = {
  dashboard: ['General Metrics', 'Quick Actions'],
  cadets: ['Guardian Info', 'Visitor Info', 'Financials'],
  academics: ['Academic Marks', 'Result Sheet'],
  health: ['Medical History', 'Growth Records'],
  hostel: ['Room Allocation', 'Cadet Leaves'],
  discipline: ['Discipline Actions', 'Extracurricular Activities'],
  staff: ['Faculty Directory', 'Faculty Leaves'],
  courseAllocation: ['Subject Distribution'],
  materialDistribution: ['Kit Distribution', 'Stationery Distribution'],
  checkInCheckOut: ['Gate Passes', 'Visitor Logs'],
  timetable: ['Weekly Timetable', 'Examination Schedules'],
  reports: ['Faculty Workload', 'Faculty Leave', 'Academic Merit List']
};

export function getDefaultDetailedPermissions(role: string, basePermissions: Record<string, boolean>): Record<string, ModulePermission> {
  const modules = [
    'dashboard', 'cadets', 'academics', 'health', 'hostel', 'discipline', 'staff', 
    'courseAllocation', 'materialDistribution', 'checkInCheckOut', 'timetable', 'reports', 'facultyDuties', 'libraryManagement'
  ];

  const detailed: Record<string, ModulePermission> = {};
  
  modules.forEach(m => {
    const isPermitted = !!basePermissions[m] || m === 'facultyDuties' || m === 'libraryManagement'; // fallback access
    const subMods: Record<string, boolean> = {};
    if (DEFAULT_SUB_MODULES[m]) {
      DEFAULT_SUB_MODULES[m].forEach(sub => {
        subMods[sub] = isPermitted;
      });
    }

    // Admins and Principals get everything by default if permitted.
    // Others get standard view, and some can edit/create/delete if their role typically allows it.
    const isWriteAllowed = role === 'Admin' || role === 'Principal' || role === 'Director of Studies (DoS)' || role === 'Administration Office' || role === 'College Administration Office' || role === 'Section Head' || role === 'Librarian';
    
    detailed[m] = {
      view: isPermitted,
      create: isPermitted && isWriteAllowed,
      edit: isPermitted && isWriteAllowed,
      delete: isPermitted && (role === 'Admin' || role === 'Principal'),
      approve: isPermitted && (role === 'Admin' || role === 'Principal' || role === 'Adjutant' || role === 'Director of Studies (DoS)' || role === 'Section Head' || role === 'House Master'),
      export: isPermitted,
      subModules: subMods
    };
  });

  return detailed;
}

export type FacultyDutyType = 'House Master' | 'Club in charge' | 'Section Head' | 'Director of Studies' | 'Class in charge' | 'Examination Cell' | 'Substitute Class';

export interface FacultyDuty {
  id: string;
  dutyType: FacultyDutyType;
  teacherId: string;
  teacherName: string;
  assignmentDetails: string; // e.g., "Computer Club", "Khadija House", "Class 10 Section B"
  assignedDate: string;
  status: 'Active' | 'Relieved';
}

export interface SubstituteClass {
  id: string;
  absentTeacherId: string;
  absentTeacherName: string;
  substituteTeacherId: string;
  substituteTeacherName: string;
  classLevel: ClassLevel;
  section: SectionName;
  period: number;
  date: string;
  reason: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  subject?: string;
}

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  shelfLocation: string;
}

export interface BookLoan {
  id: string;
  bookId: string;
  bookTitle: string;
  cadetKitNumber: string;
  cadetName: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  fineAmount: number;
  status: 'Issued' | 'Returned' | 'Overdue';
}

