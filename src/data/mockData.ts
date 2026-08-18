import { 
  Cadet, 
  TeacherProfile, 
  TimetableEntry, 
  HostelRoom, 
  MessRecord, 
  LeaveRecord, 
  DisciplineRecord, 
  HealthRecord, 
  CadetGrowth, 
  ExtraCurricularActivity, 
  ExamSchedule,
  CadetMarks
} from '../types';

export const initialCadets: Cadet[] = [
  // Class 8
  {
    id: "CC-2026-0801",
    kitNumber: "801",
    fullName: "Ayesha Bashir",
    dateOfBirth: "2013-05-14",
    cnicBForm: "17301-1111111-1",
    bloodGroup: "B+",
    photograph: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    entryYear: "2026",
    batch: "Batch 2026 - Class 8",
    language: "Pashto / Urdu",
    religion: "Islam",
    district: "Peshawar",
    division: "Peshawar Division",
    permanentAddress: "Main Peshawar Cantonment Road, Peshawar",
    postalAddress: "Girls Cadet College House, Peshawar Yard",
    classLevel: "8",
    section: "A",
    house: "Hafsa House",
    roomNo: "H-101",
    bedNo: "1",
    parentInfo: {
      fatherName: "Bashir Ahmad",
      motherName: "Fatima Bashir",
      contactInfo: "+92 333 1111111",
      emergencyContact: "+92 300 1111111",
      caste: "Yousafzai",
      sector: "Government Sector",
      cnicNumber: "17301-2222222-1",
      status: "Active",
      qualification: "M.A. Relations",
      professionalStatus: "Director Education",
      departmentName: "KP Education Dept",
      designation: "Assistant Director",
      grade: "Grade 18",
      officeNumber: "+92 91 1111111"
    },
    guardians: [{ name: "Imran Ahmad", contactNumber: "+92 321 1111111", relation: "Uncle" }],
    visitors: [{ name: "Bashir Ahmad", contactNumber: "+92 333 1111111", relation: "Father" }],
    financials: {
      monthlyIncome: 155000,
      annualIncome: 1860000,
      familyExpenditures: 75000,
      typeOfAccommodation: "Owned Flat",
      earningMembersDetails: "Father is government officer"
    }
  },
  {
    id: "CC-2026-0802",
    kitNumber: "802",
    fullName: "Fatima Shah",
    dateOfBirth: "2013-10-21",
    cnicBForm: "37405-2222222-2",
    bloodGroup: "O-",
    photograph: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    entryYear: "2026",
    batch: "Batch 2026 - Class 8",
    language: "Punjabi / Urdu",
    religion: "Islam",
    district: "Rawalpindi",
    division: "Rawalpindi Division",
    permanentAddress: "Chinar Colony, Westridge, Rawalpindi",
    postalAddress: "Girls Cadet College House, Sector A",
    classLevel: "8",
    section: "B",
    house: "Hafsa House",
    roomNo: "H-101",
    bedNo: "2",
    parentInfo: {
      fatherName: "Dr. Syed Shah",
      motherName: "Nadia Shah",
      contactInfo: "+92 345 2222222",
      emergencyContact: "+92 345 2222222",
      caste: "Syed",
      sector: "Healthcare",
      cnicNumber: "37405-3333333-3",
      status: "Active",
      qualification: "MBBS, FCPS",
      professionalStatus: "Medical Specialist",
      departmentName: "MH Rawalpindi",
      designation: "Assistant Professor",
      grade: "Grade 19",
      officeNumber: "+92 51 2222222"
    },
    guardians: [{ name: "Nabila Jameel", contactNumber: "+92 312 2222222", relation: "Aunt" }],
    visitors: [{ name: "Dr. Syed Shah", contactNumber: "+92 345 2222222", relation: "Father" }],
    financials: {
      monthlyIncome: 250000,
      annualIncome: 3000000,
      familyExpenditures: 120000,
      typeOfAccommodation: "Government Bungalow",
      earningMembersDetails: "Father is army medical officer"
    }
  },

  // Class 9
  {
    id: "CC-2026-0901",
    kitNumber: "901",
    fullName: "Zainab Afridi",
    dateOfBirth: "2012-04-05",
    cnicBForm: "17301-3333333-3",
    bloodGroup: "A+",
    photograph: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80",
    entryYear: "2026",
    batch: "Batch 2026 - Class 9",
    language: "Pashto / English",
    religion: "Islam",
    district: "Kohat",
    division: "Kohat Division",
    permanentAddress: "KDA Sector 2, Kohat",
    postalAddress: "Girls Cadet College House, Sector B",
    classLevel: "9",
    section: "A",
    house: "Ayesha House",
    roomNo: "A-201",
    bedNo: "1",
    parentInfo: {
      fatherName: "Kamran Khan Afridi",
      motherName: "Shazia Afridi",
      contactInfo: "+92 321 3333333",
      emergencyContact: "+92 321 3333333",
      caste: "Afridi",
      sector: "Border Security",
      cnicNumber: "17301-4444444-4",
      status: "Active",
      qualification: "BSc Engineering",
      professionalStatus: "Subedar Major",
      departmentName: "Frontier Corps",
      designation: "Warrant Officer",
      grade: "Grade 16",
      officeNumber: "+92 922 3333333"
    },
    guardians: [{ name: "Sher Afridi", contactNumber: "+92 301 3333333", relation: "Uncle" }],
    visitors: [{ name: "Kamran Khan Afridi", contactNumber: "+92 321 3333333", relation: "Father" }],
    financials: {
      monthlyIncome: 140000,
      annualIncome: 1680000,
      familyExpenditures: 65000,
      typeOfAccommodation: "Owned House",
      earningMembersDetails: "Father is Subedar in FC"
    }
  },
  {
    id: "CC-2026-0902",
    kitNumber: "902",
    fullName: "Mariam Jamil",
    dateOfBirth: "2012-09-18",
    cnicBForm: "35201-4444444-4",
    bloodGroup: "O+",
    photograph: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    entryYear: "2026",
    batch: "Batch 2026 - Class 9",
    language: "Punjabi / English",
    religion: "Islam",
    district: "Lahore",
    division: "Lahore Division",
    permanentAddress: "Gulberg III, Lahore",
    postalAddress: "GCC Campus Rooms, Lahore Wing",
    classLevel: "9",
    section: "B",
    house: "Ayesha House",
    roomNo: "A-201",
    bedNo: "2",
    parentInfo: {
      fatherName: "Jamil Asghar",
      motherName: "Sana Jamil",
      contactInfo: "+92 300 4444444",
      emergencyContact: "+92 300 4444444",
      caste: "Arain",
      sector: "Judicial / Law",
      cnicNumber: "35201-5555555-5",
      status: "Active",
      qualification: "LL.B, LL.M",
      professionalStatus: "Senior Advocate",
      departmentName: "Lahore High Court",
      designation: "Legal Counsel",
      grade: "N/A",
      officeNumber: "+92 42 4444444"
    },
    guardians: [{ name: "Rana Asghar", contactNumber: "+92 322 4444444", relation: "Paternal Uncle" }],
    visitors: [{ name: "Jamil Asghar", contactNumber: "+92 300 4444444", relation: "Father" }],
    financials: {
      monthlyIncome: 300000,
      annualIncome: 3600000,
      familyExpenditures: 150000,
      typeOfAccommodation: "Owned Townhouse",
      earningMembersDetails: "Father is practicing senior advocate"
    }
  },

  // Class 10
  {
    id: "CC-2026-0101",
    kitNumber: "101",
    fullName: "Amna Durrani",
    dateOfBirth: "2011-03-24",
    cnicBForm: "54401-5555555-5",
    bloodGroup: "AB+",
    photograph: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=150&q=80",
    entryYear: "2026",
    batch: "Batch 2026 - Class 10",
    language: "Balochi / Urdu",
    religion: "Islam",
    district: "Quetta",
    division: "Quetta Division",
    permanentAddress: "Sariab Road, Quetta",
    postalAddress: "Girls Cadet College House, Sector C",
    classLevel: "10",
    section: "A",
    house: "Khadija House",
    roomNo: "K-301",
    bedNo: "1",
    parentInfo: {
      fatherName: "Lal Khan Durrani",
      motherName: "Bibi Gul",
      contactInfo: "+92 323 5555555",
      emergencyContact: "+92 323 5555555",
      caste: "Durrani",
      sector: "Mining & Real Estate",
      cnicNumber: "54401-6666666-6",
      status: "Active",
      qualification: "B.A. Economics",
      professionalStatus: "Business Director",
      departmentName: "Durrani Coal Mines",
      designation: "CEO",
      grade: "N/A",
      officeNumber: "+92 81 5555555"
    },
    guardians: [{ name: "Jahangir Durrani", contactNumber: "+92 333 5555555", relation: "Brother" }],
    visitors: [{ name: "Lal Khan Durrani", contactNumber: "+92 323 5555555", relation: "Father" }],
    financials: {
      monthlyIncome: 450000,
      annualIncome: 5400000,
      familyExpenditures: 180000,
      typeOfAccommodation: "Estate House",
      earningMembersDetails: "Father manages coal operations and commercial leases"
    }
  },
  {
    id: "CC-2026-0102",
    kitNumber: "102",
    fullName: "Hafsa Yousaf",
    dateOfBirth: "2011-08-30",
    cnicBForm: "37405-6666666-6",
    bloodGroup: "A-",
    photograph: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    entryYear: "2026",
    batch: "Batch 2026 - Class 10",
    language: "Urdu / English",
    religion: "Islam",
    district: "Taxila",
    division: "Rawalpindi Division",
    permanentAddress: "Main Museum Road, Taxila",
    postalAddress: "Girls Cadet College, Sector C Rooms",
    classLevel: "10",
    section: "B",
    house: "Khadija House",
    roomNo: "K-301",
    bedNo: "2",
    parentInfo: {
      fatherName: "Colonel Yousaf Abbas",
      motherName: "Sonia Yousaf",
      contactInfo: "+92 311 6666666",
      emergencyContact: "+92 311 6666666",
      caste: "Rajput",
      sector: "Military Force",
      cnicNumber: "37405-7777777-7",
      status: "Active",
      qualification: "M.Phil Defense Studies",
      professionalStatus: "Serving Army Officer",
      departmentName: "GHQ Rawalpindi",
      designation: "Colonel GS",
      grade: "Grade 20",
      officeNumber: "+92 51 6666666"
    },
    guardians: [{ name: "Aasim Abbas", contactNumber: "+92 344 6666666", relation: "Uncle" }],
    visitors: [{ name: "Colonel Yousaf Abbas", contactNumber: "+92 311 6666666", relation: "Father" }],
    financials: {
      monthlyIncome: 280000,
      annualIncome: 3360000,
      familyExpenditures: 110000,
      typeOfAccommodation: "Cantonment Bungalow",
      earningMembersDetails: "Father is serving officer in Army"
    }
  },

  // Class 11
  {
    id: "CC-2026-0111",
    kitNumber: "111",
    fullName: "Khadija Baloch",
    dateOfBirth: "2010-02-12",
    cnicBForm: "51201-7777777-7",
    bloodGroup: "O+",
    photograph: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    entryYear: "2026",
    batch: "Batch 2026 - Class 11",
    language: "Balochi / Makrani",
    religion: "Islam",
    district: "Gwadar",
    division: "Makran Division",
    permanentAddress: "Main Jinnah Avenue, Gwadar",
    postalAddress: "Girls Cadet College House, Sector D",
    classLevel: "11",
    section: "A",
    house: "Hafsa House",
    roomNo: "H-102",
    bedNo: "1",
    parentInfo: {
      fatherName: "Tariq Baloch",
      motherName: "Amina Baloch",
      contactInfo: "+92 300 7777777",
      emergencyContact: "+92 300 7777777",
      caste: "Baloch",
      sector: "Shipping",
      cnicNumber: "51201-8888888-8",
      status: "Active",
      qualification: "BSc Maritime Laws",
      professionalStatus: "Cargo Superindent",
      departmentName: "Gwadar Port Authority",
      designation: "General Manager",
      grade: "Grade 19",
      officeNumber: "+92 86 7777777"
    },
    guardians: [{ name: "Wadood Baloch", contactNumber: "+92 321 7777777", relation: "Uncle" }],
    visitors: [{ name: "Tariq Baloch", contactNumber: "+92 300 7777777", relation: "Father" }],
    financials: {
      monthlyIncome: 220000,
      annualIncome: 2640000,
      familyExpenditures: 95000,
      typeOfAccommodation: "Rent Apartment",
      earningMembersDetails: "Father is GM Port operations"
    }
  },
  {
    id: "CC-2026-0112",
    kitNumber: "112",
    fullName: "Mahnoor Gul",
    dateOfBirth: "2010-08-25",
    cnicBForm: "14201-8888888-8",
    bloodGroup: "B+",
    photograph: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
    entryYear: "2026",
    batch: "Batch 2026 - Class 11",
    language: "Pashto / Hindko",
    religion: "Islam",
    district: "Abbottabad",
    division: "Hazara Division",
    permanentAddress: "Pine Valley Colony, Abbottabad",
    postalAddress: "Girls Cadet College Rooms, Sector D",
    classLevel: "11",
    section: "B",
    house: "Hafsa House",
    roomNo: "H-102",
    bedNo: "2",
    parentInfo: {
      fatherName: "Sajid Gul",
      motherName: "Saeeda Sajid",
      contactInfo: "+92 331 8888888",
      emergencyContact: "+92 331 8888888",
      caste: "Swati",
      sector: "Hotel Operations",
      cnicNumber: "14201-9999999-9",
      status: "Active",
      qualification: "M.B.A. Tourism",
      professionalStatus: "General Manager Hospitality",
      departmentName: "Abbottabad Heights",
      designation: "Managing Director",
      grade: "N/A",
      officeNumber: "+92 992 8888888"
    },
    guardians: [{ name: "Tahir Gul", contactNumber: "+92 300 8888888", relation: "Paternal Uncle" }],
    visitors: [{ name: "Sajid Gul", contactNumber: "+92 331 8888888", relation: "Father" }],
    financials: {
      monthlyIncome: 185000,
      annualIncome: 2220000,
      familyExpenditures: 80000,
      typeOfAccommodation: "Owned House",
      earningMembersDetails: "Father is MD in Tourism development firm"
    }
  },

  // Class 12
  {
    id: "CC-2026-0121",
    kitNumber: "121",
    fullName: "Sadeqa Khan",
    dateOfBirth: "2009-01-11",
    cnicBForm: "17301-9999999-9",
    bloodGroup: "O+",
    photograph: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    entryYear: "2026",
    batch: "Batch 2026 - Class 12",
    language: "Pashto / Urdu",
    religion: "Islam",
    district: "Mardan",
    division: "Mardan Division",
    permanentAddress: "Main Cantt Colony, Mardan",
    postalAddress: "Girls Cadet College House, Sector E",
    classLevel: "12",
    section: "A",
    house: "Ayesha House",
    roomNo: "A-202",
    bedNo: "1",
    parentInfo: {
      fatherName: "Asfandyar Khan",
      motherName: "Kulsoom Banu",
      contactInfo: "+92 321 9999999",
      emergencyContact: "+92 321 9999999",
      caste: "Khattak",
      sector: "Agriculture & Agro Industries",
      cnicNumber: "17301-0000000-0",
      status: "Active",
      qualification: "MSc Agriculture",
      professionalStatus: "Farm Estate Manager",
      departmentName: "Khattak Farms",
      designation: "Managing Partner",
      grade: "N/A",
      officeNumber: "+92 937 9999999"
    },
    guardians: [{ name: "Zafar Khan", contactNumber: "+92 345 9999999", relation: "Uncle" }],
    visitors: [{ name: "Asfandyar Khan", contactNumber: "+92 321 9999999", relation: "Father" }],
    financials: {
      monthlyIncome: 350000,
      annualIncome: 4200000,
      familyExpenditures: 140000,
      typeOfAccommodation: "Ancestral Farmhouse",
      earningMembersDetails: "Father manages extensive private orchards and agricultural processing export"
    }
  },
  {
    id: "CC-2026-0122",
    kitNumber: "122",
    fullName: "Laiba Noor",
    dateOfBirth: "2009-07-28",
    cnicBForm: "35201-0000000-0",
    bloodGroup: "B-",
    photograph: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=150&q=80",
    entryYear: "2026",
    batch: "Batch 2026 - Class 12",
    language: "Punjabi / Urdu",
    religion: "Islam",
    district: "Faisalabad",
    division: "Faisalabad Division",
    permanentAddress: "Sargodha Road, Faisalabad",
    postalAddress: "Girls Cadet College House, Sector E Rooms",
    classLevel: "12",
    section: "B",
    house: "Ayesha House",
    roomNo: "A-202",
    bedNo: "2",
    parentInfo: {
      fatherName: "Noor-ul-Hassan",
      motherName: "Farida Noor",
      contactInfo: "+92 300 0000000",
      emergencyContact: "+92 301 0000000",
      caste: "Sheikh",
      sector: "Textile Business",
      cnicNumber: "35201-1111111-1",
      status: "Active",
      qualification: "B.Com, MBA",
      professionalStatus: "Industrialist",
      departmentName: "Noor Textile Mills",
      designation: "Executive Director",
      grade: "N/A",
      officeNumber: "+92 41 0000000"
    },
    guardians: [{ name: "Majid Hassan", contactNumber: "+92 322 0000000", relation: "Uncle" }],
    visitors: [{ name: "Noor-ul-Hassan", contactNumber: "+92 300 0000000", relation: "Father" }],
    financials: {
      monthlyIncome: 500000,
      annualIncome: 6000000,
      familyExpenditures: 200000,
      typeOfAccommodation: "Owned VIP Bungalow",
      earningMembersDetails: "Father owns and leads private textile mill operations"
    }
  }
];

