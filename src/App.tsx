/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Menu, 
  X, 
  Sliders, 
  Clock, 
  LayoutDashboard, 
  Users, 
  Award, 
  Calendar, 
  Heart, 
  Coffee, 
  UsersRound, 
  FileText, 
  ShieldCheck,
  Map,
  LogOut,
  Bell,
  ChevronDown,
  Check,
  CheckCheck,
  Trash2,
  Plus,
  BellOff,
  Sparkles,
  Download,
  FileSpreadsheet,
  Sun,
  Moon,
  Printer,
  Search,
  BookMarked,
  Package,
  ArrowRightLeft,
  ClipboardList,
  BookOpen
} from 'lucide-react';

import { 
  UserRole, 
  CourseAllocation, 
  MaterialDistribution, 
  CheckInOutRecord, 
  UserAccount, 
  FacultyLeaveRecord, 
  getDefaultDetailedPermissions,
  FacultyDuty,
  SubstituteClass,
  LibraryBook,
  BookLoan
} from './types';

// Seeding Data
import { 
  initialCadets, 
  initialTeachers, 
  initialHealthRecords, 
  initialCadetGrowths, 
  initialExtraCurriers, 
  initialExams, 
  initialHostelRooms, 
  initialMessMenus, 
  initialLeaveRecords, 
  initialDisciplineRecords,
  initialCadetMarks,
  initialTimetable
} from './data/mockData';

// Component modules
import DashboardOverview from './components/DashboardOverview';
import CadetManagement from './components/CadetManagement';
import AcademicsMarks from './components/AcademicsMarks';
import HealthGrowth from './components/HealthGrowth';
import HouseManagement from './components/HouseManagement';
import DisciplineBehavior from './components/DisciplineBehavior';
import StaffManagement from './components/StaffManagement';
import TimetableModule from './components/TimetableModule';
import ReportsModule from './components/ReportsModule';
import CourseAllocationModule from './components/CourseAllocationModule';
import MaterialDistributionModule from './components/MaterialDistributionModule';
import CadetCheckInOutModule from './components/CadetCheckInOutModule';
import AccountManagement from './components/AccountManagement';
import LoginPortal from './components/LoginPortal';
import FacultyDutiesModule from './components/FacultyDutiesModule';
import LibraryManagementModule from './components/LibraryManagementModule';

const INITIAL_MATERIAL_DISTRIBUTIONS: MaterialDistribution[] = [
  {
    id: 'DST-101',
    kitNumber: '402',
    category: 'Kit',
    itemName: 'Khaki Uniform',
    quantity: 2,
    size: 'M',
    distributedDate: '2026-06-15',
    status: 'Distributed',
    remarks: 'Pre-tailored fit perfect'
  },
  {
    id: 'DST-102',
    kitNumber: '402',
    category: 'Kit',
    itemName: 'Jogging Shoes',
    quantity: 1,
    size: '9',
    distributedDate: '2026-06-15',
    status: 'Distributed',
    remarks: 'Issued and signed by Cadet'
  },
  {
    id: 'DST-103',
    kitNumber: '511',
    category: 'Kit',
    itemName: 'Tracksuits',
    quantity: 1,
    size: 'L',
    distributedDate: '2026-06-16',
    status: 'Pending',
    remarks: 'Sizing backlog replenishment'
  },
  {
    id: 'DST-104',
    kitNumber: '105',
    category: 'Stationary',
    itemName: 'Books',
    quantity: 1,
    distributedDate: '2026-06-10',
    status: 'Distributed',
    remarks: 'Class-10 full bundle syllabus'
  },
  {
    id: 'DST-105',
    kitNumber: '331',
    category: 'Stationary',
    itemName: 'Note book',
    quantity: 12,
    distributedDate: '2026-06-11',
    status: 'Distributed',
    remarks: 'Allotted for terminal classes'
  }
];

const INITIAL_CHECK_IN_OUT_LOGS: CheckInOutRecord[] = [
  {
    id: 'GP-LOG-9001',
    kitNumber: '402',
    type: 'Check-Out',
    dateTime: '2026-06-12 14:30',
    purpose: 'Weekend visit',
    authorizedBy: 'House Master',
    status: 'Completed',
    gatePassNo: 'GP-4421',
    remarks: 'Returned safe and on-time'
  },
  {
    id: 'GP-LOG-9002',
    kitNumber: '402',
    type: 'Check-In',
    dateTime: '2026-06-14 17:15',
    purpose: 'Returning from: Weekend visit',
    authorizedBy: 'House Master',
    status: 'Completed',
    gatePassNo: 'RET-GP-4421',
    remarks: 'Identity check verification cleared by House Master at main check point'
  },
  {
    id: 'GP-LOG-9003',
    kitNumber: '511',
    type: 'Check-Out',
    dateTime: '2026-06-18 09:00',
    purpose: 'Emergency medical',
    authorizedBy: 'Commandant / Principal',
    status: 'Active',
    gatePassNo: 'GP-7721',
    remarks: 'Escorted by father to Rawalpindi Base hospital'
  },
  {
    id: 'GP-LOG-9004',
    kitNumber: '105',
    type: 'Check-Out',
    dateTime: '2026-06-16 08:30',
    purpose: 'Outing',
    authorizedBy: 'Adjutant of Cadets',
    status: 'Delayed',
    gatePassNo: 'GP-1094',
    remarks: 'Compassionate family visit Quetta. Overdue resumption!'
  }
];

const INITIAL_COURSE_ALLOCATIONS: CourseAllocation[] = [
  {
    id: 'C-ALL-101',
    teacherId: 'TCH-001',
    subject: 'English Literature',
    classLevel: '11',
    section: 'A',
    entryBatch: '14th Entry Batch',
    hoursPerWeek: 4
  },
  {
    id: 'C-ALL-102',
    teacherId: 'TCH-001',
    subject: 'Communication Skills',
    classLevel: '12',
    section: 'A',
    entryBatch: '13th Entry Batch',
    hoursPerWeek: 3
  },
  {
    id: 'C-ALL-103',
    teacherId: 'TCH-002',
    subject: 'Physics',
    classLevel: '10',
    section: 'A',
    entryBatch: '15th Entry Batch',
    hoursPerWeek: 4
  },
  {
    id: 'C-ALL-104',
    teacherId: 'TCH-003',
    subject: 'Mathematics',
    classLevel: '11',
    section: 'B',
    entryBatch: '14th Entry Batch',
    hoursPerWeek: 5
  }
];

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type: 'academic' | 'leave' | 'health' | 'award' | 'system';
  timestamp: string;
  read: boolean;
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Upcoming Exam',
    description: 'Class 10-A Mathematics and Biology mid-term examination sheets scheduled for next Tuesday.',
    type: 'academic',
    timestamp: '2 hours ago',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Hostel Leave Approval',
    description: 'Leave request for Cadet Ayesha Siddiqua (Kit GCC-2024-409) approved by House Master.',
    type: 'leave',
    timestamp: '5 hours ago',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'New Medical Record',
    description: 'Dr. Sadia uploaded routine dental inspection reports and growth indexes for 12 newly enrolled Cadets.',
    type: 'health',
    timestamp: '1 day ago',
    read: true,
  },
  {
    id: 'notif-4',
    title: 'Discipline & Award',
    description: 'College Athletics Board awarded outstanding performance medal to Hazrat Fatima (Class 9-B).',
    type: 'award',
    timestamp: '2 days ago',
    read: false,
  }
];

