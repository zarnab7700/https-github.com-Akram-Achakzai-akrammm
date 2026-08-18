import React, { useState } from 'react';
import { 
  ClipboardList, 
  Users, 
  Search, 
  Plus, 
  X, 
  Edit, 
  Trash2, 
  Sparkles, 
  Clock, 
  Calendar, 
  Check, 
  CheckCircle, 
  AlertTriangle, 
  User, 
  BookOpen, 
  Award, 
  Bookmark, 
  RotateCw,
  Home,
  Briefcase,
  FileText,
  CheckSquare,
  ArrowDownToLine,
  Bell,
  Mail,
  Send,
  ShieldCheck
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { FacultyDuty, SubstituteClass, TeacherProfile, ClassLevel, SectionName, UserRole, FacultyDutyType } from '../types';

interface FacultyDutiesModuleProps {
  teachers: TeacherProfile[];
  duties: FacultyDuty[];
  setDuties: React.Dispatch<React.SetStateAction<FacultyDuty[]>>;
  substitutes: SubstituteClass[];
  setSubstitutes: React.Dispatch<React.SetStateAction<SubstituteClass[]>>;
  activeRole: UserRole;
}

export default function FacultyDutiesModule({
  teachers,
  duties,
  setDuties,
  substitutes,
  setSubstitutes,
  activeRole
}: FacultyDutiesModuleProps) {
  // Master Tab state: 'roster' (All assignments) | 'substitutes' (Substitute Class tracker) | 'clubs' (Clubs & Houses info)
  const [activeTab, setActiveTab] = useState<'roster' | 'substitutes' | 'clubs'>('roster');

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDutyType, setFilterDutyType] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');

  // Form states for new Duty Assignment
  const [showAddDutyModal, setShowAddDutyModal] = useState(false);
  const [editingDutyId, setEditingDutyId] = useState<string | null>(null);
  
  const [selectedTeacherId, setSelectedTeacherId] = useState(teachers[0]?.id || '');
  const [dutyType, setDutyType] = useState<FacultyDutyType>('Club in charge');
  const [assignmentDetails, setAssignmentDetails] = useState('');
  const [assignedDate, setAssignedDate] = useState(new Date().toISOString().split('T')[0]);
  const [dutyStatus, setDutyStatus] = useState<'Active' | 'Relieved'>('Active');

  // Sub-states for dropdown-driven details
  const [classInChargeLevel, setClassInChargeLevel] = useState<string>('10');
  const [classInChargeSection, setClassInChargeSection] = useState<string>('A');

  const [substituteSubject, setSubstituteSubject] = useState<string>('Physics');
  const [substituteClassLevel, setSubstituteClassLevel] = useState<ClassLevel>('10');
  const [substituteSection, setSubstituteSection] = useState<SectionName>('A');
  const [substituteOnLeaveTeacherName, setSubstituteOnLeaveTeacherName] = useState<string>('');

  // Form states for Substitute Class logs
  const [showAddSubModal, setShowAddSubModal] = useState(false);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);

  const [absentTeacherName, setAbsentTeacherName] = useState('');
  const [substituteTeacherId, setSubstituteTeacherId] = useState(teachers[0]?.id || '');
  const [subClassLevel, setSubClassLevel] = useState<ClassLevel>('10');
  const [subSection, setSubSection] = useState<SectionName>('A');
  const [subPeriod, setSubPeriod] = useState<number>(1);
  const [subDate, setSubDate] = useState(new Date().toISOString().split('T')[0]);
  const [subReason, setSubReason] = useState('');
  const [subSubject, setSubSubject] = useState('');
  const [subStatus, setSubStatus] = useState<'Scheduled' | 'Completed' | 'Cancelled'>('Scheduled');

  // Automated notification states & triggers
  const [triggeredNotifications, setTriggeredNotifications] = useState<any[]>([
    {
      id: 'NOTIF-1',
      timestamp: new Date(Date.now() - 3600000 * 4).toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
      type: 'success',
      title: 'Substitute Notification Triggered',
      message: 'Class 10-A Maths coverage alert dispatched to designated substitute Ms. Sadia Khan and Examination Cell.',
      recipients: ['Ms. Sadia Khan (Substitute Teacher)', 'Examination Cell (exam.cell@gccq.edu.pk)']
    },
    {
      id: 'NOTIF-2',
      timestamp: new Date(Date.now() - 3600000 * 24).toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
      type: 'info',
      title: 'Examination Cell Synchronization',
      message: 'Logged classroom coverage by Ms. Amna Tariq, dispatched to Central Examination Desk.',
      recipients: ['Ms. Amna Tariq (Substitute Teacher)', 'Examination Cell']
    }
  ]);
  const [toastNotification, setToastNotification] = useState<any | null>(null);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);

  const fireNotification = (title: string, message: string, recipients: string[], type: 'info' | 'success' | 'alert' = 'success') => {
    const newNotif = {
      id: `NOTIF-${Date.now()}`,
      timestamp: new Date().toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
      type,
      title,
      message,
      recipients
    };
    setTriggeredNotifications(prev => [newNotif, ...prev]);
    setToastNotification(newNotif);
    // Auto-dismiss toast in 8 seconds
    setTimeout(() => {
      setToastNotification(prev => prev?.id === newNotif.id ? null : prev);
    }, 8000);
  };

  const classes: ClassLevel[] = ['8', '9', '10', '11', '12'];
  const sections: SectionName[] = ['A', 'B', 'C'];
  const dutyTypes: FacultyDutyType[] = [
    'House Master', 
    'Club in charge', 
    'Section Head', 
    'Director of Studies', 
    'Class in charge', 
    'Examination Cell',
    'Substitute Class'
  ];

  const preDefinedClubs = [
    'Computer', 'Camera', 'Digital Marketing', 'Fashion Designing', 
    'Beautician', 'Biology', 'Chemistry', 'Physics', 'Gardening', 
    'Drama', 'Urdu Literature', 'English Literature', 'Debate', 
    'Music', 'Fine Arts'
  ];

  const writeAllowed = ['Admin', 'Principal', 'Director of Studies (DoS)', 'Section Head', 'College Administration Office'].includes(activeRole);

  // -------------------------------------------------------------
  // CRUD Handlers for Duty Assignment
  // -------------------------------------------------------------
  const handleStartAddDuty = () => {
    setEditingDutyId(null);
    setSelectedTeacherId(teachers[0]?.id || '');
    setDutyType('Club in charge');
    setAssignmentDetails('Computer');
    setAssignedDate(new Date().toISOString().split('T')[0]);
    setDutyStatus('Active');
    setClassInChargeLevel('10');
    setClassInChargeSection('A');
    setSubstituteSubject('Physics');
    setSubstituteClassLevel('10');
    setSubstituteSection('A');
    setSubstituteOnLeaveTeacherName('');
    setShowAddDutyModal(true);
  };

  const handleStartEditDuty = (duty: FacultyDuty) => {
    setEditingDutyId(duty.id);
    setSelectedTeacherId(duty.teacherId);
    setDutyType(duty.dutyType);
    setAssignmentDetails(duty.assignmentDetails);
    setAssignedDate(duty.assignedDate);
    setDutyStatus(duty.status);

    if (duty.dutyType === 'Class in charge') {
      const matchLevel = duty.assignmentDetails.match(/Class\s+(\d+)/i);
      const matchSection = duty.assignmentDetails.match(/Section\s+([A-C])/i);
      if (matchLevel) {
        setClassInChargeLevel(matchLevel[1]);
      } else {
        setClassInChargeLevel('10');
      }
      if (matchSection) {
        setClassInChargeSection(matchSection[1].toUpperCase());
      } else {
        setClassInChargeSection('A');
      }
    } else if (duty.dutyType === 'Substitute Class') {
      const matchSubj = duty.assignmentDetails.match(/Subject:\s*([^,]+)/i);
      const matchClass = duty.assignmentDetails.match(/Class:\s*([^-]+)-([A-C])/i);
      const matchLeave = duty.assignmentDetails.match(/On Leave:\s*([^,]+)/i);
      if (matchSubj) {
        setSubstituteSubject(matchSubj[1].trim());
      } else {
        setSubstituteSubject('Physics');
      }
      if (matchClass) {
        setSubstituteClassLevel(matchClass[1].trim() as any);
        setSubstituteSection(matchClass[2].trim() as any);
      } else {
        setSubstituteClassLevel('10');
        setSubstituteSection('A');
      }
      if (matchLeave) {
        setSubstituteOnLeaveTeacherName(matchLeave[1].trim());
      } else {
        setSubstituteOnLeaveTeacherName('');
      }
    } else {
      setClassInChargeLevel('10');
      setClassInChargeSection('A');
      setSubstituteSubject('Physics');
      setSubstituteClassLevel('10');
      setSubstituteSection('A');
      setSubstituteOnLeaveTeacherName('');
    }
    setShowAddDutyModal(true);
  };

  const handleDutyTypeChange = (newType: FacultyDutyType) => {
    setDutyType(newType);
    if (newType === 'House Master') {
      setAssignmentDetails('Hafsa house');
    } else if (newType === 'Club in charge') {
      setAssignmentDetails('Computer');
    } else if (newType === 'Section Head') {
      setAssignmentDetails('Class 8');
    } else if (newType === 'Director of Studies') {
      setAssignmentDetails('QCCQ');
    } else if (newType === 'Class in charge') {
      setClassInChargeLevel('10');
      setClassInChargeSection('A');
      setAssignmentDetails('Class 10 Section A');
    } else if (newType === 'Examination Cell') {
      setAssignmentDetails('Controller of Examinations');
    } else if (newType === 'Substitute Class') {
      setSubstituteSubject('Physics');
      setSubstituteClassLevel('10');
      setSubstituteSection('A');
      setSubstituteOnLeaveTeacherName('');
      setAssignmentDetails('On Leave: N/A, Subject: Physics, Class: 10-A');
    }
  };

  const handleSaveDuty = (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalDetails = assignmentDetails;
    if (dutyType === 'Class in charge') {
      finalDetails = `Class ${classInChargeLevel} Section ${classInChargeSection}`;
    } else if (dutyType === 'Substitute Class') {
      finalDetails = `On Leave: ${substituteOnLeaveTeacherName || 'N/A'}, Subject: ${substituteSubject}, Class: ${substituteClassLevel}-${substituteSection}`;
    }

    if (!finalDetails.trim()) {
      alert('Please fill out the assignment details.');
      return;
    }

    const teacher = teachers.find(t => t.id === selectedTeacherId);
    const teacherName = teacher ? teacher.fullName : 'Unknown Instructor';

    if (editingDutyId) {
      setDuties(prev => prev.map(d => d.id === editingDutyId ? {
        ...d,
        teacherId: selectedTeacherId,
        teacherName,
        dutyType,
        assignmentDetails: finalDetails,
        assignedDate,
        status: dutyStatus
      } : d));
      if (dutyType === 'Substitute Class') {
        fireNotification(
          'Substitute Class Duty Updated',
          `UPDATED: Class coverage details updated for Class ${substituteClassLevel}-${substituteSection} on ${assignedDate}. Designated Substitute: ${teacherName} is covering "${substituteSubject}" for ${substituteOnLeaveTeacherName || 'N/A'} (on leave).`,
          [`${teacherName} (Designated Substitute)`, 'Examination Cell (exam.cell@gccq.edu.pk)', 'DoS Desk'],
          'info'
        );
      }
    } else {
      const newDuty: FacultyDuty = {
        id: `DUTY-${Date.now()}`,
        dutyType,
        teacherId: selectedTeacherId,
        teacherName,
        assignmentDetails: finalDetails,
        assignedDate,
        status: 'Active'
      };
      setDuties(prev => [newDuty, ...prev]);
      if (dutyType === 'Substitute Class') {
        fireNotification(
          'Automated Substitute Duty Allocation',
          `ALERT: ${teacherName} has been designated as the substitute instructor covering "${substituteSubject}" for ${substituteOnLeaveTeacherName || 'N/A'} (on leave) for Class ${substituteClassLevel}-${substituteSection} on ${assignedDate}.`,
          [`${teacherName} (Designated Substitute)`, 'Examination Cell (exam.cell@gccq.edu.pk)'],
          'success'
        );
      }
    }

    setShowAddDutyModal(false);
  };

  const handleDeleteDuty = (id: string) => {
    if (window.confirm('Are you sure you want to revoke or delete this duty assignment?')) {
      setDuties(prev => prev.filter(d => d.id !== id));
    }
  };

  // -------------------------------------------------------------
  // CRUD Handlers for Substitutes
  // -------------------------------------------------------------
  const handleStartAddSub = () => {
    setEditingSubId(null);
    setAbsentTeacherName('');
    setSubstituteTeacherId(teachers[0]?.id || '');
    setSubClassLevel('10');
    setSubSection('A');
    setSubPeriod(1);
    setSubDate(new Date().toISOString().split('T')[0]);
    setSubReason('On Casual Leave');
    setSubSubject('Physics');
    setSubStatus('Scheduled');
    setShowAddSubModal(true);
  };

  const handleStartEditSub = (sub: SubstituteClass) => {
    setEditingSubId(sub.id);
    setAbsentTeacherName(sub.absentTeacherName);
    setSubstituteTeacherId(sub.substituteTeacherId);
    setSubClassLevel(sub.classLevel);
    setSubSection(sub.section);
    setSubPeriod(sub.period);
    setSubDate(sub.date);
    setSubReason(sub.reason);
    setSubSubject(sub.subject || '');
    setSubStatus(sub.status);
    setShowAddSubModal(true);
  };

  const handleSaveSubstitute = (e: React.FormEvent) => {
    e.preventDefault();

    if (!absentTeacherName.trim()) {
      alert('Please enter the name of the absent faculty member.');
      return;
    }

    const subTeacher = teachers.find(t => t.id === substituteTeacherId);
    const substituteTeacherName = subTeacher ? subTeacher.fullName : 'Substitute Instructor';

    if (editingSubId) {
      setSubstitutes(prev => prev.map(s => s.id === editingSubId ? {
        ...s,
        absentTeacherName,
        substituteTeacherId,
        substituteTeacherName,
        classLevel: subClassLevel,
        section: subSection,
        period: subPeriod,
        date: subDate,
        reason: subReason,
        subject: subSubject,
        status: subStatus
      } : s));
      fireNotification(
        'Substitute Class Record Updated',
        `UPDATED: Class coverage details updated for Class ${subClassLevel}-${subSection} (Period ${subPeriod}) on ${subDate}. Designated Substitute: ${substituteTeacherName} is covering "${subSubject}" for ${absentTeacherName} (on leave: ${subReason}).`,
        [`${substituteTeacherName} (Designated Substitute)`, 'Examination Cell (exam.cell@gccq.edu.pk)', 'DoS Desk'],
        'info'
      );
    } else {
      const newSub: SubstituteClass = {
        id: `SUB-${Date.now()}`,
        absentTeacherId: 'ABS-TCH',
        absentTeacherName,
        substituteTeacherId,
        substituteTeacherName,
        classLevel: subClassLevel,
        section: subSection,
        period: subPeriod,
        date: subDate,
        reason: subReason,
        subject: subSubject,
        status: subStatus
      };
      setSubstitutes(prev => [newSub, ...prev]);
      fireNotification(
        'Automated Substitution Scheduled',
        `ALERT: ${substituteTeacherName} has been assigned to cover "${subSubject}" for ${absentTeacherName} (on leave: ${subReason}) for Class ${subClassLevel}-${subSection} (Period ${subPeriod}) on ${subDate}.`,
        [`${substituteTeacherName} (Designated Substitute)`, 'Examination Cell (exam.cell@gccq.edu.pk)'],
        'success'
      );
    }

    setShowAddSubModal(false);
  };

  const handleDeleteSub = (id: string) => {
    if (window.confirm('Are you sure you want to remove this substitute class record?')) {
      setSubstitutes(prev => prev.filter(s => s.id !== id));
    }
  };

  // -------------------------------------------------------------
  // Calculations / Analytics
  // -------------------------------------------------------------
  const activeHouseMasters = duties.filter(d => d.dutyType === 'House Master' && d.status === 'Active').length;
  const activeClubs = duties.filter(d => d.dutyType === 'Club in charge' && d.status === 'Active').length;
  const activeSubs = substitutes.filter(s => s.status === 'Scheduled').length;
  const totalDuties = duties.filter(d => d.status === 'Active').length;

  const filteredDuties = duties.filter(d => {
    const matchesSearch = d.teacherName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          d.assignmentDetails.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterDutyType === 'All' || d.dutyType === filterDutyType;
    const matchesStatus = filterStatus === 'All' || d.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const filteredSubstitutes = substitutes.filter(s => {
    return s.absentTeacherName.toLowerCase().includes(searchTerm.toLowerCase()) || 
           s.substituteTeacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           s.reason.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;
      const printableWidth = pageWidth - (margin * 2);

      let currentY = 18;

      let title = "";
      let headers: string[] = [];
      let rows: any[][] = [];

      if (activeTab === 'roster') {
        title = "Faculty Administrative Duties Roster";
        headers = ["Instructor Name", "Assigned Duty Desk", "Allocation Details", "Assigned Date", "Status"];
        rows = filteredDuties.map(d => [
          d.teacherName,
          d.dutyType,
          d.assignmentDetails,
          d.assignedDate,
          d.status
        ]);
      } else if (activeTab === 'substitutes') {
        title = "Faculty Substitution Roster & Class Logs";
        headers = ["Absent Teacher", "Substitute Teacher", "Subject", "Class", "Section", "Period", "Date", "Reason", "Status"];
        rows = filteredSubstitutes.map(s => [
          s.absentTeacherName,
          s.substituteTeacherName,
          s.subject || '--',
          `Class ${s.classLevel}`,
          s.section,
          `Period ${s.period}`,
          s.date,
          s.reason,
          s.status
        ]);
      } else {
        title = "Predefined Clubs & Houses Registry";
        headers = ["Category", "Assigned Role", "In-Charge Faculty", "Status"];
        
        const houseNames = ['Hafsa house', 'Ayesha house', 'Khadija House'];
        houseNames.forEach(houseName => {
          const assigned = duties.find(d => d.dutyType === 'House Master' && d.assignmentDetails.toLowerCase().includes(houseName.toLowerCase()) && d.status === 'Active');
          rows.push([
            "Cadet House",
            houseName,
            assigned ? assigned.teacherName : "None Assigned",
            assigned ? "Active" : "Vacant"
          ]);
        });

        preDefinedClubs.forEach(club => {
          const assigned = duties.find(d => d.dutyType === 'Club in charge' && d.assignmentDetails.toLowerCase().includes(club.toLowerCase()) && d.status === 'Active');
          rows.push([
            "Student Club",
            `${club} Club`,
            assigned ? assigned.teacherName : "None Assigned",
            assigned ? "Active" : "Vacant"
          ]);
        });
      }

      const drawHeader = (pageNum: number) => {
        // Dark Indigo primary header box
        doc.setFillColor(30, 27, 75);
        doc.rect(margin, currentY, printableWidth, 16, 'F');

        // Main college identifier text
        doc.setTextColor(255, 255, 255);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(14);
        doc.text("GIRLS CADET COLLEGE QUETTA", margin + 6, currentY + 10.5);

        // Sub-badge system
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8);
        doc.text("OFFICIAL REGISTRY SYSTEM", margin + printableWidth - 62, currentY + 10.5);

        currentY += 23;

        // Document specific title
        doc.setTextColor(17, 24, 39);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(11);
        doc.text(title.toUpperCase(), margin, currentY);

        // Date and registry tracking
        doc.setTextColor(107, 114, 128);
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8.5);
        const dateStr = `Generated on: ${new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}  |  Administrative Duties  |  Page ${pageNum}`;
        doc.text(dateStr, margin, currentY + 5.5);

        // Accent divider line
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(margin, currentY + 10, margin + printableWidth, currentY + 10);

        currentY += 15;
      };

      const colWidths = headers.map(() => printableWidth / headers.length);

      const drawTableHeaderRow = () => {
        doc.setFillColor(243, 244, 246);
        doc.rect(margin, currentY, printableWidth, 8, 'F');
        doc.setDrawColor(209, 213, 219);
        doc.setLineWidth(0.2);
        doc.line(margin, currentY, margin + printableWidth, currentY);
        doc.line(margin, currentY + 8, margin + printableWidth, currentY + 8);

        doc.setTextColor(55, 65, 81);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);

        let currentX = margin;
        headers.forEach((headerStr, idx) => {
          doc.text(headerStr, currentX + 2, currentY + 5.5);
          currentX += colWidths[idx];
        });

        currentY += 8;
      };

      let pageNum = 1;
      drawHeader(pageNum);
      drawTableHeaderRow();

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7.5);

      rows.forEach((row, rowIndex) => {
        if (currentY > pageHeight - 25) {
          doc.addPage();
          pageNum++;
          currentY = 18;
          drawHeader(pageNum);
          drawTableHeaderRow();
          doc.setFont('Helvetica', 'normal');
          doc.setFontSize(7.5);
        }

        const isAlternate = rowIndex % 2 === 1;
        if (isAlternate) {
          doc.setFillColor(249, 250, 251);
          doc.rect(margin, currentY, printableWidth, 7, 'F');
        }

        doc.setDrawColor(243, 244, 246);
        doc.setLineWidth(0.15);
        doc.line(margin, currentY + 7, margin + printableWidth, currentY + 7);

        doc.setTextColor(75, 85, 99);
        let currentX = margin;
        row.forEach((cellValue, colIdx) => {
          let str = String(cellValue ?? '--');
          if (str.length > 30) {
            str = str.substring(0, 27) + '...';
          }
          doc.text(str, currentX + 2, currentY + 4.8);
          currentX += colWidths[colIdx];
        });

        currentY += 7;
      });

      if (currentY > pageHeight - 35) {
        doc.addPage();
        currentY = 25;
      }

      currentY += 10;
      doc.setDrawColor(156, 163, 175);
      doc.setLineWidth(0.3);

      const sigLineY = currentY + 12;
      doc.line(margin, sigLineY, margin + 70, sigLineY);
      doc.setTextColor(75, 85, 99);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text("Prepared By: Registrar Cell", margin, sigLineY + 4.5);

      doc.line(margin + printableWidth - 70, sigLineY, margin + printableWidth, sigLineY);
      doc.text("Approved & Sanctioned: GCCQ", margin + printableWidth - 70, sigLineY + 4.5);

      const fileName = `${title.replace(/[\s-/\\()]+/g, "_")}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("PDF generation error:", err);
    }
  };

  const handleExportWord = () => {
    let title = "";
    let headers: string[] = [];
    let rows: any[][] = [];

    if (activeTab === 'roster') {
      title = "Faculty Administrative Duties Roster";
      headers = ["Instructor Name", "Assigned Duty Desk", "Allocation Details", "Assigned Date", "Status"];
      rows = filteredDuties.map(d => [
        d.teacherName,
        d.dutyType,
        d.assignmentDetails,
        d.assignedDate,
        d.status
      ]);
    } else if (activeTab === 'substitutes') {
      title = "Faculty Substitution Roster & Class Logs";
      headers = ["Absent Teacher", "Substitute Teacher", "Subject", "Class", "Section", "Period", "Date", "Reason", "Status"];
      rows = filteredSubstitutes.map(s => [
        s.absentTeacherName,
        s.substituteTeacherName,
        s.subject || '--',
        `Class ${s.classLevel}`,
        s.section,
        `Period ${s.period}`,
        s.date,
        s.reason,
        s.status
      ]);
    } else {
      title = "Predefined Clubs & Houses Registry";
      headers = ["Category", "Assigned Role", "In-Charge Faculty", "Status"];
      
      const houseNames = ['Hafsa house', 'Ayesha house', 'Khadija House'];
      houseNames.forEach(houseName => {
        const assigned = duties.find(d => d.dutyType === 'House Master' && d.assignmentDetails.toLowerCase().includes(houseName.toLowerCase()) && d.status === 'Active');
        rows.push([
          "Cadet House",
          houseName,
          assigned ? assigned.teacherName : "None Assigned",
          assigned ? "Active" : "Vacant"
        ]);
      });

      preDefinedClubs.forEach(club => {
        const assigned = duties.find(d => d.dutyType === 'Club in charge' && d.assignmentDetails.toLowerCase().includes(club.toLowerCase()) && d.status === 'Active');
        rows.push([
          "Student Club",
          `${club} Club`,
          assigned ? assigned.teacherName : "None Assigned",
          assigned ? "Active" : "Vacant"
        ]);
      });
    }

    let docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">`;
    docHtml += `<head><meta charset="utf-8" /><style>`;
    docHtml += `body { font-family: 'Georgia', 'Times New Roman', serif; padding: 40px; }`;
    docHtml += `.crest-banner { text-align: center; border-bottom: 2px solid #1e1b4b; padding-bottom: 12px; margin-bottom: 25px; }`;
    docHtml += `.crest-title { font-size: 21px; font-weight: bold; color: #1e1b4b; letter-spacing: 1px; }`;
    docHtml += `.crest-sub { font-size: 10px; font-weight: bold; color: #4f46e5; text-transform: uppercase; margin-top: 4px; }`;
    docHtml += `.title { font-size: 16px; font-weight: bold; text-align: center; text-transform: uppercase; color: #111111; margin: 15px 0; }`;
    docHtml += `table { width: 100%; border-collapse: collapse; margin-top: 15px; }`;
    docHtml += `th { background-color: #f3f4f6; color: #111111; font-weight: bold; border: 1px solid #9ca3af; padding: 8px; font-size: 11px; text-transform: uppercase; }`;
    docHtml += `td { border: 1px solid #d1d5db; padding: 7px; font-size: 10.5px; }`;
    docHtml += `.sign-section { margin-top: 50px; width: 100%; }`;
    docHtml += `.sign-line { border-top: 1px solid #000; width: 220px; text-align: center; font-size: 11px; padding-top: 5px; }`;
    docHtml += `</style></head><body>`;

    docHtml += `<div class="crest-banner">`;
    docHtml += `<div class="crest-title">GIRLS' CADET COLLEGE QUETTA (GCCQ)</div>`;
    docHtml += `<div class="crest-sub">Official Academic & Regimental Registry Department</div>`;
    docHtml += `<div style="font-size: 11px; text-align: center; color: #7f8c8d; margin-top: 2px;">Secured Management Cloud Intranet Gateway</div>`;
    docHtml += `</div>`;

    docHtml += `<div class="title">${title}</div>`;
    docHtml += `<div style="font-size: 11px; text-align: center; color: #555; margin-bottom: 20px;">Issued on Date: ${new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</div>`;
    
    docHtml += `<table><thead><tr>`;
    headers.forEach(h => {
      docHtml += `<th>${h}</th>`;
    });
    docHtml += `</tr></thead><tbody>`;

    rows.forEach(r => {
      docHtml += `<tr>`;
      r.forEach(val => {
        docHtml += `<td>${val}</td>`;
      });
      docHtml += `</tr>`;
    });

    docHtml += `</tbody></table>`;

    docHtml += `<table class="sign-section">`;
    docHtml += `<tr>`;
    docHtml += `<td style="border: none; width: 50%; padding-top: 60px;">`;
    docHtml += `<div class="sign-line">Prepared By Registrar Department<br/><span style="font-size:9px;color:#777;">Registrar Cell, Girls' Cadet College Quetta</span></div>`;
    docHtml += `</td>`;
    docHtml += `<td style="border: none; width: 50%; padding-top: 60px; text-align: right; display: flex; justify-content: flex-end;">`;
    docHtml += `<div class="sign-line" style="margin-left:auto;">Approved & Sanctioned Clerk<br/><span style="font-size:9px;color:#777;">Principal Controller, Academics Wardens &bull; GCCQ</span></div>`;
    docHtml += `</td>`;
    docHtml += `</tr>`;
    docHtml += `</table>`;

    docHtml += `</body></html>`;

    const blob = new Blob([docHtml], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/[\s-/\\()]+/g, "_")}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6 text-xs font-sans animate-fade-in" id="faculty-duties-root">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-2xl border border-neutral-150 shadow-3xs gap-4">
        <div>
          <h1 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="text-indigo-900" size={20} />
            Faculty Administrative Duties & Substitution Desk
          </h1>
          <p className="text-neutral-500 font-medium text-[11px] mt-0.5">
            Designate specialized roles, map student clubs, allocate house masters, and manage real-time substitute teaching rosters for absent faculty.
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto items-center">
          <button
            onClick={() => setShowNotificationCenter(true)}
            className="relative bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold py-2 px-3.5 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-3xs w-full sm:w-auto"
            id="btn-notif-center"
            title="Notification Center Logs"
          >
            <Bell size={14} className="animate-bounce" />
            <span>Notification Desk</span>
            <span className="bg-amber-600 text-white font-extrabold px-1.5 py-0.5 rounded-full text-[9px] flex items-center justify-center">
              {triggeredNotifications.length}
            </span>
          </button>
          {writeAllowed && activeTab === 'roster' && (
            <button
              onClick={handleStartAddDuty}
              className="bg-indigo-900 hover:bg-indigo-950 text-white font-bold py-2 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm w-full sm:w-auto"
              id="btn-assign-duty"
            >
              <Plus size={14} /> Assign Admin Duty
            </button>
          )}
          {writeAllowed && activeTab === 'substitutes' && (
            <button
              onClick={handleStartAddSub}
              className="bg-indigo-900 hover:bg-indigo-950 text-white font-bold py-2 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm w-full sm:w-auto"
              id="btn-add-substitution"
            >
              <Plus size={14} /> Log Teacher Absence
            </button>
          )}
        </div>
      </div>

      {/* Analytics Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="duties-stats-dashboard">
        <div className="bg-white p-4 rounded-2xl border border-neutral-150 shadow-3xs flex items-center gap-3.5">
          <div className="p-2.5 bg-indigo-50 text-indigo-900 rounded-xl">
            <Users size={18} />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Total Active Roles</p>
            <p className="text-base font-extrabold text-slate-800">{totalDuties}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-150 shadow-3xs flex items-center gap-3.5">
          <div className="p-2.5 bg-emerald-50 text-emerald-900 rounded-xl">
            <Home size={18} />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">House Masters</p>
            <p className="text-base font-extrabold text-slate-800">{activeHouseMasters}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-150 shadow-3xs flex items-center gap-3.5">
          <div className="p-2.5 bg-sky-50 text-sky-900 rounded-xl">
            <Award size={18} />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Club In-Charges</p>
            <p className="text-base font-extrabold text-slate-800">{activeClubs}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-150 shadow-3xs flex items-center gap-3.5">
          <div className="p-2.5 bg-amber-50 text-amber-900 rounded-xl">
            <Clock size={18} />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Pending Substitutes</p>
            <p className="text-base font-extrabold text-slate-800">{activeSubs}</p>
          </div>
        </div>
      </div>

      {/* Filter and Tab Options Control */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-150 shadow-3xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Module Sub-Tabs */}
          <div className="flex bg-neutral-100 p-1 rounded-xl self-start gap-1">
            <button
              onClick={() => { setActiveTab('roster'); setSearchTerm(''); }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition ${activeTab === 'roster' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
            >
              Administrative Roster
            </button>
            <button
              onClick={() => { setActiveTab('substitutes'); setSearchTerm(''); }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition ${activeTab === 'substitutes' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
            >
              Substitution Desk ({substitutes.length})
            </button>
            <button
              onClick={() => { setActiveTab('clubs'); setSearchTerm(''); }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition ${activeTab === 'clubs' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
            >
              Predefined Clubs & Houses
            </button>
          </div>

          {/* Quick Search */}
          {activeTab !== 'clubs' && (
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-60">
                <Search className="absolute left-3 top-2.5 text-neutral-400" size={14} />
                <input
                  type="text"
                  placeholder={activeTab === 'roster' ? "Search rosters..." : "Search absences/reasons..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 pl-9 pr-4 text-xs font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-900 transition"
                />
              </div>

              {activeTab === 'roster' && (
                <>
                  <select 
                    value={filterDutyType} 
                    onChange={(e) => setFilterDutyType(e.target.value)}
                    className="bg-neutral-50 border border-neutral-200 text-xs rounded-xl px-3 py-2 font-medium text-neutral-700"
                  >
                    <option value="All">All Duties</option>
                    {dutyTypes.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <select 
                    value={filterStatus} 
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="bg-neutral-50 border border-neutral-200 text-xs rounded-xl px-3 py-2 font-medium text-neutral-700"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active Only</option>
                    <option value="Relieved">Relieved Only</option>
                  </select>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Export Companion Strip */}
      <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row justify-between items-center gap-3 text-xs shadow-2xs print:hidden" id="faculty-duties-export-strip">
        <div className="flex items-center gap-2 text-slate-600 font-semibold">
          <Sparkles size={14} className="text-indigo-600 fill-indigo-200" />
          <span>Active administrative roster selection compiled. Generate formal certified PDF and Word copies of duties registry.</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-1">Download Format:</span>
          <button 
            onClick={handleExportPDF} 
            className="bg-red-50 hover:bg-red-100 text-red-750 border border-red-200 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
            id="btn-faculty-duties-download-pdf"
          >
            <FileText size={13} /> PDF Document
          </button>
          <button 
            onClick={handleExportWord} 
            className="bg-sky-50 hover:bg-sky-100 text-sky-755 border border-sky-200 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
            id="btn-faculty-duties-download-word"
          >
            <CheckSquare size={13} /> Word Doc
          </button>
        </div>
      </div>

      {/* -------------------------------------------------------------
          TAB 1: ADMINISTRATIVE ROSTER
          ------------------------------------------------------------- */}
      {activeTab === 'roster' && (
        <div className="bg-white rounded-2xl border border-neutral-150 shadow-3xs overflow-hidden">
          <div className="p-4 border-b bg-neutral-50/50 flex justify-between items-center">
            <span className="font-extrabold text-neutral-800 uppercase tracking-wide">Active Official Assignments</span>
            <span className="bg-indigo-50 text-indigo-900 font-bold px-2 py-0.5 rounded-full text-[10px]">{filteredDuties.length} Duties Assigned</span>
          </div>
          {filteredDuties.length === 0 ? (
            <div className="p-12 text-center text-neutral-400">
              <ClipboardList className="mx-auto text-neutral-300 mb-2" size={32} />
              <p className="font-bold text-neutral-500">No Assignments Found</p>
              <p className="text-[11px] text-neutral-400 mt-1">Try adjusting your filters or assign a new administrative duty role to a teacher.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-neutral-50 text-neutral-500 font-bold uppercase text-[10px] tracking-wider border-b">
                    <th className="py-3 px-4">Instructor Name</th>
                    <th className="py-3 px-4">Assigned Duty Desk</th>
                    <th className="py-3 px-4">Allocation Details</th>
                    <th className="py-3 px-4">Start Date</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    {writeAllowed && <th className="py-3 px-4 text-center">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredDuties.map(d => (
                    <tr key={d.id} className="border-b hover:bg-neutral-50/35 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-900 font-mono flex items-center justify-center font-bold text-[10px]">
                            {d.teacherName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800">{d.teacherName}</span>
                            <span className="block text-[10px] text-neutral-400 font-mono">{d.teacherId}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1.5 font-bold px-2.5 py-1 rounded-full text-[10px] ${
                          d.dutyType === 'House Master' ? 'bg-indigo-50 text-indigo-900' :
                          d.dutyType === 'Club in charge' ? 'bg-sky-50 text-sky-900' :
                          d.dutyType === 'Section Head' ? 'bg-teal-50 text-teal-900' :
                          d.dutyType === 'Director of Studies' ? 'bg-rose-50 text-rose-900' :
                          d.dutyType === 'Class in charge' ? 'bg-amber-50 text-amber-900' :
                          d.dutyType === 'Substitute Class' ? 'bg-violet-50 text-violet-900' :
                          'bg-purple-50 text-purple-900'
                        }`}>
                          {d.dutyType}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-700">{d.assignmentDetails}</td>
                      <td className="py-3 px-4 text-neutral-500 font-medium">{d.assignedDate}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          d.status === 'Active' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-neutral-100 text-neutral-500'
                        }`}>
                          {d.status}
                        </span>
                      </td>
                      {writeAllowed && (
                        <td className="py-3 px-4 text-center">
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => handleStartEditDuty(d)}
                              className="p-1 text-slate-500 hover:text-indigo-900 bg-neutral-50 hover:bg-neutral-100 rounded-md transition"
                              title="Edit duty configuration"
                            >
                              <Edit size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteDuty(d.id)}
                              className="p-1 text-slate-500 hover:text-rose-600 bg-neutral-50 hover:bg-neutral-100 rounded-md transition"
                              title="Delete duty record"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB 2: SUBSTITUTION DESK
          ------------------------------------------------------------- */}
      {activeTab === 'substitutes' && (
        <div className="bg-white rounded-2xl border border-neutral-150 shadow-3xs overflow-hidden">
          <div className="p-4 border-b bg-neutral-50/50 flex justify-between items-center">
            <span className="font-extrabold text-neutral-800 uppercase tracking-wide">Real-time Class Coverage Logs</span>
            <span className="bg-indigo-50 text-indigo-900 font-bold px-2 py-0.5 rounded-full text-[10px]">{filteredSubstitutes.length} Substitution Incidents</span>
          </div>
          
          <div className="p-3 bg-indigo-50/30 border-b border-indigo-100 text-[11px] text-indigo-800 leading-relaxed font-sans px-4">
            <b>Substitute Desk Protocol:</b> When a regular teacher takes a leave (e.g. CASUAL or SICK leave), use this desk to immediately designate an available instructor to cover their teaching slot. Covered slots automatically synchronize with daily attendance.
          </div>

          {filteredSubstitutes.length === 0 ? (
            <div className="p-12 text-center text-neutral-400">
              <Clock className="mx-auto text-neutral-300 mb-2" size={32} />
              <p className="font-bold text-neutral-500">No Substitution Records Found</p>
              <p className="text-[11px] text-neutral-400 mt-1">Log a temporary absence to assign a substitute covering class slots.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-neutral-50 text-neutral-500 font-bold uppercase text-[10px] tracking-wider border-b">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Absent Faculty Member</th>
                    <th className="py-3 px-4">Substitute Assigned</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Class & Section</th>
                    <th className="py-3 px-4">Period / Hour</th>
                    <th className="py-3 px-4">Reason for Absence</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    {writeAllowed && <th className="py-3 px-4 text-center">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredSubstitutes.map(s => (
                    <tr key={s.id} className="border-b hover:bg-neutral-50/35 transition">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-900">{s.date}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                          {s.absentTeacherName}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          {s.substituteTeacherName}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-indigo-950">{s.subject || '--'}</td>
                      <td className="py-3 px-4 font-semibold text-slate-700">Class {s.classLevel} - {s.section}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-neutral-100 font-mono text-slate-600 font-bold">
                          Period {s.period}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-neutral-500 italic">"{s.reason}"</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase ${
                          s.status === 'Completed' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                          s.status === 'Cancelled' ? 'bg-neutral-100 text-neutral-400 line-through' :
                          'bg-amber-50 text-amber-800 border border-amber-200 animate-pulse'
                        }`}>
                          {s.status}
                        </span>
                      </td>
                      {writeAllowed && (
                        <td className="py-3 px-4 text-center">
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => handleStartEditSub(s)}
                              className="p-1 text-slate-500 hover:text-indigo-900 bg-neutral-50 hover:bg-neutral-100 rounded-md transition"
                              title="Update substitute assignment"
                            >
                              <Edit size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteSub(s.id)}
                              className="p-1 text-slate-500 hover:text-rose-600 bg-neutral-50 hover:bg-neutral-100 rounded-md transition"
                              title="Delete log entry"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB 3: PREDEFINED CLUBS & HOUSES
          ------------------------------------------------------------- */}
      {activeTab === 'clubs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="predefined-directories">
          {/* Predefined Clubs Card */}
          <div className="bg-white rounded-2xl border border-neutral-150 shadow-3xs overflow-hidden">
            <div className="p-4 border-b bg-neutral-50/50 flex items-center justify-between">
              <span className="font-extrabold text-neutral-800 uppercase tracking-wide flex items-center gap-1.5">
                <Award size={14} className="text-sky-700" />
                Predefined Student Clubs & Societies
              </span>
              <span className="bg-sky-50 text-sky-900 font-bold px-2 py-0.5 rounded-full text-[10px]">{preDefinedClubs.length} Clubs</span>
            </div>
            <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {preDefinedClubs.map(club => {
                const assigned = duties.find(d => d.dutyType === 'Club in charge' && d.assignmentDetails.toLowerCase().includes(club.toLowerCase()) && d.status === 'Active');
                return (
                  <div key={club} className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-100 flex flex-col justify-between space-y-1">
                    <span className="font-bold text-slate-800">{club} Club</span>
                    <span className="text-[10px] font-medium text-neutral-400">
                      {assigned ? (
                        <span className="text-indigo-900 font-bold flex items-center gap-0.5">
                          <Check size={10} /> {assigned.teacherName}
                        </span>
                      ) : (
                        <span className="text-neutral-400 italic">No in-charge</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* House Master Structure Card */}
          <div className="bg-white rounded-2xl border border-neutral-150 shadow-3xs overflow-hidden">
            <div className="p-4 border-b bg-neutral-50/50 flex items-center justify-between">
              <span className="font-extrabold text-neutral-800 uppercase tracking-wide flex items-center gap-1.5">
                <Home size={14} className="text-indigo-700" />
                Cadet Houses & Current Wardens
              </span>
              <span className="bg-indigo-50 text-indigo-900 font-bold px-2 py-0.5 rounded-full text-[10px]">3 Active Houses</span>
            </div>
            <div className="p-4 space-y-3.5">
              {['Hafsa House', 'Ayesha House', 'Khadija House'].map(houseName => {
                const warden = duties.find(d => d.dutyType === 'House Master' && d.assignmentDetails.toLowerCase().includes(houseName.toLowerCase()) && d.status === 'Active');
                return (
                  <div key={houseName} className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-100 flex items-center justify-between">
                    <div>
                      <p className="font-extrabold text-slate-800 text-xs">{houseName}</p>
                      <p className="text-[10px] text-neutral-400 font-medium mt-0.5">Capacity: 120 Cadets • Wing Block A/B</p>
                    </div>
                    <div>
                      {warden ? (
                        <div className="text-right">
                          <span className="bg-indigo-50 text-indigo-900 font-bold px-2.5 py-1 rounded-full text-[10px]">
                            {warden.teacherName}
                          </span>
                          <span className="block text-[9px] text-neutral-400 font-medium mt-1">Designated House Master</span>
                        </div>
                      ) : (
                        <span className="text-neutral-400 italic text-[11px]">Vacant Wardenship</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          MODAL: ADD/EDIT DUTY ASSIGNMENT
          ------------------------------------------------------------- */}
      {showAddDutyModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-3xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-xl max-w-md w-full overflow-hidden text-neutral-700 animate-slide-up">
            <div className="bg-indigo-900 p-4 text-white flex justify-between items-center">
              <span className="font-bold text-xs uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles size={14} className="text-amber-400" />
                {editingDutyId ? 'Update Admin Assignment' : 'Assign New Administrative Duty'}
              </span>
              <button onClick={() => setShowAddDutyModal(false)} className="text-white/80 hover:text-white font-extrabold text-sm">&times;</button>
            </div>
            <form onSubmit={handleSaveDuty} className="p-5 space-y-4">
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Select Faculty Teacher *</label>
                <select
                  value={selectedTeacherId}
                  onChange={(e) => setSelectedTeacherId(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.fullName} ({t.id} - {t.designation || 'Faculty'})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Duty Desk Type *</label>
                  <select
                    value={dutyType}
                    onChange={(e) => handleDutyTypeChange(e.target.value as FacultyDutyType)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  >
                    {dutyTypes.map(dt => (
                      <option key={dt} value={dt}>{dt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Assignment Date *</label>
                  <input
                    type="date"
                    value={assignedDate}
                    onChange={(e) => setAssignedDate(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-600 font-bold mb-1">Assignment Details / Allocation *</label>
                
                {dutyType === 'House Master' && (
                  <select
                    value={assignmentDetails}
                    onChange={(e) => setAssignmentDetails(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                  >
                    <option value="Hafsa house">Hafsa house</option>
                    <option value="Ayesha house">Ayesha house</option>
                    <option value="Khadija House">Khadija House</option>
                  </select>
                )}

                {dutyType === 'Club in charge' && (
                  <select
                    value={assignmentDetails}
                    onChange={(e) => setAssignmentDetails(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                  >
                    {preDefinedClubs.map(club => (
                      <option key={club} value={club}>{club}</option>
                    ))}
                  </select>
                )}

                {dutyType === 'Section Head' && (
                  <select
                    value={assignmentDetails}
                    onChange={(e) => setAssignmentDetails(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                  >
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 10">Class 10</option>
                    <option value="Class 11">Class 11</option>
                    <option value="Class 12">Class 12</option>
                  </select>
                )}

                {dutyType === 'Director of Studies' && (
                  <select
                    value={assignmentDetails}
                    onChange={(e) => setAssignmentDetails(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                  >
                    <option value="QCCQ">QCCQ</option>
                    <option value="GCCQ">GCCQ</option>
                  </select>
                )}

                {dutyType === 'Class in charge' && (
                  <div className="grid grid-cols-2 gap-3 bg-neutral-50 p-3 rounded-xl border border-neutral-200">
                    <div>
                      <label className="block text-[10px] text-neutral-400 font-mono font-bold uppercase mb-1">Class Level</label>
                      <select
                        value={classInChargeLevel}
                        onChange={(e) => {
                          setClassInChargeLevel(e.target.value);
                          setAssignmentDetails(`Class ${e.target.value} Section ${classInChargeSection}`);
                        }}
                        className="w-full bg-white border border-neutral-300 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                      >
                        <option value="8">Class 8</option>
                        <option value="9">Class 9</option>
                        <option value="10">Class 10</option>
                        <option value="11">Class 11</option>
                        <option value="12">Class 12</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-neutral-400 font-mono font-bold uppercase mb-1">Section Stream</label>
                      <select
                        value={classInChargeSection}
                        onChange={(e) => {
                          setClassInChargeSection(e.target.value);
                          setAssignmentDetails(`Class ${classInChargeLevel} Section ${e.target.value}`);
                        }}
                        className="w-full bg-white border border-neutral-300 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                      >
                        <option value="A">Section A</option>
                        <option value="B">Section B</option>
                        <option value="C">Section C</option>
                      </select>
                    </div>
                  </div>
                )}

                {dutyType === 'Substitute Class' && (
                  <div className="space-y-3 bg-neutral-50 p-3 rounded-xl border border-neutral-200">
                    <div>
                      <label className="block text-[10px] text-neutral-400 font-mono font-bold uppercase mb-1">Teacher on Leave *</label>
                      <select
                        value={substituteOnLeaveTeacherName}
                        onChange={(e) => {
                          setSubstituteOnLeaveTeacherName(e.target.value);
                          setAssignmentDetails(`On Leave: ${e.target.value}, Subject: ${substituteSubject}, Class: ${substituteClassLevel}-${substituteSection}`);
                        }}
                        className="w-full bg-white border border-neutral-300 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                        required
                      >
                        <option value="">-- Select Teacher on Leave --</option>
                        {teachers.map(t => (
                          <option key={t.id} value={t.fullName}>{t.fullName} ({t.id})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-neutral-400 font-mono font-bold uppercase mb-1">Subject Covered</label>
                      <input
                        type="text"
                        placeholder="e.g. Physics, Chemistry, English"
                        value={substituteSubject}
                        onChange={(e) => {
                          setSubstituteSubject(e.target.value);
                          setAssignmentDetails(`On Leave: ${substituteOnLeaveTeacherName}, Subject: ${e.target.value}, Class: ${substituteClassLevel}-${substituteSection}`);
                        }}
                        className="w-full bg-white border border-neutral-300 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-neutral-400 font-mono font-bold uppercase mb-1">Class Level</label>
                        <select
                          value={substituteClassLevel}
                          onChange={(e) => {
                            setSubstituteClassLevel(e.target.value as any);
                            setAssignmentDetails(`On Leave: ${substituteOnLeaveTeacherName}, Subject: ${substituteSubject}, Class: ${e.target.value}-${substituteSection}`);
                          }}
                          className="w-full bg-white border border-neutral-300 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                        >
                          <option value="8">Class 8</option>
                          <option value="9">Class 9</option>
                          <option value="10">Class 10</option>
                          <option value="11">Class 11</option>
                          <option value="12">Class 12</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-neutral-400 font-mono font-bold uppercase mb-1">Section Stream</label>
                        <select
                          value={substituteSection}
                          onChange={(e) => {
                            setSubstituteSection(e.target.value as any);
                            setAssignmentDetails(`On Leave: ${substituteOnLeaveTeacherName}, Subject: ${substituteSubject}, Class: ${substituteClassLevel}-${e.target.value}`);
                          }}
                          className="w-full bg-white border border-neutral-300 p-2 text-xs rounded-lg focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                        >
                          <option value="A">Section A</option>
                          <option value="B">Section B</option>
                          <option value="C">Section C</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {dutyType === 'Examination Cell' && (
                  <select
                    value={assignmentDetails}
                    onChange={(e) => setAssignmentDetails(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none font-semibold text-slate-800"
                  >
                    <option value="Controller of Examinations">Controller of Examinations</option>
                    <option value="Deputy Controller of Examinations">Deputy Controller of Examinations</option>
                    <option value="Assistant Controller">Assistant Controller</option>
                    <option value="In-charge Secrecy">In-charge Secrecy</option>
                    <option value="In-charge Conduct">In-charge Conduct</option>
                    <option value="Tabulator">Tabulator Desk</option>
                  </select>
                )}

                {!dutyTypes.includes(dutyType) && (
                  <input
                    type="text"
                    placeholder="Enter allocation details"
                    value={assignmentDetails}
                    onChange={(e) => setAssignmentDetails(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  />
                )}

                {dutyType === 'Club in charge' && (
                  <p className="text-[10px] text-neutral-400 mt-1.5 italic">
                    Select the assigned skill club or society from the curated list above.
                  </p>
                )}
              </div>

              {editingDutyId && (
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Duty Status *</label>
                  <select
                    value={dutyStatus}
                    onChange={(e) => setDutyStatus(e.target.value as any)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  >
                    <option value="Active">Active Duty</option>
                    <option value="Relieved">Relieved / Completed</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddDutyModal(false)}
                  className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-900 hover:bg-indigo-950 text-white font-bold rounded-xl shadow-md transition"
                >
                  {editingDutyId ? 'Save Changes' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          MODAL: LOG ABSENCE & SUBSTITUTE ALLOCATION
          ------------------------------------------------------------- */}
      {showAddSubModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-3xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-xl max-w-md w-full overflow-hidden text-neutral-700 animate-slide-up">
            <div className="bg-indigo-900 p-4 text-white flex justify-between items-center">
              <span className="font-bold text-xs uppercase tracking-wide flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-amber-400" />
                {editingSubId ? 'Update Coverage Log' : 'Log Absence & Assign Substitute'}
              </span>
              <button onClick={() => setShowAddSubModal(false)} className="text-white/80 hover:text-white font-extrabold text-sm">&times;</button>
            </div>
            <form onSubmit={handleSaveSubstitute} className="p-5 space-y-4">
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Absent Teacher Name *</label>
                <input
                  type="text"
                  placeholder="Enter full name of absent faculty member"
                  value={absentTeacherName}
                  onChange={(e) => setAbsentTeacherName(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-neutral-600 font-bold mb-1">Designate Substitute Teacher *</label>
                <select
                  value={substituteTeacherId}
                  onChange={(e) => setSubstituteTeacherId(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.fullName} ({t.id} - {t.designation || 'Faculty'})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Class Level *</label>
                  <select
                    value={subClassLevel}
                    onChange={(e) => setSubClassLevel(e.target.value as ClassLevel)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  >
                    {classes.map(cl => <option key={cl} value={cl}>Class {cl}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Section Stream *</label>
                  <select
                    value={subSection}
                    onChange={(e) => setSubSection(e.target.value as SectionName)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  >
                    {sections.map(s => <option key={s} value={s}>Section {s}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Period / Hour *</label>
                  <select
                    value={subPeriod}
                    onChange={(e) => setSubPeriod(Number(e.target.value))}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map(p => <option key={p} value={p}>Period {p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Effective Date *</label>
                  <input
                    type="date"
                    value={subDate}
                    onChange={(e) => setSubDate(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-600 font-bold mb-1">Subject Covered *</label>
                <input
                  type="text"
                  placeholder="e.g. Physics, Chemistry, English, Mathematics"
                  value={subSubject}
                  onChange={(e) => setSubSubject(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-neutral-600 font-bold mb-1">Reason for Absence / Details *</label>
                <input
                  type="text"
                  placeholder="e.g. On Casual Leave, Attending Dental Checkup, Official Training"
                  value={subReason}
                  onChange={(e) => setSubReason(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                />
              </div>

              {editingSubId && (
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Substitution Status *</label>
                  <select
                    value={subStatus}
                    onChange={(e) => setSubStatus(e.target.value as any)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  >
                    <option value="Scheduled">Scheduled (Pending Coverage)</option>
                    <option value="Completed">Completed (Attended & Handled)</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddSubModal(false)}
                  className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-900 hover:bg-indigo-950 text-white font-bold rounded-xl shadow-md transition"
                >
                  {editingSubId ? 'Save Entry' : 'Schedule Substitute'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          LIVE TOAST NOTIFICATION STACK (FLOATING OVERLAY)
          ------------------------------------------------------------- */}
      {toastNotification && (
        <div className="fixed top-4 right-4 z-55 max-w-sm w-full bg-slate-900 text-white rounded-2xl shadow-2xl border border-amber-500/30 overflow-hidden animate-slide-in-right">
          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg animate-pulse">
                <Bell size={18} />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex justify-between items-start">
                  <span className="font-extrabold text-xs text-amber-400 uppercase tracking-wider">Automated Dispatch Alert</span>
                  <button onClick={() => setToastNotification(null)} className="text-slate-400 hover:text-white font-extrabold">&times;</button>
                </div>
                <h4 className="font-bold text-xs text-white">{toastNotification.title}</h4>
                <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{toastNotification.message}</p>
                <div className="pt-2 border-t border-slate-800 space-y-1">
                  <p className="text-[9px] text-emerald-400 font-mono flex items-center gap-1 font-bold">
                    <Send size={10} /> DISPATCHED TO DESIGNATED RECIPIENTS:
                  </p>
                  <ul className="text-[9px] text-slate-400 space-y-0.5 list-disc pl-3">
                    {toastNotification.recipients.map((r: string, idx: number) => (
                      <li key={idx} className="font-semibold">{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-amber-500 h-1 w-full animate-shrink-width" style={{ animationDuration: '8000ms' }} />
        </div>
      )}

      {/* -------------------------------------------------------------
          MODAL: AUTOMATED NOTIFICATION CENTER LOGS
          ------------------------------------------------------------- */}
      {showNotificationCenter && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4 backdrop-blur-3xs animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden text-neutral-700 animate-slide-up">
            <div className="bg-slate-900 p-5 text-white flex justify-between items-center border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
                  <Bell size={16} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-white">Automated Substitute Notifications Ledger</h3>
                  <p className="text-[10px] text-slate-400">SMTP, SMS & Intranet Dispatch confirmation logs (Examination Cell looped)</p>
                </div>
              </div>
              <button 
                onClick={() => setShowNotificationCenter(false)} 
                className="text-slate-400 hover:text-white font-extrabold text-lg bg-slate-800 hover:bg-slate-700 h-8 w-8 rounded-full flex items-center justify-center transition animate-fade-in"
              >
                &times;
              </button>
            </div>
            
            <div className="p-5 max-h-[480px] overflow-y-auto space-y-4">
              <div className="bg-indigo-50/50 border border-indigo-100 p-3.5 rounded-2xl flex items-start gap-2.5">
                <ShieldCheck size={16} className="text-indigo-900 mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-bold text-xs text-indigo-950">Automated Dispatch Verification Desk</h4>
                  <p className="text-[11px] text-indigo-800 leading-normal mt-0.5">
                    This ledger displays real-time automated system alerts dispatched immediately to the designated substitute teacher's terminal and SMS queue, with carbon copies (CC) synced to the <b>Examination Cell</b> database. No manual dispatch is required.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {triggeredNotifications.map((notif: any) => (
                  <div key={notif.id} className="p-4 bg-white hover:bg-slate-50 border border-slate-100 rounded-2xl shadow-3xs hover:shadow-2xs transition duration-200 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        notif.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                      }`}>
                        {notif.type === 'success' ? 'Active Alert Dispatched' : 'System Log Sync'}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono font-bold">{notif.timestamp}</span>
                    </div>

                    <div>
                      <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                        <Mail size={12} className="text-slate-400" />
                        {notif.title}
                      </h4>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed font-sans font-semibold">
                        {notif.message}
                      </p>
                    </div>

                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                      <p className="text-[9px] text-slate-500 font-mono font-bold flex items-center gap-1">
                        <Send size={10} className="text-amber-600" /> Verified Intranet Gateway Recipients:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {notif.recipients.map((rec: string, index: number) => (
                          <span key={index} className="bg-slate-200/70 border border-slate-300 text-slate-800 text-[9px] px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                            <span className="w-1 h-1 bg-emerald-500 rounded-full"></span>
                            {rec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-150 flex justify-end">
              <button
                onClick={() => setShowNotificationCenter(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-950 text-white text-xs font-bold rounded-xl shadow-md transition"
              >
                Close Ledger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