export const initialTeachers: TeacherProfile[] = [
  {
    id: "TCH-001",
    fullName: "Lt. Col (R) Dr. Naheed Jamil",
    contactNumber: "+92 333 4817263",
    email: "naheed.jamil@gcc.edu",
    qualification: "Ph.D. in British Literature (Ex-Army Education Corps)",
    assignedSubjects: ["English Literature", "Communication Skills"],
    classAllocations: [
      { classLevel: "11", section: "A" },
      { classLevel: "12", section: "A" },
      { classLevel: "10", section: "B" }
    ],
    photograph: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=150&q=80",
    dateOfJoining: "2018-09-10",
    designation: "Associate Professor",
    department: "English",
    status: "Head of Department",
    employment: "Regular"
  },
  {
    id: "TCH-002",
    fullName: "Professor Amna Batool",
    contactNumber: "+92 301 9283120",
    email: "amna.batool@gcc.edu",
    qualification: "M.Sc. Physics (Gold Medalist, Punjab University)",
    assignedSubjects: ["Physics", "General Science"],
    classAllocations: [
      { classLevel: "9", section: "A" },
      { classLevel: "10", section: "A" },
      { classLevel: "11", section: "B" },
      { classLevel: "12", section: "B" }
    ],
    photograph: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    dateOfJoining: "2020-02-15",
    designation: "Professor",
    department: "Physics",
    status: "Faculty Member",
    employment: "Regular"
  },
  {
    id: "TCH-003",
    fullName: "Major (R) Yasmin Zehra",
    contactNumber: "+92 344 1928371",
    email: "yasmin.zehra@gcc.edu",
    qualification: "M.Sc. Mathematics, PGD in Educational Leadership",
    assignedSubjects: ["Mathematics", "Calculus"],
    classAllocations: [
      { classLevel: "8", section: "A" },
      { classLevel: "9", section: "B" },
      { classLevel: "10", section: "C" },
      { classLevel: "12", section: "A" }
    ],
    photograph: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
    dateOfJoining: "2021-08-01",
    designation: "Lecturer",
    department: "Mathematics",
    status: "Faculty Member",
    employment: "Contract"
  },
  {
    id: "TCH-004",
    fullName: "Miss Maryam Sadiq",
    contactNumber: "+92 312 8374102",
    email: "maryam@gcc.edu",
    qualification: "M.Phil Chemistry, Quaid-e-Azam University",
    assignedSubjects: ["Chemistry", "Organic Labs"],
    classAllocations: [
      { classLevel: "9", section: "C" },
      { classLevel: "10", section: "A" },
      { classLevel: "11", section: "A" },
      { classLevel: "12", section: "C" }
    ],
    photograph: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=150&q=80",
    dateOfJoining: "2023-01-10",
    designation: "Lecturer",
    department: "Chemistry",
    status: "Faculty Member",
    employment: "Contract"
  }
];