const INITIAL_ACCOUNTS_RAW: UserAccount[] = [
  {
    id: 'ACC-001',
    username: 'admin',
    fullName: 'Administrator General',
    email: 'admin@gcc.edu.pk',
    role: 'Admin',
    isActive: true,
    permissions: {
      dashboard: true, cadets: true, academics: true, health: true, hostel: true,
      discipline: true, staff: true, courseAllocation: true, materialDistribution: true,
      checkInCheckOut: true, timetable: true, reports: true, facultyDuties: true, libraryManagement: true
    }
  },
  {
    id: 'ACC-002',
    username: 'principal',
    fullName: 'Air Commodore (Retd) Tariq Khan',
    email: 'principal@gcc.edu.pk',
    role: 'Principal',
    isActive: true,
    permissions: {
      dashboard: true, cadets: true, academics: true, health: true, hostel: true,
      discipline: true, staff: true, courseAllocation: true, materialDistribution: true,
      checkInCheckOut: true, timetable: true, reports: true, facultyDuties: true, libraryManagement: true
    }
  },
  {
    id: 'ACC-003',
    username: 'adjutant',
    fullName: 'Major Adnan Shah',
    email: 'adjutant@gcc.edu.pk',
    role: 'Adjutant',
    isActive: true,
    permissions: {
      dashboard: true, cadets: true, academics: false, health: true, hostel: true,
      discipline: true, staff: false, courseAllocation: false, materialDistribution: true,
      checkInCheckOut: true, timetable: false, reports: true, facultyDuties: false, libraryManagement: false
    }
  },
  {
    id: 'ACC-004',
    username: 'dos',
    fullName: 'Prof. Dr. Abdul Hameed',
    email: 'dos@gcc.edu.pk',
    role: 'Director of Studies (DoS)',
    isActive: true,
    permissions: {
      dashboard: true, cadets: true, academics: true, health: false, hostel: false,
      discipline: false, staff: true, courseAllocation: true, materialDistribution: false,
      checkInCheckOut: false, timetable: true, reports: true, facultyDuties: true, libraryManagement: true
    }
  },
  {
    id: 'ACC-005',
    username: 'cso',
    fullName: 'Captain (Retd) Mumtaz Ali',
    email: 'cso@gcc.edu.pk',
    role: 'Chief Security Officer (CSO)',
    isActive: true,
    permissions: {
      dashboard: true, cadets: false, academics: false, health: false, hostel: false,
      discipline: true, staff: false, courseAllocation: false, materialDistribution: false,
      checkInCheckOut: true, timetable: false, reports: false, facultyDuties: false, libraryManagement: false
    }
  },
  {
    id: 'ACC-006',
    username: 'gate_clearance',
    fullName: 'In-charge Main Gate Station',
    email: 'gate@gcc.edu.pk',
    role: 'Gate Clearance',
    isActive: true,
    permissions: {
      dashboard: false, cadets: false, academics: false, health: false, hostel: false,
      discipline: false, staff: false, courseAllocation: false, materialDistribution: false,
      checkInCheckOut: true, timetable: false, reports: false, facultyDuties: false, libraryManagement: false
    }
  },
  {
    id: 'ACC-007',
    username: 'admin_office',
    fullName: 'Central Administration Office',
    email: 'admin.office@gcc.edu.pk',
    role: 'Administration Office',
    isActive: true,
    permissions: {
      dashboard: true, cadets: true, academics: true, health: true, hostel: true,
      discipline: true, staff: true, courseAllocation: true, materialDistribution: true,
      checkInCheckOut: true, timetable: true, reports: true, facultyDuties: true, libraryManagement: true
    }
  },
  {
    id: 'ACC-008',
    username: 'teacher',
    fullName: 'Mrs. Saira Ahmed',
    email: 'saira.ahmed@gcc.edu.pk',
    role: 'Teacher',
    isActive: true,
    permissions: {
      dashboard: true, cadets: true, academics: true, health: false, hostel: false,
      discipline: true, staff: false, courseAllocation: false, materialDistribution: false,
      checkInCheckOut: false, timetable: true, reports: false, facultyDuties: false, libraryManagement: true
    }
  },
  {
    id: 'ACC-009',
    username: 'faculty_teacher',
    fullName: 'Prof. Amna Yasmin',
    email: 'amna.yasmin@gcc.edu.pk',
    role: 'Faculty/ Teacher',
    isActive: true,
    permissions: {
      dashboard: true, cadets: true, academics: true, health: false, hostel: false,
      discipline: true, staff: false, courseAllocation: false, materialDistribution: false,
      checkInCheckOut: false, timetable: true, reports: false, facultyDuties: false, libraryManagement: true
    }
  },
  {
    id: 'ACC-010',
    username: 'section_head',
    fullName: 'Dr. Fauzia Malik',
    email: 'section.head@gcc.edu.pk',
    role: 'Section Head',
    isActive: true,
    permissions: {
      dashboard: true, cadets: true, academics: true, health: false, hostel: false,
      discipline: true, staff: true, courseAllocation: true, materialDistribution: false,
      checkInCheckOut: false, timetable: true, reports: true, facultyDuties: true, libraryManagement: false
    }
  },
  {
    id: 'ACC-011',
    username: 'house_master',
    fullName: 'Mrs. Bilquis Edhi Jr',
    email: 'house.master@gcc.edu.pk',
    role: 'House Master',
    isActive: true,
    permissions: {
      dashboard: true, cadets: true, academics: false, health: true, hostel: true,
      discipline: true, staff: false, courseAllocation: false, materialDistribution: true,
      checkInCheckOut: true, timetable: false, reports: true, facultyDuties: false, libraryManagement: false
    }
  },
  {
    id: 'ACC-012',
    username: 'college_admin_office',
    fullName: 'Garrison Admin Secretariat',
    email: 'college.admin@gcc.edu.pk',
    role: 'College Administration Office',
    isActive: true,
    permissions: {
      dashboard: true, cadets: true, academics: true, health: true, hostel: true,
      discipline: true, staff: true, courseAllocation: true, materialDistribution: true,
      checkInCheckOut: true, timetable: true, reports: true, facultyDuties: true, libraryManagement: true
    }
  },
  {
    id: 'ACC-013',
    username: 'librarian',
    fullName: 'Mr. Muhammad Shafi',
    email: 'librarian@gcc.edu.pk',
    role: 'Librarian',
    isActive: true,
    permissions: {
      dashboard: true, cadets: false, academics: false, health: false, hostel: false,
      discipline: false, staff: false, courseAllocation: false, materialDistribution: false,
      checkInCheckOut: false, timetable: false, reports: false, facultyDuties: false, libraryManagement: true
    }
  }
];

const INITIAL_ACCOUNTS: UserAccount[] = INITIAL_ACCOUNTS_RAW.map(acc => ({
  ...acc,
  detailedPermissions: acc.detailedPermissions || getDefaultDetailedPermissions(acc.role, acc.permissions)
}));

const INITIAL_FACULTY_LEAVES: FacultyLeaveRecord[] = [
  {
    id: 'F-LV-101',
    teacherId: 'TCH-001',
    leaveType: 'Casual',
    startDate: '2026-06-25',
    endDate: '2026-06-27',
    reason: 'Attending daughter graduation ceremony',
    status: 'Approved',
    remarks: 'Approved by DoS. Duties reallocated to Prof. Dr. Abdul Hameed.',
    authorizedBy: 'Director of Studies (DoS)'
  },
  {
    id: 'F-LV-102',
    teacherId: 'TCH-002',
    leaveType: 'Sick',
    startDate: '2026-06-28',
    endDate: '2026-06-29',
    reason: 'Dental surgery appointment',
    status: 'Pending',
    remarks: 'Medical certificate requested.',
    authorizedBy: undefined
  }
];

const INITIAL_FACULTY_DUTIES: FacultyDuty[] = [
  {
    id: 'DUTY-001',
    dutyType: 'Director of Studies',
    teacherId: 'TCH-001',
    teacherName: 'Prof. Dr. Abdul Hameed',
    assignmentDetails: 'Director of Studies (DoS)',
    assignedDate: '2026-01-05',
    status: 'Active'
  },
  {
    id: 'DUTY-002',
    dutyType: 'House Master',
    teacherId: 'TCH-002',
    teacherName: 'Major Adnan Shah',
    assignmentDetails: 'Khadija House Master',
    assignedDate: '2026-02-12',
    status: 'Active'
  },
  {
    id: 'DUTY-003',
    dutyType: 'Club in charge',
    teacherId: 'TCH-001',
    teacherName: 'Prof. Dr. Abdul Hameed',
    assignmentDetails: 'Computer Club',
    assignedDate: '2026-03-01',
    status: 'Active'
  },
  {
    id: 'DUTY-004',
    dutyType: 'Club in charge',
    teacherId: 'TCH-002',
    teacherName: 'Prof. Yasmeen Ara',
    assignmentDetails: 'Digital Marketing Club',
    assignedDate: '2026-03-10',
    status: 'Active'
  },
  {
    id: 'DUTY-005',
    dutyType: 'Section Head',
    teacherId: 'TCH-001',
    teacherName: 'Prof. Tariq Mahmood',
    assignmentDetails: 'Section Head (Senior Wing)',
    assignedDate: '2026-01-15',
    status: 'Active'
  },
  {
    id: 'DUTY-006',
    dutyType: 'Class in charge',
    teacherId: 'TCH-002',
    teacherName: 'Mrs. Saira Ahmed',
    assignmentDetails: 'Class 10 Section A',
    assignedDate: '2026-03-20',
    status: 'Active'
  },
  {
    id: 'DUTY-007',
    dutyType: 'Examination Cell',
    teacherId: 'TCH-001',
    teacherName: 'Prof. Dr. Abdul Hameed',
    assignmentDetails: 'Controller of Examinations',
    assignedDate: '2026-01-08',
    status: 'Active'
  }
];

const INITIAL_SUBSTITUTES: SubstituteClass[] = [
  {
    id: 'SUB-001',
    absentTeacherId: 'TCH-002',
    absentTeacherName: 'Mrs. Saira Ahmed',
    substituteTeacherId: 'TCH-001',
    substituteTeacherName: 'Prof. Dr. Abdul Hameed',
    classLevel: '10',
    section: 'A',
    period: 3,
    date: '2026-06-25',
    reason: 'Medical Leave',
    status: 'Scheduled',
    subject: 'Physics'
  },
  {
    id: 'SUB-002',
    absentTeacherId: 'TCH-003',
    absentTeacherName: 'Mr. Khurram Shahzad',
    substituteTeacherId: 'TCH-002',
    substituteTeacherName: 'Prof. Yasmeen Ara',
    classLevel: '11',
    section: 'B',
    period: 2,
    date: '2026-06-24',
    reason: 'Official Training Workshop',
    status: 'Completed',
    subject: 'Chemistry'
  }
];

const INITIAL_LIBRARY_BOOKS: LibraryBook[] = [
  {
    id: 'BK-1001',
    title: 'Concepts of Modern Physics',
    author: 'Arthur Beiser',
    isbn: '978-0070044838',
    category: 'Physics',
    totalCopies: 6,
    availableCopies: 5,
    shelfLocation: 'Aisle 2 - Shelf A'
  },
  {
    id: 'BK-1002',
    title: 'Calculus and Analytic Geometry',
    author: 'George B. Thomas',
    isbn: '978-0201531749',
    category: 'Mathematics',
    totalCopies: 8,
    availableCopies: 7,
    shelfLocation: 'Aisle 1 - Shelf D'
  },
  {
    id: 'BK-1003',
    title: 'Organic Chemistry Structure and Function',
    author: 'K. Peter C. Vollhardt',
    isbn: '978-1464120275',
    category: 'Chemistry',
    totalCopies: 5,
    availableCopies: 5,
    shelfLocation: 'Aisle 2 - Shelf C'
  },
  {
    id: 'BK-1004',
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    isbn: '978-0262033848',
    category: 'Computer Science',
    totalCopies: 4,
    availableCopies: 3,
    shelfLocation: 'Aisle 3 - Shelf B'
  },
  {
    id: 'BK-1005',
    title: 'Diwan-e-Ghalib',
    author: 'Mirza Asadullah Khan Ghalib',
    isbn: '978-9693510522',
    category: 'Urdu Literature',
    totalCopies: 10,
    availableCopies: 10,
    shelfLocation: 'Aisle 5 - Shelf A'
  },
  {
    id: 'BK-1006',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '978-0743273565',
    category: 'English Literature',
    totalCopies: 5,
    availableCopies: 4,
    shelfLocation: 'Aisle 5 - Shelf C'
  }
];

const INITIAL_LIBRARY_LOANS: BookLoan[] = [
  {
    id: 'LN-5001',
    bookId: 'BK-1001',
    bookTitle: 'Concepts of Modern Physics',
    cadetKitNumber: '1101',
    cadetName: 'Cadet Bilal Ahmed',
    issueDate: '2026-06-15',
    dueDate: '2026-06-29',
    fineAmount: 0,
    status: 'Issued'
  },
  {
    id: 'LN-5002',
    bookId: 'BK-1004',
    bookTitle: 'Introduction to Algorithms',
    cadetKitNumber: '1201',
    cadetName: 'Cadet Daniyal Tariq',
    issueDate: '2026-06-01',
    dueDate: '2026-06-15',
    fineAmount: 180,
    status: 'Issued'
  },
  {
    id: 'LN-5003',
    bookId: 'BK-1006',
    bookTitle: 'The Great Gatsby',
    cadetKitNumber: '1101',
    cadetName: 'Cadet Bilal Ahmed',
    issueDate: '2026-06-10',
    dueDate: '2026-06-24',
    returnDate: '2026-06-24',
    fineAmount: 0,
    status: 'Returned'
  }
];