export const initialHealthRecords: HealthRecord[] = [
  {
    id: "HLT-801",
    kitNumber: "801",
    medicalHistory: "Healthy. Occasional reports of sinus flare-ups in winter.",
    lastCheckupDate: "2026-03-10",
    vaccinations: ["COVID-19 Booster 1 & 2", "Hepatitis B Complete", "Typhoid Standard"],
    allergies: ["Penicillin", "Dust mites"],
    medicalConditions: ["Allergic Rhinitis"],
    currentTreatment: "None (Primalan syr, only on demand)"
  },
  {
    id: "HLT-901",
    kitNumber: "901",
    medicalHistory: "Stamina test excellent. Complained of minor shin splints during cross country drills.",
    lastCheckupDate: "2026-05-15",
    vaccinations: ["COVID-19 Full", "Hepatitis B Standard", "Meningitis Booster"],
    allergies: ["Peanuts", "Pollen"],
    medicalConditions: ["Exercise-induced Shin Splints"],
    currentTreatment: "Physiotherapy stretch regimen thrice a week"
  },
  {
    id: "HLT-101",
    kitNumber: "101",
    medicalHistory: "Very fit. Member of the senior basketball team. High pain tolerance.",
    lastCheckupDate: "2026-02-18",
    vaccinations: ["COVID-19 Standard", "Hepatitis B Complete", "Tetanus Tdap Booster"],
    allergies: ["None"],
    medicalConditions: ["None"],
    currentTreatment: "Multi-vitamins daily"
  },
  {
    id: "HLT-111",
    kitNumber: "111",
    medicalHistory: "Fit, asthma triggers in extreme cold conditions.",
    lastCheckupDate: "2026-04-01",
    vaccinations: ["COVID-19 booster", "Influenza yearly shot"],
    allergies: ["Sulphur Drugs"],
    medicalConditions: ["Mild Asthma"],
    currentTreatment: "Inhaler (Ventolin) carried in bag for physical emergencies"
  }
];

export const initialCadetGrowths: CadetGrowth[] = [
  {
    kitNumber: "801",
    records: [
      { year: 2026, weightKg: 42, heightCm: 148, photographUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80" }
    ]
  },
  {
    kitNumber: "901",
    records: [
      { year: 2026, weightKg: 47, heightCm: 152, photographUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" }
    ]
  },
  {
    kitNumber: "101",
    records: [
      { year: 2026, weightKg: 53, heightCm: 158, photographUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80" }
    ]
  },
  {
    kitNumber: "111",
    records: [
      { year: 2026, weightKg: 44, heightCm: 150, photographUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80" }
    ]
  }
];

export const initialExtraCurriers: ExtraCurricularActivity[] = [
  {
    id: "EX-1",
    kitNumber: "801",
    category: "Sports",
    name: "Swimming Club",
    achievements: "Gold Medal in 50m Breaststroke",
    date: "2026-04-12"
  },
  {
    id: "EX-2",
    kitNumber: "101",
    category: "Sports",
    name: "College Basketball Team",
    achievements: "Tournament Champion Trophy",
    date: "2026-05-05"
  },
  {
    id: "EX-3",
    kitNumber: "901",
    category: "Clubs",
    name: "Dramatic Club",
    achievements: "2nd Runner Up overall in Debate Competition",
    date: "2026-05-30"
  },
  {
    id: "EX-4",
    kitNumber: "111",
    category: "Debates",
    name: "Declamation Society",
    achievements: "Best Speaker Award 2026",
    date: "2026-06-01"
  }
];

export const initialExams: ExamSchedule[] = [
  { id: "SCH-001", examType: "CP1", classLevel: "11", subject: "English Literature", date: "2026-06-25", time: "08:30 - 10:00", location: "Exam Hall A" },
  { id: "SCH-002", examType: "CP1", classLevel: "11", subject: "Physics", date: "2026-06-26", time: "08:30 - 10:00", location: "Exam Hall A" },
  { id: "SCH-003", examType: "CP1", classLevel: "11", subject: "Chemistry", date: "2026-06-27", time: "08:30 - 10:00", location: "Science Wing Hall" },
  { id: "SCH-004", examType: "Midterm Examination", classLevel: "11", subject: "Calculus", date: "2026-07-15", time: "09:00 - 11:30", location: "Central Auditorium" }
];

export const initialHostelRooms: HostelRoom[] = [
  { house: "Hafsa House", roomNumber: "H-101", capacity: 4, allocatedCadets: ["801", "802"] },
  { house: "Hafsa House", roomNumber: "H-102", capacity: 4, allocatedCadets: ["111", "112"] },
  { house: "Ayesha House", roomNumber: "A-201", capacity: 4, allocatedCadets: ["901", "902"] },
  { house: "Ayesha House", roomNumber: "A-202", capacity: 4, allocatedCadets: ["121", "122"] },
  { house: "Khadija House", roomNumber: "K-301", capacity: 4, allocatedCadets: ["101", "102"] }
];

export const initialMessMenus: MessRecord[] = [
  { id: "MESS-1", day: "Monday", mealType: "Breakfast", menuItems: "Oatmeal, Boiled Egg, Slice with Jam, Tea / Milk", caloriesKcal: 450 },
  { id: "MESS-2", day: "Monday", mealType: "Lunch", menuItems: "Chicken Biryani, Raita, Fresh Green Salad", caloriesKcal: 720 },
  { id: "MESS-3", day: "Monday", mealType: "Dinner", menuItems: "Dal Maash, Chapati, Mint Chutney, Gajar Halwa", caloriesKcal: 580 },
  { id: "MESS-4", day: "Tuesday", mealType: "Breakfast", menuItems: "Suzy Halwa, Puri, Chana Masala, Milk tea", caloriesKcal: 650 },
  { id: "MESS-5", day: "Tuesday", mealType: "Lunch", menuItems: "Beef Pulao, Seasonal salad", caloriesKcal: 750 },
  { id: "MESS-6", day: "Tuesday", mealType: "Dinner", menuItems: "Palak Paneer, White Rice, Baked pudding", caloriesKcal: 610 }
];

export const initialLeaveRecords: LeaveRecord[] = [
  { id: "LV-001", kitNumber: "801", leaveType: "Weekend visit", departureDate: "2026-06-12", returnDate: "2026-06-14", status: "Returned", remarks: "Spent weekend with parents, reported back on-time." },
  { id: "LV-002", kitNumber: "901", leaveType: "Outing", departureDate: "2026-06-18", returnDate: "2026-06-18", status: "Approved", remarks: "Medical visit. Outing card issued." },
  { id: "LV-003", kitNumber: "101", leaveType: "Emergency", departureDate: "2026-06-16", returnDate: "2026-06-20", status: "Approved", remarks: "Granted compassionate leave for family event." }
];

export const initialDisciplineRecords: DisciplineRecord[] = [
  {
    id: "DISC-101",
    kitNumber: "801",
    type: "Reward",
    title: "Best Cleanliness Award",
    description: "Awarded 1st prize for maintaining the cleanest cabinet in Hafsa House.",
    date: "2026-05-18",
    severity: "Low",
    authority: "Hostel Warden",
    status: "Awarded"
  },
  {
    id: "DISC-102",
    kitNumber: "901",
    type: "Punishment",
    title: "Late Fall-in Parade",
    description: "Reported late to physical training muster. Extra drill supervisions assigned.",
    date: "2026-06-05",
    severity: "Medium",
    authority: "Drill Havaldar",
    status: "Solved"
  },
  {
    id: "DISC-103",
    kitNumber: "101",
    type: "Reward",
    title: "Exemplary character badge",
    description: "Honored for guiding junior class 8 cadets in academic sessions.",
    date: "2026-05-30",
    severity: "High",
    authority: "College Principal",
    status: "Awarded"
  }
];

export const initialCadetMarks: CadetMarks[] = [
  {
    id: "M-801-CP1",
    kitNumber: "801",
    examType: "CP1",
    academicYear: "2026",
    classLevel: "8",
    section: "A",
    subjects: {
      "English Literature": { subject: "English Literature", obtainedMarks: 21, totalMarks: 25, remarks: "Excellent essay structure" },
      "General Science": { subject: "General Science", obtainedMarks: 19, totalMarks: 25, remarks: "Good conceptual clarity" },
      "Mathematics": { subject: "Mathematics", obtainedMarks: 23, totalMarks: 25, remarks: "Brilliant numerical accuracy" }
    }
  },
  {
    id: "M-901-CP1",
    kitNumber: "901",
    examType: "CP1",
    academicYear: "2026",
    classLevel: "9",
    section: "A",
    subjects: {
      "English Literature": { subject: "English Literature", obtainedMarks: 23, totalMarks: 25, remarks: "Outstanding vocabulary" },
      "Physics": { subject: "Physics", obtainedMarks: 18, totalMarks: 25, remarks: "Solid work in Mechanics" },
      "Mathematics": { subject: "Mathematics", obtainedMarks: 20, totalMarks: 25, remarks: "Showed effort" }
    }
  },
  {
    id: "M-101-CP1",
    kitNumber: "101",
    examType: "CP1",
    academicYear: "2026",
    classLevel: "10",
    section: "A",
    subjects: {
      "English Literature": { subject: "English Literature", obtainedMarks: 22, totalMarks: 25, remarks: "Consistent" },
      "Physics": { subject: "Physics", obtainedMarks: 21, totalMarks: 25, remarks: "Great work" },
      "Mathematics": { subject: "Mathematics", obtainedMarks: 21, totalMarks: 25, remarks: "Good algebraic work" },
      "Chemistry": { subject: "Chemistry", obtainedMarks: 22, totalMarks: 25, remarks: "Impressive lab results" }
    }
  }
];

export const initialTimetable: TimetableEntry[] = [
  { id: "T-1", classLevel: "11", section: "A", day: "Monday", period: 1, time: "08:00 - 08:45", subject: "English Literature", teacherId: "TCH-001", roomNumber: "Room 101" },
  { id: "T-2", classLevel: "11", section: "A", day: "Monday", period: 2, time: "08:45 - 09:30", subject: "Physics", teacherId: "TCH-002", roomNumber: "Lab B" },
  { id: "T-3", classLevel: "11", section: "A", day: "Monday", period: 3, time: "09:30 - 10:15", subject: "Mathematics", teacherId: "TCH-003", roomNumber: "Room 101" },
  { id: "T-4", classLevel: "11", section: "A", day: "Monday", period: 4, time: "10:45 - 11:30", subject: "Chemistry", teacherId: "TCH-004", roomNumber: "Lab C" }
];