export default function App() {
  // Mobile Sidebar Toggle state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('gcc_is_logged_in');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  const [loggedInUser, setLoggedInUser] = useState<UserAccount | null>(() => {
    try {
      const savedUser = localStorage.getItem('gcc_logged_in_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  
  // Login Form states
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Signup Form states
  const [signupUsername, setSignupUsername] = useState('');
  const [signupFullName, setSignupFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupRole, setSignupRole] = useState<UserRole>('Teacher');
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('gcc_is_logged_in', String(isLoggedIn));
      if (loggedInUser) {
        localStorage.setItem('gcc_logged_in_user', JSON.stringify(loggedInUser));
      } else {
        localStorage.removeItem('gcc_logged_in_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [isLoggedIn, loggedInUser]);

  // Active User Role state defaults to Admin or loggedInUser's role
  const [activeRole, setActiveRole] = useState<UserRole>(() => {
    try {
      const savedUser = localStorage.getItem('gcc_logged_in_user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        return u.role;
      }
    } catch {}
    return 'Admin';
  });

  // Currently Active Navigation Tab
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Selected Cadet for global "Student Overview" sub-tab in Command Center
  const [selectedCadetKit, setSelectedCadetKit] = useState<string | null>(null);
  const [dashboardSubTab, setDashboardSubTab] = useState<'insights' | 'student-overview'>('insights');

  const handleCadetClick = (kitNumber: string) => {
    setSelectedCadetKit(kitNumber);
    setDashboardSubTab('student-overview');
    setActiveTab('dashboard');
  };

  // Core administrative states synced together
  const [cadets, setCadets] = useState(initialCadets);
  const [teachers, setTeachers] = useState(initialTeachers);
  const [healths, setHealths] = useState(initialHealthRecords);
  const [growths, setGrowths] = useState(initialCadetGrowths);
  const [activities, setActivities] = useState(initialExtraCurriers);
  const [discipline, setDiscipline] = useState(initialDisciplineRecords);
  const [exams, setExams] = useState(initialExams);
  const [rooms, setRooms] = useState(initialHostelRooms);
  const [messMenu, setMessMenu] = useState(initialMessMenus);
  const [leaves, setLeaves] = useState(initialLeaveRecords);
  const [marks, setMarks] = useState(initialCadetMarks);
  const [timetable, setTimetable] = useState(initialTimetable);
  const [allocations, setAllocations] = useState<CourseAllocation[]>(INITIAL_COURSE_ALLOCATIONS);
  const [materialDistributions, setMaterialDistributions] = useState<MaterialDistribution[]>(INITIAL_MATERIAL_DISTRIBUTIONS);
  const [checkInOutRecords, setCheckInOutRecords] = useState<CheckInOutRecord[]>(INITIAL_CHECK_IN_OUT_LOGS);
  const [accounts, setAccounts] = useState<UserAccount[]>(INITIAL_ACCOUNTS);
  const [facultyLeaves, setFacultyLeaves] = useState<FacultyLeaveRecord[]>(INITIAL_FACULTY_LEAVES);

  // New modules states
  const [duties, setDuties] = useState<FacultyDuty[]>(INITIAL_FACULTY_DUTIES);
  const [substitutes, setSubstitutes] = useState<SubstituteClass[]>(INITIAL_SUBSTITUTES);
  const [books, setBooks] = useState<LibraryBook[]>(INITIAL_LIBRARY_BOOKS);
  const [loans, setLoans] = useState<BookLoan[]>(INITIAL_LIBRARY_LOANS);

  // Quick enroll cadet redirect trigger state
  const [quickEnrollTrigger, setQuickEnrollTrigger] = useState(false);

  // Live administrative time counter
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    // Generate real time tick
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour12: false }) + " UTC");
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Dark Mode Toggle State & DOM synchronization
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('gcc_dark_mode');
      return saved !== null ? saved === 'true' : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('gcc_dark_mode', String(darkMode));
      if (darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      console.error('Failed to sync dark mode:', e);
    }
  }, [darkMode]);

  // Refined Interactive Export Modal State
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportColumns, setExportColumns] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<Record<string, boolean>>({});
  const [exportRows, setExportRows] = useState<string[][]>([]);
  const [exportFileName, setExportFileName] = useState('');
  const [exportTitle, setExportTitle] = useState('');
  const [exportColumnWidths, setExportColumnWidths] = useState<Record<string, number>>({});

  // Notifications bell state
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem('gcc_notifications');
      return saved ? JSON.parse(saved) : DEFAULT_NOTIFICATIONS;
    } catch (e) {
      console.error('Failed to load notifications:', e);
      return DEFAULT_NOTIFICATIONS;
    }
  });
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const notifRef = React.useRef<HTMLDivElement>(null);

  // Global unified search bar state
  const [globalSearch, setGlobalSearch] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchRef = React.useRef<HTMLDivElement>(null);

  // Persistent Search History (Last 5 successful queries)
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('gcc_recent_searches');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to load recent searches:', e);
      return [];
    }
  });

  const addRecentSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 2) return;
    setRecentSearches(prev => {
      const filtered = prev.filter(q => q.toLowerCase() !== trimmed.toLowerCase());
      const next = [trimmed, ...filtered].slice(0, 5);
      try {
        localStorage.setItem('gcc_recent_searches', JSON.stringify(next));
      } catch (e) {
        console.error('Failed to sync recent searches:', e);
      }
      return next;
    });
  };

  const removeRecentSearch = (query: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches(prev => {
      const next = prev.filter(q => q !== query);
      try {
        localStorage.setItem('gcc_recent_searches', JSON.stringify(next));
      } catch (err) {
        console.error('Failed to remove recent search:', err);
      }
      return next;
    });
  };

  const clearRecentSearches = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches([]);
    try {
      localStorage.removeItem('gcc_recent_searches');
    } catch (err) {
      console.error('Failed to clear recent searches:', err);
    }
  };

  // Synchronization overrides for child modules
  const [cadetSearchOverride, setCadetSearchOverride] = useState('');
  const [staffSearchOverride, setStaffSearchOverride] = useState('');

  // Sync state changes back to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('gcc_notifications', JSON.stringify(notifications));
    } catch (e) {
      console.error('Failed to store notifications:', e);
    }
  }, [notifications]);

  // Click outside to collapse popovers (notifications + search results)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleNotifRead = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const deleteNotif = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const markAllNotifsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearAllNotifs = () => {
    setNotifications([]);
  };

  const resetDefaultNotifications = () => {
    setNotifications(DEFAULT_NOTIFICATIONS);
  };

  const triggerSampleNotification = () => {
    const alertsPool = [
      {
        title: 'Upcoming Exam',
        description: 'Class 9 Mathematics final exam checklist and curriculum guides have been distributed by Class Tutor.',
        type: 'academic' as const,
      },
      {
        title: 'Hostel Leave Approval',
        description: 'Leave request for Cadet Ayesha Bibi (Kit GCC-2024-409) has been approved by House Master.',
        type: 'leave' as const,
      },
      {
        title: 'New Medical Record',
        description: 'Routine general cardiac fitness and bmi screening checks updated by Medical Officer.',
        type: 'health' as const,
      },
      {
        title: 'Conduct Alert & Honor',
        description: 'Afaq House Master commended Cadet Fatima (Class 10) for leading clean campus drives.',
        type: 'award' as const,
      },
      {
        title: 'Schedules Board Update',
        description: 'Class timetables changed: Friday additional tutorial sessions on physics are now active.',
        type: 'system' as const,
      }
    ];

    const randomAlert = alertsPool[Math.floor(Math.random() * alertsPool.length)];
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: randomAlert.title,
      description: randomAlert.description,
      type: randomAlert.type,
      timestamp: 'Just now',
      read: false,
    };

    setNotifications(prev => [newNotif, ...prev]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleQuickAddCadetTrigger = () => {
    setQuickEnrollTrigger(true);
    setActiveTab('cadets');
  };

  // Refined Multi-Column Export Preparer & Preview Modal Controllers
  const openExportModal = () => {
    let cols: string[] = [];
    let rows: string[][] = [];
    let filename = '';
    let title = '';

    switch (activeTab) {
      case 'cadets': {
        title = 'Cadet Management Directory';
        filename = `gcc_cadets_list_${new Date().toISOString().split('T')[0]}`;
        cols = ["Kit Number", "Name", "Class Level", "Section", "Entry Cohort", "Father Name", "Contact Number", "Guardian Address"];
        rows = cadets.map(c => [
          c.kitNumber,
          c.name,
          c.classLevel,
          c.section,
          c.entryCohort,
          c.fatherName,
          c.contactNumber,
          c.guardianAddress || 'N/A'
        ]);
        break;
      }
      case 'academics': {
        title = 'Academic Exam Marks Ledger';
        filename = `gcc_academic_marks_${new Date().toISOString().split('T')[0]}`;
        cols = ["Kit Number", "Cadet Name", "Academic Subject", "First Term Marks", "Mid Term Marks", "Final Exam Marks", "Teacher Remarks"];
        rows = marks.map(m => {
          const cadet = cadets.find(c => c.kitNumber === m.kitNumber);
          return [
            m.kitNumber,
            cadet ? cadet.name : 'Unknown',
            m.subject,
            String(m.firstTerm),
            String(m.midTerm),
            String(m.finalExam),
            m.remarks || 'N/A'
          ];
        });
        break;
      }
      case 'health': {
        title = 'Health and Growth Records';
        filename = `gcc_health_metrics_${new Date().toISOString().split('T')[0]}`;
        cols = ["Kit Number", "Cadet Name", "Blood Group", "Medical Category", "Height (cm)", "Weight (kg)", "Growth Percentile", "Dental Status", "Known Allergies"];
        rows = healths.map(h => {
          const cadet = cadets.find(c => c.kitNumber === h.kitNumber);
          const growth = growths.find(g => g.kitNumber === h.kitNumber);
          return [
            h.kitNumber,
            cadet ? cadet.name : 'Unknown',
            h.bloodGroup,
            h.medicalCategory,
            growth ? String(growth.heightCm) : 'N/A',
            growth ? String(growth.weightKg) : 'N/A',
            growth ? `${growth.percentile}%` : 'N/A',
            h.dentalStatus || 'Healthy',
            h.allergies ? h.allergies.join("; ") : 'None'
          ];
        });
        break;
      }
      case 'hostel': {
        title = 'House Management & Boarding Accommodation';
        filename = `gcc_house_management_boarders_${new Date().toISOString().split('T')[0]}`;
        cols = ["Room Number", "House", "Capacity", "Allocated Cadets"];
        rows = rooms.map(r => [
          r.roomNumber,
          r.house,
          `${r.allocatedCadets.length}/${r.capacity}`,
          r.allocatedCadets.join("; ")
        ]);
        break;
      }
      case 'discipline': {
        title = 'Conduct & Extracurricular Dossier';
        filename = `gcc_conduct_and_activities_${new Date().toISOString().split('T')[0]}`;
        cols = ["Kit Number", "Cadet Name", "Record Type", "Title / Event", "Details", "Date", "Merit Impact"];
        rows = [
          ...discipline.map(d => {
            const cadet = cadets.find(c => c.kitNumber === d.kitNumber);
            return [
              d.kitNumber,
              cadet ? cadet.name : 'Unknown',
              d.type.toUpperCase(),
              d.title,
              d.description,
              d.date,
              d.type === 'merit' ? `+${d.points}` : `-${d.points}`
            ];
          }),
          ...activities.map(a => {
            const cadet = cadets.find(c => c.kitNumber === a.kitNumber);
            return [
              a.kitNumber,
              cadet ? cadet.name : 'Unknown',
              'EXTRACURRICULAR',
              a.activityName,
              `Role: ${a.roleRating}. Achieved: ${a.achievements}`,
              'Active Term',
              'N/A'
            ];
          })
        ];
        break;
      }
      case 'staff': {
        title = 'Faculty Assignments Directory';
        filename = `gcc_faculty_directory_${new Date().toISOString().split('T')[0]}`;
        cols = ["Teacher ID", "Full Name", "Subject Specialization", "Assigned House Duty", "Allocated Classes", "Contact Number"];
        rows = teachers.map(t => [
          t.id,
          t.name,
          t.specialization,
          t.houseDuty || 'None',
          t.allocatedClasses.join("; "),
          t.contactNumber
        ]);
        break;
      }
      case 'timetable': {
        title = 'Class Timetable Schedules';
        filename = `gcc_timetable_schedules_${new Date().toISOString().split('T')[0]}`;
        cols = ["Class Level", "Day of Week", "Period Slot", "Subject", "Assigned Faculty", "Locker Room Venue"];
        rows = timetable.map(t => [
          t.classLevel,
          t.day,
          t.period,
          t.subject,
          t.assignedTeacher,
          t.venue || 'Classroom Block B'
        ]);
        break;
      }
      case 'reports': {
        title = 'Command Center Analytics';
        filename = `gcc_aggregate_analytics_${new Date().toISOString().split('T')[0]}`;
        cols = ["Metric Name", "Value", "Scope / Unit"];
        rows = [
          ["Total Enrolled Cadets", String(cadets.length), "Students"],
          ["Total Faculty Teachers", String(teachers.length), "Officers"],
          ["Medical Fitness SHAPE-I", String(healths.filter(h => h.medicalCategory === 'SHAPE-I').length), "Cadets"],
          ["Hostel Occupancy Index", `${rooms.reduce((acc, r) => acc + r.allocatedCadets.length, 0)} / ${rooms.reduce((acc, r) => acc + r.capacity, 0)}`, "Bed Capacity"],
          ["Overall Leaves Registered", String(leaves.length), "Events"]
        ];
        break;
      }
      case 'dashboard':
      default: {
        title = 'General Dashboard Indicators';
        filename = `gcc_general_dashboard_metrics_${new Date().toISOString().split('T')[0]}`;
        cols = ["Category Group", "Parameter Name", "Value", "Reference Info"];
        rows = [
          ["Command Summary", "Enrolled Cadets Count", String(cadets.length), "GCC Active Cadets"],
          ["Command Summary", "Faculty Members", String(teachers.length), "Teaching Staff"],
          ["Hostel Summary", "Available Dorm Rooms", String(rooms.length), "Afaq, Jinnah, Iqbal Houses"],
          ["Recent Incidents", "Registered Discipline Logs", String(discipline.length), "Conduct Records"]
        ];
        break;
      }
    }

    setExportColumns(cols);
    setExportRows(rows);
    setExportFileName(filename);
    setExportTitle(title);
    
    // Set all columns selected initially
    const initialSelected: Record<string, boolean> = {};
    const initialWidths: Record<string, number> = {};
    cols.forEach(col => {
      initialSelected[col] = true;
      const savedWidth = localStorage.getItem(`gcc_col_width_${col}`);
      initialWidths[col] = savedWidth ? parseInt(savedWidth, 10) : Math.max(100, Math.min(300, col.length * 12 + 80));
    });
    setSelectedColumns(initialSelected);
    setExportColumnWidths(initialWidths);
    setExportModalOpen(true);
  };

  const executeCSVGenerate = () => {
    const activeHeaders = exportColumns.filter(c => selectedColumns[c]);
    if (activeHeaders.length === 0) {
      alert("Please select at least one column to export.");
      return;
    }

    const indices = exportColumns
      .map((col, idx) => (selectedColumns[col] ? idx : -1))
      .filter(idx => idx !== -1);

    const rows = exportRows.map(row => indices.map(idx => row[idx]));
    
    // Create column width metadata comment line to persist widths in CSV output
    const widthMetadata = `# COLUMN_WIDTHS: ` + activeHeaders.map(h => `${h}=${exportColumnWidths[h] || 150}px`).join("; ");
    
    const csvContent = [widthMetadata, activeHeaders.map(h => `"${String(h).replace(/"/g, '""')}"`).join(","), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `${exportFileName}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setExportModalOpen(false);
  };

  const executePDFGenerate = () => {
    const activeHeaders = exportColumns.filter(c => selectedColumns[c]);
    if (activeHeaders.length === 0) {
      alert("Please select at least one column to export.");
      return;
    }

    const indices = exportColumns
      .map((col, idx) => (selectedColumns[col] ? idx : -1))
      .filter(idx => idx !== -1);

    const filteredRows = exportRows.map(row => indices.map(idx => row[idx]));

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Popup blocker prevented opening the print report view. Please allow popups for this page.");
      return;
    }

    // Persist widths to localStorage for persistent convenience
    activeHeaders.forEach(h => {
      if (exportColumnWidths[h]) {
        localStorage.setItem(`gcc_col_width_${h}`, String(exportColumnWidths[h]));
      }
    });

    const totalWidth = activeHeaders.reduce((sum, h) => sum + (exportColumnWidths[h] || 150), 0);

    printWindow.document.write(`
      <html>
        <head>
          <title>${exportTitle}</title>
          <style>
            body {
              font-family: 'Inter', -apple-system, sans-serif;
              color: #0f172a;
              background-color: #ffffff;
              padding: 40px;
              margin: 0;
            }
            .header {
              border-bottom: 2px solid #6366f1;
              padding-bottom: 15px;
              margin-bottom: 30px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            .title {
              font-size: 22px;
              font-weight: 800;
              color: #1e1b4b;
              margin: 0;
            }
            .meta {
              font-size: 11px;
              color: #64748b;
              text-align: right;
              line-height: 1.5;
            }
            table {
              width: 100%;
              table-layout: fixed;
              border-collapse: collapse;
              margin-top: 10px;
            }
            th {
              background-color: #f1f5f9;
              color: #1e293b;
              font-size: 11px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              text-align: left;
              padding: 12px 10px;
              border-bottom: 2px solid #cbd5e1;
              word-wrap: break-word;
              overflow-wrap: break-word;
            }
            td {
              font-size: 11px;
              padding: 10px;
              border-bottom: 1px solid #e2e8f0;
              color: #334155;
              word-wrap: break-word;
              overflow-wrap: break-word;
            }
            tr:nth-child(even) {
              background-color: #f8fafc;
            }
            .footer {
              margin-top: 50px;
              font-size: 10px;
              color: #94a3b8;
              text-align: center;
              border-top: 1px solid #e2e8f0;
              padding-top: 15px;
            }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="title">${exportTitle}</h1>
              <p style="margin: 4px 0 0 0; font-size: 12px; color: #4f46e5; font-weight: 600;">Garrison Cadet College Official Ledger Report</p>
            </div>
            <div class="meta">
              <div>Exported On: ${new Date().toLocaleDateString()}</div>
              <div>Source View: ${activeTab.toUpperCase()}</div>
              <div>Record Count: ${filteredRows.length} Items</div>
            </div>
          </div>

          <table style="width: 100%; table-layout: fixed;">
            <thead>
              <tr>
                ${activeHeaders.map(h => {
                  const widthShare = ((exportColumnWidths[h] || 150) / totalWidth) * 100;
                  return `<th style="width: ${widthShare}%;">${h}</th>`;
                }).join('')}
              </tr>
            </thead>
            <tbody>
              ${filteredRows.map(row => `
                <tr>
                  ${row.map((cell, cIdx) => {
                    const h = activeHeaders[cIdx];
                    const widthShare = ((exportColumnWidths[h] || 150) / totalWidth) * 100;
                    return `<td style="width: ${widthShare}%;">${cell || 'N/A'}</td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            CONFIDENTIAL - Garrison Cadet College Command & Control Center Management Information System Office Copy.
          </div>

          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    setExportModalOpen(false);
  };

  const toggleColumnSelection = (col: string) => {
    setSelectedColumns(prev => ({
      ...prev,
      [col]: !prev[col]
    }));
  };

  const selectAllColumns = (val: boolean) => {
    const updated: Record<string, boolean> = {};
    exportColumns.forEach(c => {
      updated[c] = val;
    });
    setSelectedColumns(updated);
  };

  // Unified global search results matching across all lists
  interface GlobalSearchResult {
    category: 'Cadet' | 'Staff' | 'Hostel' | 'Discipline' | 'Timetable';
    title: string;
    subtitle: string;
    badgeValue: string;
    targetTab: string;
    onSelect: () => void;
  }

  const getGlobalSearchResults = (): GlobalSearchResult[] => {
    const query = globalSearch.trim().toLowerCase();
    if (query.length < 2) return [];

    const results: GlobalSearchResult[] = [];

    // 1. Cadets Matching
    cadets.forEach(c => {
      const name = c.fullName || (c as any).name || '';
      const kit = c.kitNumber || '';
      const father = c.parentInfo?.fatherName || (c as any).fatherName || '';
      const district = c.district || '';
      const classLevel = c.classLevel || (c as any).classLevel || '';
      const section = c.section || (c as any).section || '';

      if (
        name.toLowerCase().includes(query) ||
        kit.toLowerCase().includes(query) ||
        father.toLowerCase().includes(query) ||
        district.toLowerCase().includes(query)
      ) {
        results.push({
          category: 'Cadet',
          title: name,
          subtitle: `Kit: ${kit} • Class ${classLevel}-${section} • Father: ${father} • District: ${district}`,
          badgeValue: `Kit ${kit}`,
          targetTab: 'cadets',
          onSelect: () => {
            setActiveTab('cadets');
            setCadetSearchOverride(name);
          }
        });
      }
    });

    // 2. Staff / Teachers Matching
    teachers.forEach(t => {
      const name = t.fullName || '';
      const id = t.id || '';
      const spec = t.qualification || '';
      const subjects = t.assignedSubjects ? t.assignedSubjects.join(', ') : '';

      if (
        name.toLowerCase().includes(query) ||
        id.toLowerCase().includes(query) ||
        spec.toLowerCase().includes(query) ||
        subjects.toLowerCase().includes(query)
      ) {
        results.push({
          category: 'Staff',
          title: name,
          subtitle: `ID: ${id} • Spec: ${spec} • Subjects: ${subjects}`,
          badgeValue: id,
          targetTab: 'staff',
          onSelect: () => {
            setActiveTab('staff');
            setStaffSearchOverride(name);
          }
        });
      }
    });

    // 3. Hostel Rooms Matching
    rooms.forEach(r => {
      const num = r.roomNumber || '';
      const house = r.houseName || '';
      const captain = r.roomCaptainKit || '';
      const count = r.allocatedCadets ? r.allocatedCadets.length : 0;

      if (
        num.toLowerCase().includes(query) ||
        house.toLowerCase().includes(query) ||
        captain.toLowerCase().includes(query)
      ) {
        results.push({
          category: 'Hostel',
          title: `${house} House - Room ${num}`,
          subtitle: `Capacity: ${count}/${r.capacity} allocated. Captain Kit: ${captain || 'None'}`,
          badgeValue: `Room ${num}`,
          targetTab: 'hostel',
          onSelect: () => {
            setActiveTab('hostel');
          }
        });
      }
    });

    // 4. Discipline Records Matching
    discipline.forEach(d => {
      const titleText = d.title || '';
      const dRecordType = d.recordType || 'Notice';
      const details = d.details || '';
      const kit = d.kitNumber || '';
      const cadetName = cadets.find(c => c.kitNumber === kit)?.fullName || (cadets.find(c => c.kitNumber === kit) as any)?.name || '';

      if (
        titleText.toLowerCase().includes(query) ||
        details.toLowerCase().includes(query) ||
        kit.toLowerCase().includes(query) ||
        cadetName.toLowerCase().includes(query) ||
        dRecordType.toLowerCase().includes(query)
      ) {
        results.push({
          category: 'Discipline',
          title: `${cadetName || 'Cadet'} (${kit}) - ${titleText}`,
          subtitle: `Type: ${dRecordType} • Detail: ${details} • Date: ${d.date}`,
          badgeValue: dRecordType,
          targetTab: 'discipline',
          onSelect: () => {
            setActiveTab('discipline');
          }
        });
      }
    });

    // 5. Timetable Schedule Matching
    timetable.forEach(t => {
      const sub = t.subject || '';
      const day = t.day || '';
      const period = t.period ? `Slot ${t.period}` : '';
      const teacher = teachers.find(tr => tr.id === t.teacherId)?.fullName || '';

      if (
        sub.toLowerCase().includes(query) ||
        day.toLowerCase().includes(query) ||
        teacher.toLowerCase().includes(query)
      ) {
        results.push({
          category: 'Timetable',
          title: `Class ${t.classLevel}-${t.section} • ${sub}`,
          subtitle: `Schedule: ${day} period ${period} • Teacher: ${teacher}`,
          badgeValue: 'Schedule',
          targetTab: 'timetable',
          onSelect: () => {
            setActiveTab('timetable');
          }
        });
      }
    });

    return results;
  };

  // Nav definitions with icons
  const navItems = [
    { id: 'dashboard', val: 'Command Center', icon: LayoutDashboard },
    { id: 'cadets', val: 'Cadet Management', icon: Users },
    { id: 'academics', val: 'Academic Record', icon: Calendar },
    { id: 'health', val: 'Health & Growth', icon: Heart },
    { id: 'hostel', val: 'House Management', icon: Coffee },
    { id: 'discipline', val: 'Conduct & Extracurriculars', icon: Award },
    { id: 'staff', val: 'Faculty Profile', icon: UsersRound },
    { id: 'course-allocation', val: 'Course Allocation', icon: BookMarked },
    { id: 'material-distribution', val: 'Cadet Material Distribution', icon: Package },
    { id: 'checkin-checkout', val: 'Cadet Checkin & Checkout', icon: ArrowRightLeft },
    { id: 'timetable', val: 'Timetable Schedules', icon: Map },
    { id: 'faculty-duties', val: 'Faculty Duties', icon: ClipboardList },
    { id: 'library-management', val: 'Library Management', icon: BookOpen },
    { id: 'reports', val: 'Analytical Reports', icon: FileText },
    ...(activeRole === 'Admin' ? [{ id: 'accounts', val: 'Account Management', icon: ShieldCheck }] : [])
  ];

  const getPermissionKey = (tabId: string) => {
    switch (tabId) {
      case 'dashboard': return 'dashboard';
      case 'cadets': return 'cadets';
      case 'academics': return 'academics';
      case 'health': return 'health';
      case 'hostel': return 'hostel';
      case 'discipline': return 'discipline';
      case 'staff': return 'staff';
      case 'course-allocation': return 'courseAllocation';
      case 'material-distribution': return 'materialDistribution';
      case 'checkin-checkout': return 'checkInCheckOut';
      case 'timetable': return 'timetable';
      case 'faculty-duties': return 'facultyDuties';
      case 'library-management': return 'libraryManagement';
      case 'reports': return 'reports';
      default: return 'dashboard';
    }
  };

  const activeUserAccount = accounts.find(acc => acc.role === activeRole) || accounts[0];

  const filteredNavItems = navItems.filter(item => {
    if (activeRole === 'Admin') return true; // AdministratorGeneral sees everything
    if (item.id === 'accounts') return false; // Account Management is only for Admin
    if (!activeUserAccount) return true;
    const permKey = getPermissionKey(item.id);
    return !!activeUserAccount.permissions[permKey as keyof typeof activeUserAccount.permissions];
  });

  if (!isLoggedIn) {
    return (
      <LoginPortal
        accounts={accounts}
        setAccounts={setAccounts}
        setIsLoggedIn={setIsLoggedIn}
        setLoggedInUser={setLoggedInUser}
        setActiveRole={setActiveRole}
        setActiveTab={setActiveTab}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900" id="master-app-root">
      
      {/* Upper college banner header - Refined with white background and slate borders of the Professional Polish theme */}
      <header id="college-master-header" className="bg-white border-b border-slate-200 text-slate-900 p-4 h-16 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        
        {mobileSearchOpen && (
          <div className="absolute inset-0 bg-white z-50 flex items-center px-4 gap-2 border-b border-slate-200 md:hidden" id="mobile-search-overlay-bar">
            <div className="relative flex-1">
              <input
                type="text"
                autoFocus
                placeholder="Search GCCQ Database..."
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  setShowSearchResults(true);
                }}
                onFocus={() => setShowSearchResults(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && globalSearch.trim().length >= 2) {
                    addRecentSearch(globalSearch);
                  }
                }}
                className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-sans text-slate-800 outline-hidden focus:bg-white focus:border-indigo-500 transition"
                id="mobile-search-input"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Search size={14} />
              </div>
              {globalSearch && (
                <button
                  type="button"
                  onClick={() => setGlobalSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition"
                >
                  <X size={12} />
                </button>
              )}
            </div>
            <button
              onClick={() => {
                setMobileSearchOpen(false);
                setGlobalSearch('');
              }}
              className="px-3 py-1.5 text-xs text-slate-505 hover:text-slate-705 font-bold transition rounded-lg hover:bg-slate-100"
              id="mobile-search-cancel-btn"
            >
              Cancel
            </button>

            {/* Autocomplete absolute dropdown for mobile */}
            {showSearchResults && (globalSearch.trim().length >= 2 || (globalSearch.trim().length === 0 && recentSearches.length > 0)) && (
              <div className="absolute top-16 left-0 right-0 bg-white shadow-2xl max-h-[75vh] min-h-[100px] border border-slate-200 rounded-b-xl z-50 overflow-y-auto divide-y divide-slate-100 p-1 flex flex-col pt-2" id="mobile-search-dropdown-results">
                {/* Recent queries display for mobile overlay */}
                {globalSearch.trim().length === 0 && recentSearches.length > 0 && (
                  <div className="flex flex-col p-2 space-y-1" id="mobile-recent-searches">
                    <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-slate-100 pb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Clock size={12} className="text-indigo-600 animate-pulse-slow" /> Recent Searches
                      </span>
                      <button 
                        onClick={clearRecentSearches}
                        className="text-[9px] font-bold text-red-600 hover:text-red-700 hover:bg-slate-100 px-1.5 py-0.5 rounded transition"
                      >
                        Clear All
                      </button>
                    </div>
                    {recentSearches.map((query, idx) => (
                      <div 
                        key={idx}
                        className="flex items-center justify-between hover:bg-indigo-50/30 rounded-lg text-xs text-slate-700"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setGlobalSearch(query);
                            setShowSearchResults(true);
                          }}
                          className="flex-grow text-left px-2 py-2 flex items-center gap-2 min-w-0"
                        >
                          <Clock size={12} className="text-slate-400 shrink-0" />
                          <span className="font-medium truncate">{query}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => removeRecentSearch(query, e)}
                          className="p-1 px-1.5 text-slate-400 hover:text-red-500 rounded transition"
                          title="Remove from history"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Normal matches */}
                {globalSearch.trim().length >= 2 && getGlobalSearchResults().map((res, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      addRecentSearch(globalSearch);
                      res.onSelect();
                      setShowSearchResults(false);
                      setMobileSearchOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-indigo-50/50 flex items-start gap-2.5"
                  >
                    <span className={`inline-flex items-center px-1.5 py-0.5 text-[8px] font-bold font-mono rounded uppercase border shrink-0
                      ${res.category === 'Cadet' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : ''}
                      ${res.category === 'Staff' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : ''}
                      ${res.category === 'Hostel' ? 'bg-amber-50 border-amber-200 text-amber-700' : ''}
                      ${res.category === 'Discipline' ? 'bg-rose-50 border-rose-200 text-rose-700' : ''}
                      ${res.category === 'Timetable' ? 'bg-sky-50 border-sky-200 text-sky-700' : ''}
                    `}>
                      {res.category}
                    </span>
                    <div className="flex-grow min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{res.title}</p>
                      <p className="text-[10px] text-slate-505 truncate mt-0.5">{res.subtitle}</p>
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 self-center shrink-0">{res.badgeValue}</span>
                  </button>
                ))}

                {globalSearch.trim().length >= 2 && getGlobalSearchResults().length === 0 && (
                  <div className="p-8 text-center" id="mobile-search-no-results">
                    <p className="text-xs text-slate-400 font-semibold text-slate-405">No GCCQ matching records found.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3 items-center">
          <button 
            id="mobile-nav-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="p-1.5 text-slate-600 md:hidden hover:bg-slate-100 rounded-lg transition"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <div className="flex items-center gap-3">
            <img 
              src="/src/assets/images/gccq_logo_1781939215824.jpg" 
              alt="Girls Cadet College Quetta Logo" 
              className="w-10 h-10 object-contain rounded-full shadow-md bg-white border border-slate-100 shrink-0"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = document.getElementById('gccq-header-fallback-icon');
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            <span 
              id="gccq-header-fallback-icon"
              className="w-10 h-10 bg-indigo-900 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-lg shadow-sm"
              style={{ display: 'none' }}
            >
              GC
            </span>
            <div>
              <h1 className="text-base font-bold text-indigo-950 leading-tight font-sans">Girls' Cadet College Quetta</h1>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-mono">GCCQ Management System &bull; v4.2.0</span>
            </div>
          </div>
        </div>

        {/* Global Desktop Search Bar with Autocomplete Dropdown List */}
        <div ref={searchRef} className="relative flex-1 max-w-sm mx-4 hidden md:block" id="global-search-container">
          <div className="relative">
            <input
              type="text"
              placeholder="Search cadets, faculty, rooms..."
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && globalSearch.trim().length >= 2) {
                  addRecentSearch(globalSearch);
                }
              }}
              className="w-full pl-9 pr-8 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-xl text-xs font-sans text-slate-800 transition outline-hidden"
              id="global-search-input"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Search size={14} />
            </div>
            {globalSearch && (
              <button
                type="button"
                onClick={() => {
                  setGlobalSearch('');
                  setShowSearchResults(false);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition"
                title="Clear query"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Autocomplete Search Results dropdown */}
          {showSearchResults && (globalSearch.trim().length >= 2 || (globalSearch.trim().length === 0 && recentSearches.length > 0)) && (
            <div 
              className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden max-h-[380px] flex flex-col animate-fade-in"
              id="global-search-dropdown"
            >
              {/* Dropdown Header */}
              <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-indigo-950 font-sans">
                  {globalSearch.trim().length === 0 ? "Recent Searches" : "GCCQ Search Results"}
                </span>
                {globalSearch.trim().length === 0 ? (
                  <button 
                    onClick={clearRecentSearches}
                    className="text-[9px] font-bold text-red-600 hover:text-red-700 hover:bg-slate-100 px-2 py-0.5 rounded transition"
                  >
                    Clear All
                  </button>
                ) : (
                  <span className="text-[10px] font-mono font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                    {getGlobalSearchResults().length} found
                  </span>
                )}
              </div>

              {/* Scrollable Results Body */}
              <div className="overflow-y-auto flex-1 divide-y divide-slate-100 max-h-[300px]">
                {/* Recent search items at top of empty list */}
                {globalSearch.trim().length === 0 && recentSearches.map((query, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between hover:bg-indigo-50/10 transition px-3.5 py-1.5 group text-xs text-slate-705 text-slate-700"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setGlobalSearch(query);
                        setShowSearchResults(true);
                      }}
                      className="flex-grow text-left flex items-center gap-2 min-w-0 font-sans"
                    >
                      <Clock size={13} className="text-slate-400 group-hover:text-indigo-600 transition shrink-0" />
                      <span className="font-medium truncate">{query}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => removeRecentSearch(query, e)}
                      className="p-1 px-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                      title="Remove query from history"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}

                {/* Actual search results */}
                {globalSearch.trim().length >= 2 && getGlobalSearchResults().map((res, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      addRecentSearch(globalSearch);
                      res.onSelect();
                      setShowSearchResults(false);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-indigo-50/50 transition flex items-start gap-2.5 group"
                  >
                    {/* Visual Category Icon / Indicator Tag */}
                    <div className="mt-0.5 shrink-0">
                      <span className={`inline-flex items-center px-1.5 py-0.2 text-[8px] font-bold font-mono rounded uppercase border tracking-wider
                        ${res.category === 'Cadet' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : ''}
                        ${res.category === 'Staff' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : ''}
                        ${res.category === 'Hostel' ? 'bg-amber-50 border-amber-200 text-amber-700' : ''}
                        ${res.category === 'Discipline' ? 'bg-rose-50 border-rose-200 text-rose-700' : ''}
                        ${res.category === 'Timetable' ? 'bg-sky-50 border-sky-200 text-sky-700' : ''}
                      `}>
                        {res.category}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-900 transition truncate">
                        {res.title}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5">
                        {res.subtitle}
                      </p>
                    </div>

                    <span className="text-[9px] font-mono text-slate-400 font-bold self-center shrink-0">
                      {res.badgeValue}
                    </span>
                  </button>
                ))}

                {globalSearch.trim().length >= 2 && getGlobalSearchResults().length === 0 && (
                  <div className="p-8 text-center" id="global-search-no-results">
                    <p className="text-xs text-slate-400 font-semibold">No GCCQ matching records found.</p>
                    <p className="text-[10px] text-slate-400 mt-1">Try searching by names, classes, or IDs.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Header Right menu containing clock and quick role selector */}
        <div className="flex items-center gap-2 sm:gap-4.5">
          {/* Mobile Search button */}
          <button
            id="mobile-search-trigger"
            onClick={() => setMobileSearchOpen(true)}
            className="md:hidden p-2 rounded-xl border flex items-center justify-center bg-slate-100 hover:bg-slate-200 border-slate-200/60 text-slate-700"
            title="Search Database"
          >
            <Search size={15} />
          </button>
          {/* Dark Mode Interactive Toggle */}
          <button
            id="header-dark-mode-toggle"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl transition border flex items-center justify-center bg-slate-100 hover:bg-slate-200 border-slate-200/60 text-slate-705 text-slate-700"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? (
              <Sun size={15} className="text-amber-500 animate-spin-slow" />
            ) : (
              <Moon size={15} className="text-indigo-950" />
            )}
          </button>

          <div className="hidden sm:flex items-center gap-1.5 font-mono text-slate-505 text-xs text-slate-500 font-semibold bg-slate-100/80 px-2.5 py-1.5 rounded-lg border border-slate-200/50">
            <Clock size={13} className="text-slate-400" />
            <span>{currentTime || "21:27:01 UTC"}</span>
          </div>

          {/* Notification Bell Dropdown Panel */}
          <div className="relative" ref={notifRef} id="header-notifications-container">
            <button
              id="header-notif-bell-btn"
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              className={`p-2 rounded-xl transition relative border flex items-center justify-center ${
                notifDropdownOpen 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-200/60 text-slate-700'
              }`}
              title="Notifications Panel"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span 
                  id="notif-badge-count"
                  className="absolute -top-1.5 -right-1.5 bg-rose-505 bg-red-500 text-white font-extrabold rounded-full text-[9px] min-w-4.5 h-4.5 px-1 flex items-center justify-center border-2 border-white shadow-xs"
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {notifDropdownOpen && (
              <div 
                id="header-notif-dropdown"
                className="absolute right-0 mt-3 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden"
              >
                {/* Header */}
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-indigo-950">System Notifications</span>
                    {unreadCount > 0 && (
                      <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllNotifsAsRead}
                        className="text-indigo-650 hover:text-indigo-800 text-xs font-bold px-2 py-1 rounded-md hover:bg-indigo-50 transition flex items-center gap-1"
                        title="Mark all as read"
                        id="notif-mark-all-read"
                      >
                        <CheckCheck size={14} />
                        <span className="hidden sm:inline">Mark read</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Notifications List */}
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100/80" id="notif-items-list">
                  {notifications.length === 0 ? (
                    <div className="py-12 px-4 text-center space-y-2">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                        <BellOff size={20} />
                      </div>
                      <p className="font-semibold text-slate-700 text-sm">All caught up!</p>
                      <p className="text-xs text-slate-400 max-w-[240px] mx-auto">There are no pending alerts or messages registered on your dossier profile.</p>
                    </div>
                  ) : (
                    notifications.map((notif) => {
                      // Determine icon based on type
                      let NotifIcon = ShieldCheck;
                      let colorClasses = 'bg-slate-100 text-slate-600 border border-slate-200';
                      
                      if (notif.type === 'academic') {
                        NotifIcon = Calendar;
                        colorClasses = 'bg-amber-105 bg-amber-50 text-amber-600 border border-amber-200';
                      } else if (notif.type === 'leave') {
                        NotifIcon = Coffee;
                        colorClasses = 'bg-emerald-105 bg-emerald-50 text-emerald-600 border border-emerald-200';
                      } else if (notif.type === 'health') {
                        NotifIcon = Heart;
                        colorClasses = 'bg-rose-105 bg-rose-50 text-rose-600 border border-rose-200';
                      } else if (notif.type === 'award') {
                        NotifIcon = Award;
                        colorClasses = 'bg-indigo-105 bg-indigo-50 text-indigo-600 border border-indigo-200';
                      }

                      return (
                        <div 
                          key={notif.id}
                          onClick={() => toggleNotifRead(notif.id)}
                          className={`p-3.5 flex gap-3 transition cursor-pointer hover:bg-slate-50/80 relative group ${
                            !notif.read ? 'bg-indigo-50/20' : ''
                          }`}
                          id={`notif-item-${notif.id}`}
                        >
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${colorClasses}`}>
                            <NotifIcon size={15} />
                          </div>
                          
                          <div className="flex-1 min-w-0 pr-6">
                            <div className="flex items-center gap-1.5 justify-between">
                              <span className={`text-xs ${!notif.read ? 'font-bold text-slate-900' : 'font-medium text-slate-600'}`}>
                                {notif.title}
                              </span>
                              <span className="text-[10px] text-slate-400 whitespace-nowrap font-medium pr-1">
                                {notif.timestamp}
                              </span>
                            </div>
                            <p className={`text-xs leading-relaxed mt-0.5 ${!notif.read ? 'text-slate-700 font-medium' : 'text-slate-400 font-normal line-clamp-2'}`}>
                              {notif.description}
                            </p>
                          </div>

                          {/* Action overlay buttons */}
                          <div className="absolute right-2 top-3 flex items-center gap-1 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => toggleNotifRead(notif.id, e)}
                              className={`p-1 rounded-md transition ${
                                notif.read 
                                  ? 'hover:bg-slate-250 hover:bg-slate-200 text-slate-500' 
                                  : 'hover:bg-indigo-100 text-indigo-600'
                              }`}
                              title={notif.read ? 'Mark as unread' : 'Mark as read'}
                              id={`toggle-read-btn-${notif.id}`}
                            >
                              <Check size={13} className={notif.read ? 'opacity-50' : 'font-bold'} />
                            </button>
                            <button
                              onClick={(e) => deleteNotif(notif.id, e)}
                              className="p-1 rounded-md hover:bg-red-100 hover:text-red-600 text-slate-400 transition"
                              title="Delete notification"
                              id={`delete-notif-btn-${notif.id}`}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>

                          {/* Bullet indicator if unread */}
                          {!notif.read && (
                            <span 
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 w-2 h-2 bg-indigo-600 rounded-full group-hover:opacity-0 transition-opacity" 
                              id={`unread-dot-${notif.id}`}
                            />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Dropdown Actions Footer */}
                <div className="bg-slate-50 px-3 py-2.5 border-t border-slate-200 flex justify-between items-center text-[11px] font-bold">
                  <button
                    onClick={triggerSampleNotification}
                    id="simulate-alert-btn"
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition shadow-xs"
                    title="Insert a random educational, medical, or holiday alert"
                  >
                    <Sparkles size={11} />
                    <span>Simulate Alert</span>
                  </button>

                  <div className="flex gap-2">
                    {notifications.length > 0 ? (
                      <button
                        onClick={clearAllNotifs}
                        id="clear-all-notif-btn"
                        className="text-slate-500 hover:text-red-600 hover:bg-slate-100 transition px-2 py-1.5 rounded-lg"
                      >
                        Clear All
                      </button>
                    ) : (
                      <button
                        onClick={resetDefaultNotifications}
                        id="reset-notif-btn"
                        className="text-indigo-600 hover:text-indigo-800 hover:bg-slate-100 transition px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                      >
                        <Plus size={11} />
                        <span>Reset Seed</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Active Emulator select box styled beautifully matching the theme */}
          <div className="flex items-center gap-2" id="role-swapper-block">
            <Sliders size={13} className="text-slate-400 hidden sm:inline" />
            <select 
              id="active-role-swapper"
              value={activeRole} 
              onChange={(e) => {
                const nextRole = e.target.value as UserRole;
                setActiveRole(nextRole);
                
                // Keep UI smooth by returning to dashboard on change
                setActiveTab('dashboard');
                setQuickEnrollTrigger(false);
                alert(`Role clearance updated. Now operating as "${nextRole}". Available module views modified accordingly.`);
              }}
              className="bg-slate-100 border border-slate-200 hover:bg-slate-200 hover:border-slate-350 px-3 py-1.5 rounded-lg text-xs font-bold text-indigo-950 focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer pr-8 transition duration-150"
            >
              <option value="Admin">Admin Clearance</option>
              <option value="Principal">Principal Desk</option>
              <option value="Teacher">Teacher Panel</option>
              <option value="Faculty/ Teacher">Faculty/ Teacher</option>
              <option value="House Master">House Master</option>
              <option value="Section Head">Section Head</option>
              <option value="Adjutant">Adjutant</option>
              <option value="Administration Office">Administration Office</option>
              <option value="College Administration Office">College Administration Office</option>
              <option value="Chief Security Officer (CSO)">Chief Security Officer (CSO)</option>
              <option value="Gate Clearance">Gate Clearance</option>
              <option value="Director of Studies (DoS)">Director of Studies (DoS)</option>
              <option value="Librarian">Librarian Office</option>
            </select>
          </div>

          {/* Secure Logout trigger */}
          <button
            onClick={() => {
              setIsLoggedIn(false);
              setLoggedInUser(null);
              localStorage.removeItem('gcc_is_logged_in');
              localStorage.removeItem('gcc_logged_in_user');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 hover:border-rose-300 transition cursor-pointer"
            id="sys-logout-btn"
          >
            <LogOut size={12} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 relative overflow-hidden h-[calc(100vh-4rem)]">
        
        {/* DESKTOP SIDEBAR PANEL - Styled in Deep Indigo as requested */}
        <aside id="desktop-sidebar-pane" className="hidden md:flex flex-col w-64 bg-indigo-950 border-r border-indigo-900/50 text-indigo-100 p-4 justify-between select-none">
          <div className="space-y-6">
            <div className="bg-indigo-900/40 p-3.5 rounded-xl border border-indigo-800/40 space-y-1.5">
              <span className="text-[9px] font-mono tracking-widest text-indigo-300 font-bold uppercase block">Authorized Officer:</span>
              <div className="flex justify-between items-center">
                <p className="font-bold text-xs text-white leading-none">Security Officer</p>
                <span className="bg-indigo-500/25 border border-indigo-400/30 text-indigo-200 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold">{activeRole}</span>
              </div>
            </div>

            <nav className="space-y-1.5" id="desktop-navigation">
              <div className="text-[10px] text-indigo-400 font-bold tracking-widest uppercase mb-2.5 px-3">Main Operations</div>
              {filteredNavItems.map(item => {
                const SelectedIcon = item.icon;
                const isSelected = activeTab === item.id;
                
                return (
                  <button 
                    id={`side-nav-${item.id}`}
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setQuickEnrollTrigger(false);
                    }}
                    className={`w-full py-2.5 px-3 rounded text-xs font-medium flex items-center justify-between transition ${
                      isSelected 
                        ? 'bg-indigo-800/70 text-white border-r-4 border-indigo-450 font-bold' 
                        : 'text-indigo-200 hover:bg-indigo-900/80 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <SelectedIcon size={15} className={isSelected ? 'text-indigo-300' : 'text-indigo-400 opacity-80'} />
                      <span>{item.val}</span>
                    </div>
                    {isSelected && <span className="text-[10px] text-indigo-300">&bull;</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="bg-indigo-900/20 p-3 rounded-lg border border-indigo-900/30 text-[10px] text-indigo-300/60 leading-relaxed font-mono text-center">
            Honour &bull; Vigilance &bull; Excellence
          </div>
        </aside>

        {/* SLIDING MOBILE SIDEBAR DRAWER OVERLAY */}
        {mobileMenuOpen && (
          <div 
            id="mobile-drawer-overlay"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-30 md:hidden animate-fade-in"
          >
            <div 
              onClick={(e) => e.stopPropagation()} 
              className="bg-indigo-950 w-64 h-full p-4 text-indigo-100 flex flex-col justify-between animate-slide-in"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b border-indigo-900 pb-3">
                  <span className="font-bold text-xs uppercase tracking-widest text-indigo-300">GCCQ NAVIGATION</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="text-indigo-300 hover:text-white">
                    <X size={20} />
                  </button>
                </div>

                <nav className="space-y-1.5">
                  {filteredNavItems.map(item => {
                    const SelectedIcon = item.icon;
                    const isSelected = activeTab === item.id;
                    return (
                      <button 
                        id={`mob-nav-${item.id}`}
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setQuickEnrollTrigger(false);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-2.5 px-3 rounded text-xs font-bold flex items-center gap-3 transition ${
                          isSelected ? 'bg-indigo-800 text-white border-r-4 border-indigo-400' : 'text-indigo-200 hover:bg-indigo-950'
                        }`}
                      >
                        <SelectedIcon size={15} />
                        {item.val}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="text-[10px] text-center text-indigo-400/80 border-t border-indigo-900/50 pt-3 font-mono">
                Girls' Cadet College Quetta Registry &bull; GCCQ
              </div>
            </div>
          </div>
        )}

        {/* WORKSPACE CENTRAL CONTENT AREA */}
        <main id="workspace-main" className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50">
          
          {activeUserAccount && !activeUserAccount.isActive ? (
            <div className="bg-white p-8 max-w-xl mx-auto rounded-2xl border border-rose-250 shadow-md text-center space-y-4 my-10 animate-fade-in animate-duration-300" id="account-locked-alert">
              <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto border border-rose-200">
                <Lock size={32} />
              </div>
              <h3 className="text-base font-sans font-bold text-rose-900 uppercase tracking-widest">ACCESS DENIED / DENY ACCESS</h3>
              <p className="text-xs text-neutral-600 leading-normal font-medium animate-pulse">
                The user account assigned to <strong className="text-neutral-900 font-bold">"{activeUserAccount.fullName}"</strong> ({activeUserAccount.role}) has been set to <span className="text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded font-bold">Deny Access (Suspended)</span> by the Administrator General.
              </p>
              <p className="text-[11px] text-neutral-500 leading-normal">
                Please coordinate with the system Administrator to grant permission clearance, or select another active user role from the simulation selector above.
              </p>
            </div>
          ) : (
            <>
              {/* Active Navigation Component switcher */}
              {activeTab === 'dashboard' && (
            <DashboardOverview 
              cadets={cadets}
              teachers={teachers}
              leaves={leaves}
              discipline={discipline}
              rooms={rooms}
              activeRole={activeRole}
              setActiveTab={setActiveTab}
              onQuickAddCadet={handleQuickAddCadetTrigger}
              selectedCadetKit={selectedCadetKit}
              setSelectedCadetKit={setSelectedCadetKit}
              dashboardSubTab={dashboardSubTab}
              setDashboardSubTab={setDashboardSubTab}
              marks={marks}
              healths={healths}
              onCadetClick={handleCadetClick}
            />
          )}

          {activeTab === 'cadets' && (
            <CadetManagement 
              cadets={cadets}
              setCadets={setCadets}
              activeRole={activeRole}
              showAddFormByDefault={quickEnrollTrigger}
              searchTermOverride={cadetSearchOverride}
              onClearSearchOverride={() => setCadetSearchOverride('')}
              onCadetClick={handleCadetClick}
            />
          )}

          {activeTab === 'academics' && (
            <AcademicsMarks 
              cadets={cadets}
              setCadets={setCadets}
              marks={marks}
              setMarks={setMarks}
              activeRole={activeRole}
              onCadetClick={handleCadetClick}
            />
          )}

          {activeTab === 'health' && (
            <HealthGrowth 
              cadets={cadets}
              healths={healths}
              setHealths={setHealths}
              growths={growths}
              setGrowths={setGrowths}
              activeRole={activeRole}
            />
          )}

          {activeTab === 'hostel' && (
            <HouseManagement 
              cadets={cadets}
              setCadets={setCadets}
              rooms={rooms}
              setRooms={setRooms}
              leaves={leaves}
              setLeaves={setLeaves}
              activeRole={activeRole}
            />
          )}

          {activeTab === 'discipline' && (
            <DisciplineBehavior 
              cadets={cadets}
              discipline={discipline}
              setDiscipline={setDiscipline}
              activities={activities}
              setActivities={setActivities}
              activeRole={activeRole}
            />
          )}

          {activeTab === 'staff' && (
            <StaffManagement 
              teachers={teachers}
              setTeachers={setTeachers}
              activeRole={activeRole}
              facultyLeaves={facultyLeaves}
              setFacultyLeaves={setFacultyLeaves}
              searchTermOverride={staffSearchOverride}
              onClearSearchOverride={() => setStaffSearchOverride('')}
            />
          )}

          {activeTab === 'course-allocation' && (
            <CourseAllocationModule 
              allocations={allocations}
              setAllocations={setAllocations}
              teachers={teachers}
              activeRole={activeRole}
            />
          )}

          {activeTab === 'material-distribution' && (
            <MaterialDistributionModule 
              distributionRecords={materialDistributions}
              setDistributionRecords={setMaterialDistributions}
              cadets={cadets}
            />
          )}

          {activeTab === 'checkin-checkout' && (
            <CadetCheckInOutModule 
              checkInOutRecords={checkInOutRecords}
              setCheckInOutRecords={setCheckInOutRecords}
              cadets={cadets}
            />
          )}

          {activeTab === 'timetable' && (
            <TimetableModule 
              timetable={timetable}
              setTimetable={setTimetable}
              exams={exams}
              setExams={setExams}
              teachers={teachers}
              activeRole={activeRole}
            />
          )}

          {activeTab === 'faculty-duties' && (
            <FacultyDutiesModule
              teachers={teachers}
              duties={duties}
              setDuties={setDuties}
              substitutes={substitutes}
              setSubstitutes={setSubstitutes}
              activeRole={activeRole}
            />
          )}

          {activeTab === 'library-management' && (
            <LibraryManagementModule
              books={books}
              setBooks={setBooks}
              loans={loans}
              setLoans={setLoans}
              cadets={cadets}
              activeRole={activeRole}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsModule 
              cadets={cadets}
              setCadets={setCadets}
              marks={marks}
              activeRole={activeRole}
              healths={healths}
              growths={growths}
              activities={activities}
              discipline={discipline}
              rooms={rooms}
              leaves={leaves}
              teachers={teachers}
              facultyLeaves={facultyLeaves}
              duties={duties}
              substitutes={substitutes}
            />
          )}

          {activeTab === 'accounts' && (
            <AccountManagement 
              accounts={accounts}
              setAccounts={setAccounts}
              activeRole={activeRole}
            />
          )}

            </>
          )}

        </main>
      </div>

      {/* Refined Custom Column Selector & Data Preview Export Modal */}
      {exportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in" id="export-preview-modal-backdrop">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-scale-up-fast" id="export-preview-modal-container">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200/60 dark:border-slate-800 flex items-start justify-between bg-slate-50/50 dark:bg-slate-950/30">
              <div>
                <h3 className="text-lg font-bold text-slate-950 dark:text-slate-50 flex items-center gap-2">
                  <Download size={18} className="text-indigo-605 text-indigo-600 dark:text-indigo-400" />
                  <span>Configure Export & Interactive Data Preview</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Select key columns and check real-time layout before outputting values for: <strong className="text-indigo-600 dark:text-indigo-400 font-semibold">{exportTitle}</strong>
                </p>
              </div>
              <button 
                onClick={() => setExportModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-755 hover:text-slate-705 text-slate-500 rounded-lg transition"
                title="Dismiss dialog"
                id="export-modal-close-btn"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-6">
              {/* Column Selectors Checklist (Left Block) */}
              <div className="md:w-1/3 flex flex-col select-none border-b md:border-b-0 md:border-r border-slate-200/60 dark:border-slate-850 dark:border-slate-800 pb-5 md:pb-0 md:pr-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold text-slate-705 uppercase tracking-wider">Include Columns</h4>
                  <div className="flex items-center gap-2 text-xs">
                    <button 
                      onClick={() => selectAllColumns(true)} 
                      className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                    >
                      All
                    </button>
                    <span className="text-slate-300">|</span>
                    <button 
                      onClick={() => selectAllColumns(false)} 
                      className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                    >
                      None
                    </button>
                  </div>
                </div>

                <div className="space-y-2 flex-1 overflow-y-auto max-h-[300px] pr-2">
                  {exportColumns.map((col) => (
                    <div 
                      key={col}
                      className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-950/40 transition select-none flex flex-col gap-1.5"
                    >
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input 
                          type="checkbox"
                          checked={!!selectedColumns[col]}
                          onChange={() => toggleColumnSelection(col)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-505 focus:ring-indigo-500"
                        />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{col}</span>
                      </label>
                      {selectedColumns[col] && (
                        <div className="flex items-center gap-2 pl-6">
                          <span className="text-[10px] text-slate-400 font-mono">Width:</span>
                          <input 
                            type="range"
                            min="50"
                            max="300"
                            step="5"
                            value={exportColumnWidths[col] || 150}
                            onChange={(e) => {
                              const newW = parseInt(e.target.value, 10);
                              setExportColumnWidths(prev => ({ ...prev, [col]: newW }));
                            }}
                            className="flex-1 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer dark:bg-slate-700 accent-indigo-600"
                          />
                          <span className="text-[10px] font-mono bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded font-bold">
                            {exportColumnWidths[col] || 150}px
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Grid Preview (Right Block) */}
              <div className="md:w-2/3 flex flex-col min-w-0">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold text-slate-705 uppercase tracking-wider">Tabular Grid Sample View (First 5 records)</h4>
                  <span className="text-[10px] font-mono bg-indigo-50/60 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded border border-indigo-200/40 dark:border-indigo-900/40">
                    {exportRows.length} total items
                  </span>
                </div>

                <div className="flex-1 overflow-x-auto overflow-y-auto border border-slate-200/60 dark:border-slate-855 dark:border-slate-800/80 rounded-xl max-h-[300px] bg-slate-50/50 dark:bg-slate-950/30">
                  <table className="min-w-full text-xs text-left text-slate-655 dark:text-slate-400" style={{ tableLayout: 'fixed' }}>
                    <thead className="text-[10px] text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 sticky top-0 uppercase tracking-wider border-b border-slate-200/60 dark:border-slate-800">
                      <tr>
                        {exportColumns.filter(c => selectedColumns[c]).map((header) => (
                          <th 
                            key={header} 
                            style={{ width: `${exportColumnWidths[header] || 150}px`, minWidth: `${exportColumnWidths[header] || 150}px` }}
                            className="px-3 py-2 font-bold whitespace-nowrap overflow-hidden text-ellipsis transition-all duration-75"
                          >
                            {header}
                          </th>
                        ))}
                        {exportColumns.filter(c => selectedColumns[c]).length === 0 && (
                          <th className="px-3 py-4 text-center text-slate-400">No columns selected</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {exportRows.slice(0, 5).map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-white dark:hover:bg-slate-900/60 transition-colors">
                          {exportColumns.map((col, colIdx) => selectedColumns[col] ? (
                            <td 
                              key={colIdx} 
                              style={{ width: `${exportColumnWidths[col] || 150}px`, minWidth: `${exportColumnWidths[col] || 150}px`, maxWidth: `${exportColumnWidths[col] || 150}px` }}
                              className="px-3 py-2 text-slate-600 dark:text-slate-300 font-mono text-[11px] whitespace-nowrap overflow-hidden text-ellipsis transition-all duration-75"
                            >
                              {row[colIdx] || <em className="text-slate-400">N/A</em>}
                            </td>
                          ) : null)}
                        </tr>
                      ))}
                      {exportRows.length === 0 && (
                        <tr>
                          <td colSpan={exportColumns.length} className="px-3 py-8 text-center text-slate-400">
                            No loaded records available.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="mt-2 text-[10px] text-slate-555 dark:text-slate-500 italic flex items-center gap-1.5 font-medium">
                  <span>ℹ️ Slide the column width control to customize layout dimensions, which will persist in your exports.</span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-slate-200/60 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-950/30">
              <div className="text-xs text-slate-555 flex flex-wrap items-center gap-1.5 font-semibold text-slate-605 text-center sm:text-left">
                <span>Active Export File:</span>
                <span className="font-mono text-[10px] bg-slate-100 dark:bg-slate-855 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200/30">
                  {exportFileName || 'gcc_report'}.(csv/pdf)
                </span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setExportModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-850 dark:text-slate-300 rounded-xl text-xs font-bold font-sans text-slate-700 transition"
                >
                  Cancel
                </button>
                
                <button
                  type="button"
                  onClick={executePDFGenerate}
                  disabled={exportColumns.filter(c => selectedColumns[c]).length === 0}
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 border border-slate-200/70 dark:border-slate-700 rounded-xl text-xs font-bold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Printer size={13} className="text-indigo-650" />
                  <span>Download/Print PDF</span>
                </button>

                <button
                  type="button"
                  onClick={executeCSVGenerate}
                  disabled={exportColumns.filter(c => selectedColumns[c]).length === 0}
                  className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download size={13} />
                  <span>Download CSV</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
