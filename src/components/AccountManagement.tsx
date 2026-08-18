import React, { useState } from 'react';
import { UserAccount, UserRole, ModulePermission, DEFAULT_SUB_MODULES, getDefaultDetailedPermissions } from '../types';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Trash2, 
  Edit3, 
  UserCheck, 
  UserX, 
  Key, 
  X, 
  Search, 
  Lock, 
  Unlock,
  Sliders,
  Settings,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface AccountManagementProps {
  accounts: UserAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<UserAccount[]>>;
  activeRole: UserRole;
}

const ALL_MODULES = [
  { key: 'dashboard', label: 'Command CommandCenter' },
  { key: 'cadets', label: 'Cadet Management' },
  { key: 'academics', label: 'Academic Record' },
  { key: 'health', label: 'Health & Growth' },
  { key: 'hostel', label: 'House Management (Hostel)' },
  { key: 'discipline', label: 'Conduct & Extracurriculars' },
  { key: 'staff', label: 'Faculty Profile directory' },
  { key: 'courseAllocation', label: 'Course Allocation desk' },
  { key: 'materialDistribution', label: 'Material Distribution' },
  { key: 'checkInCheckOut', label: 'Checkin & Gate Clearance' },
  { key: 'timetable', label: 'Schedules / Timetables' },
  { key: 'facultyDuties', label: 'Faculty Duties' },
  { key: 'libraryManagement', label: 'Library Management' },
  { key: 'reports', label: 'Analytics Reports' }
] as const;

export default function AccountManagement({ accounts, setAccounts, activeRole }: AccountManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('All');
  
  // Create / Edit modal state
  const [showForm, setShowForm] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);

  // Form Fields
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Teacher');
  const [isActive, setIsActive] = useState(true);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({
    dashboard: true,
    cadets: false,
    academics: false,
    health: false,
    hostel: false,
    discipline: false,
    staff: false,
    courseAllocation: false,
    materialDistribution: false,
    checkInCheckOut: false,
    timetable: false,
    facultyDuties: false,
    libraryManagement: false,
    reports: false,
  });
  
  // Granular Sub-Module & Action Permissions state
  const [detailedPermissions, setDetailedPermissions] = useState<Record<string, ModulePermission>>({});
  const [expandedModule, setExpandedModule] = useState<string | null>(null);

  if (activeRole !== 'Admin') {
    return (
      <div className="bg-red-50 border border-red-250 p-6 rounded-2xl text-center shadow-xs text-xs font-sans">
        <Lock className="mx-auto text-red-600 mb-2" size={32} />
        <h3 className="text-sm font-bold text-red-900 uppercase tracking-wider mb-1">Access Restrained</h3>
        <p className="text-red-700 leading-normal max-w-md mx-auto">
          The Account Management & System Permission clearance console is exclusively reserved for the <strong>Administrator</strong> officer. Switch active role clearances to access this cockpit.
        </p>
      </div>
    );
  }

  const handleOpenCreateForm = () => {
    setEditingAccountId(null);
    setUsername('');
    setFullName('');
    setEmail('');
    setRole('Teacher');
    setIsActive(true);
    // Reset permissions
    const defaultBase = {
      dashboard: true,
      cadets: true,
      academics: true,
      health: true,
      hostel: true,
      discipline: true,
      staff: true,
      courseAllocation: true,
      materialDistribution: true,
      checkInCheckOut: true,
      timetable: true,
      facultyDuties: true,
      libraryManagement: true,
      reports: true,
    };
    setPermissions(defaultBase);
    setDetailedPermissions(getDefaultDetailedPermissions('Teacher', defaultBase));
    setExpandedModule(null);
    setShowForm(true);
  };

  const handleOpenEditForm = (account: UserAccount) => {
    setEditingAccountId(account.id);
    setUsername(account.username);
    setFullName(account.fullName);
    setEmail(account.email);
    setRole(account.role);
    setIsActive(account.isActive);
    setPermissions({ ...account.permissions });
    setDetailedPermissions(account.detailedPermissions || getDefaultDetailedPermissions(account.role, account.permissions));
    setExpandedModule(null);
    setShowForm(true);
  };

  const togglePermission = (key: string) => {
    const nextVal = !permissions[key];
    setPermissions(prev => ({ ...prev, [key]: nextVal }));
    setDetailedPermissions(prev => {
      const current = prev[key] || {
        view: nextVal,
        create: nextVal,
        edit: nextVal,
        delete: nextVal,
        approve: nextVal,
        export: nextVal,
        subModules: {}
      };
      
      const updatedSubModules: Record<string, boolean> = {};
      if (DEFAULT_SUB_MODULES[key]) {
        DEFAULT_SUB_MODULES[key].forEach(sub => {
          updatedSubModules[sub] = nextVal;
        });
      }

      const isWriteAllowed = role === 'Admin' || role === 'Principal' || role === 'Director of Studies (DoS)' || role === 'Administration Office';

      return {
        ...prev,
        [key]: {
          ...current,
          view: nextVal,
          create: nextVal && isWriteAllowed,
          edit: nextVal && isWriteAllowed,
          delete: nextVal && (role === 'Admin' || role === 'Principal'),
          approve: nextVal && (role === 'Admin' || role === 'Principal' || role === 'Adjutant' || role === 'Director of Studies (DoS)'),
          export: nextVal,
          subModules: updatedSubModules
        }
      };
    });
  };

  const toggleDetailedAction = (moduleKey: string, action: 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'export') => {
    setDetailedPermissions(prev => {
      const modObj = prev[moduleKey] || {
        view: false,
        create: false,
        edit: false,
        delete: false,
        approve: false,
        export: false,
        subModules: {}
      };
      const nextVal = !modObj[action];
      const updatedMod = {
        ...modObj,
        [action]: nextVal
      };
      
      // If we enable any specific action, ensure the main module level is also checked!
      if (nextVal && !permissions[moduleKey]) {
        setPermissions(p => ({ ...p, [moduleKey]: true }));
      }
      return {
        ...prev,
        [moduleKey]: updatedMod
      };
    });
  };

  const toggleSubModulePermission = (moduleKey: string, subModuleName: string) => {
    setDetailedPermissions(prev => {
      const modObj = prev[moduleKey] || {
        view: true,
        create: false,
        edit: false,
        delete: false,
        approve: false,
        export: false,
        subModules: {}
      };
      const subMods = { ...modObj.subModules };
      subMods[subModuleName] = !subMods[subModuleName];
      
      // If we enable a sub-module, ensure view/main module is enabled too
      if (subMods[subModuleName] && !permissions[moduleKey]) {
        setPermissions(p => ({ ...p, [moduleKey]: true }));
      }
      return {
        ...prev,
        [moduleKey]: {
          ...modObj,
          subModules: subMods
        }
      };
    });
  };

  const grantAllPermissions = () => {
    const next: Record<string, boolean> = {};
    ALL_MODULES.forEach(m => next[m.key] = true);
    setPermissions(next);
    setDetailedPermissions(getDefaultDetailedPermissions(role, next));
  };

  const clearAllPermissions = () => {
    const next: Record<string, boolean> = {};
    ALL_MODULES.forEach(m => next[m.key] = false);
    setPermissions(next);
    setDetailedPermissions(getDefaultDetailedPermissions(role, next));
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !fullName.trim() || !email.trim()) {
      alert('Please complete all mandated input boxes.');
      return;
    }

    if (editingAccountId) {
      // Modify
      setAccounts(prev => prev.map(acc => {
        if (acc.id === editingAccountId) {
          return {
            ...acc,
            username: username.toLowerCase().trim(),
            fullName: fullName.trim(),
            email: email.toLowerCase().trim(),
            role,
            isActive,
            permissions: permissions as any,
            detailedPermissions: detailedPermissions
          };
        }
        return acc;
      }));
      alert(`Updated system account credentials for: ${fullName}`);
    } else {
      // Create
      const newId = `ACC-${Math.floor(100 + Math.random() * 900)}`;
      const newAcc: UserAccount = {
        id: newId,
        username: username.toLowerCase().trim(),
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        role,
        isActive,
        permissions: permissions as any,
        detailedPermissions: detailedPermissions
      };
      setAccounts(prev => [...prev, newAcc]);
      alert(`Created fresh administrative account access for: ${fullName} (ID: ${newId})`);
    }

    setShowForm(false);
  };

  const handleDeleteAccount = (id: string, name: string) => {
    if (id === 'ACC-001') {
      alert('Root Master Admin profile is immutable and cannot be deleted.');
      return;
    }
    if (window.confirm(`Are you sure you want to permanently delete user account: ${name}?`)) {
      setAccounts(prev => prev.filter(acc => acc.id !== id));
      alert(`Eliminated user account: ${name}`);
    }
  };

  const toggleAccountStatus = (id: string) => {
    if (id === 'ACC-001') {
      alert('Root Master Admin profile access status cannot be locked.');
      return;
    }
    setAccounts(prev => prev.map(acc => {
      if (acc.id === id) {
        const nextStatus = !acc.isActive;
        alert(`${nextStatus ? 'Granted access clearance' : 'Revoked access clearance'} for user account: ${acc.fullName}`);
        return { ...acc, isActive: nextStatus };
      }
      return acc;
    }));
  };

  const filteredAccounts = accounts.filter(acc => {
    const term = searchTerm.toLowerCase().trim();
    const roleMatch = selectedRoleFilter === 'All' || acc.role === selectedRoleFilter;
    if (!term) return roleMatch;
    return roleMatch && (
      acc.fullName.toLowerCase().includes(term) ||
      acc.username.toLowerCase().includes(term) ||
      acc.email.toLowerCase().includes(term) ||
      acc.id.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 text-xs font-sans" id="accounts-master-panel">
      {/* Upper college banner header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-neutral-100 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="p-2.5 bg-indigo-50 text-indigo-850 rounded-lg shrink-0">
            <Shield size={22} className="text-indigo-900" />
          </div>
          <div>
            <h2 className="text-base font-sans font-bold text-neutral-800">Account Management & Security Clearances</h2>
            <p className="text-neutral-550">Configure user credentials, roles, module access scopes, and active system permissions</p>
          </div>
        </div>

        {!showForm && (
          <button 
            id="btn-trigger-add-account"
            onClick={handleOpenCreateForm}
            className="w-full sm:w-auto bg-indigo-900 hover:bg-indigo-950 text-white font-bold py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs"
          >
            <UserPlus size={16} /> Add User Account
          </button>
        )}
      </div>

      {/* Filter and search utilities row */}
      {!showForm && (
        <div className="bg-white p-4 rounded-xl border border-neutral-100 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-neutral-700">Filter Role Category:</span>
            {['All', 'Admin', 'Principal', 'Teacher', 'House Master', 'Adjutant', 'Administration Office', 'Chief Security Officer (CSO)', 'Gate Clearance', 'Director of Studies (DoS)', 'Librarian'].map(roleOpt => (
              <button
                key={roleOpt}
                onClick={() => setSelectedRoleFilter(roleOpt)}
                className={`px-3 py-1.5 rounded-lg border font-semibold transition ${
                  selectedRoleFilter === roleOpt 
                    ? 'bg-indigo-900 border-indigo-900 text-white shadow-xs' 
                    : 'bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-600'
                }`}
              >
                {roleOpt}
              </button>
            ))}
          </div>

          <div className="relative w-full md:max-w-xs">
            <input 
              type="text" 
              placeholder="Search accounts or email..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="w-full pl-8 pr-8 py-1.5 bg-neutral-50 hover:bg-neutral-100/50 border border-neutral-200 focus:bg-white focus:border-indigo-500 rounded-lg outline-none transition"
              id="accounts-search-input"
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

      {/* Account Creation / Edit Form Dialog container */}
      {showForm && (
        <div id="account-upsert-form" className="bg-white rounded-2xl border border-neutral-150 shadow-md max-w-2xl mx-auto overflow-hidden animate-fade-in">
          <div className="bg-indigo-950 text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Key size={16} className="text-amber-400 shrink-0" />
              <span className="font-bold text-sm tracking-wide">
                {editingAccountId ? `Edit System Account: ${fullName}` : 'Provision New System User Account'}
              </span>
            </div>
            <button 
              type="button" 
              onClick={() => setShowForm(false)} 
              className="text-indigo-200 hover:text-white transition"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSaveAccount} className="p-6 space-y-5">
            {/* Account Details Section */}
            <div className="space-y-4">
              <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block border-b pb-1">User Account Credentials</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-700 font-bold mb-1">Username / Login ID *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. tariq_khan" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                    disabled={editingAccountId === 'ACC-001'}
                  />
                </div>
                <div>
                  <label className="block text-neutral-700 font-bold mb-1">Full Name *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Air Comm. Tariq Khan" 
                    value={fullName} 
                    onChange={(e) => setFullName(e.target.value)} 
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-700 font-bold mb-1 font-sans">Official Email Address *</label>
                  <input 
                    type="email" 
                    required 
                    placeholder="e.g. principal@gcc.edu.pk" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500" 
                  />
                </div>
                
                <div>
                  <label className="block text-neutral-700 font-bold mb-1 font-sans">System Assigned Operational Role *</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded focus:bg-white focus:border-indigo-500 font-bold cursor-pointer"
                    disabled={editingAccountId === 'ACC-001'}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Principal">Principal</option>
                    <option value="Teacher">Teacher</option>
                    <option value="Faculty/ Teacher">Faculty/ Teacher</option>
                    <option value="House Master">House Master</option>
                    <option value="Section Head">Section Head</option>
                    <option value="Adjutant">Adjutant</option>
                    <option value="Administration Office">Administration Office</option>
                    <option value="College Administration Office">College Administration Office</option>
                    <option value="Chief Security Officer (CSO)">Chief Security Officer (CSO)</option>
                    <option value="Gate Clearance">Gate Clearance</option>
                    <option value="Director of Studies (DoS)">Director of Studies (DoS)</option>
                    <option value="Librarian">Librarian</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1">Access Clearance Status</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input 
                      type="radio" 
                      name="isActive" 
                      checked={isActive} 
                      onChange={() => setIsActive(true)}
                      className="accent-indigo-900"
                    />
                    <span className="font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">Allow Access (Enabled)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input 
                      type="radio" 
                      name="isActive" 
                      checked={!isActive} 
                      onChange={() => {
                        if (editingAccountId === 'ACC-001') {
                          alert('Master Admin dashboard access cannot be locked out!');
                          return;
                        }
                        setIsActive(false);
                      }}
                      className="accent-indigo-900"
                    />
                    <span className="font-bold text-rose-800 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-md">Deny Access (Suspended)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Modules Checkbox Permissions */}
            <div className="space-y-4 pt-2 border-t">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-indigo-50/40 p-2.5 rounded-xl border border-indigo-100 gap-2">
                <div>
                  <span className="font-bold text-indigo-950 text-xs uppercase tracking-wider block">Role-Based & Explicit Permissions Desk</span>
                  <span className="text-[10px] text-slate-500 font-sans">Grant or revoke module, sub-module, and action-level permissions for this user account.</span>
                </div>
                <div className="flex gap-2">
                  <button 
                    type="button" 
                    onClick={grantAllPermissions}
                    className="text-[10px] font-bold bg-indigo-900 text-white px-2.5 py-1 rounded-md hover:bg-indigo-950 transition shrink-0"
                  >
                    Grant All
                  </button>
                  <button 
                    type="button" 
                    onClick={clearAllPermissions}
                    className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md hover:bg-slate-200 transition shrink-0"
                  >
                    Revoke All
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {ALL_MODULES.map(m => {
                  const hasPerm = !!permissions[m.key];
                  const details = detailedPermissions[m.key] || {
                    view: false,
                    create: false,
                    edit: false,
                    delete: false,
                    approve: false,
                    export: false,
                    subModules: {}
                  };
                  const isExpanded = expandedModule === m.key;
                  const activeActionsCount = Object.keys(details)
                    .filter(k => k !== 'subModules' && details[k as keyof typeof details] === true).length;
                  const activeSubModulesCount = Object.values(details.subModules || {}).filter(Boolean).length;

                  return (
                    <div 
                      key={m.key} 
                      className={`rounded-xl border transition-all ${
                        hasPerm 
                          ? 'bg-indigo-50/10 border-indigo-250 shadow-xs' 
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      {/* Accordion Header */}
                      <div className="p-3 flex items-center justify-between cursor-pointer hover:bg-indigo-50/20 select-none" onClick={() => setExpandedModule(isExpanded ? null : m.key)}>
                        <div className="flex items-center gap-3">
                          <input 
                            type="checkbox"
                            checked={hasPerm}
                            onChange={(e) => {
                              e.stopPropagation();
                              togglePermission(m.key);
                            }}
                            className="rounded text-indigo-900 focus:ring-xs accent-indigo-900 h-4 w-4 shrink-0 cursor-pointer"
                          />
                          <div>
                            <span className={`font-semibold text-xs ${hasPerm ? 'text-indigo-950 font-bold' : 'text-slate-600'}`}>{m.label}</span>
                            <div className="flex gap-2 mt-0.5">
                              {hasPerm && (
                                <>
                                  <span className="text-[10px] text-indigo-800 font-mono">
                                    {activeActionsCount} actions enabled
                                  </span>
                                  {activeSubModulesCount > 0 && (
                                    <>
                                      <span className="text-slate-300">&bull;</span>
                                      <span className="text-[10px] text-indigo-800 font-mono">
                                        {activeSubModulesCount} sub-modules allowed
                                      </span>
                                    </>
                                  )}
                                </>
                              )}
                              {!hasPerm && (
                                <span className="text-[10px] text-rose-600 font-mono">Access completely restricted</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {hasPerm && (
                            <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full font-bold border border-emerald-100 shrink-0">
                              Access Active
                            </span>
                          )}
                          <div className="p-1 hover:bg-slate-100 rounded-md transition shrink-0">
                            {isExpanded ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
                          </div>
                        </div>
                      </div>

                      {/* Accordion Expandable Detailed Permissions Section */}
                      {isExpanded && (
                        <div className="p-4 border-t border-indigo-100/50 bg-slate-50/50 space-y-4 text-[11px] animate-fade-in" onClick={(e) => e.stopPropagation()}>
                          {/* Part 1: Permission Actions/Types */}
                          <div className="space-y-2">
                            <span className="font-bold text-neutral-800 text-[10px] uppercase tracking-wider block font-mono">I. Action-Level Clearance Permissions</span>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                              <label className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-lg cursor-pointer hover:bg-slate-50">
                                <input 
                                  type="checkbox"
                                  checked={!!details.view}
                                  onChange={() => toggleDetailedAction(m.key, 'view')}
                                  disabled={!hasPerm}
                                  className="rounded text-indigo-900 accent-indigo-900 disabled:opacity-50"
                                />
                                <div>
                                  <span className="font-bold block text-slate-700">View</span>
                                  <span className="text-[9px] text-slate-400 block font-sans">Can see module dashboards</span>
                                </div>
                              </label>

                              <label className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-lg cursor-pointer hover:bg-slate-50">
                                <input 
                                  type="checkbox"
                                  checked={!!details.create}
                                  onChange={() => toggleDetailedAction(m.key, 'create')}
                                  disabled={!hasPerm}
                                  className="rounded text-indigo-900 accent-indigo-900 disabled:opacity-50"
                                />
                                <div>
                                  <span className="font-bold block text-slate-700">Add / Create</span>
                                  <span className="text-[9px] text-slate-400 block font-sans">Can create new records</span>
                                </div>
                              </label>

                              <label className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-lg cursor-pointer hover:bg-slate-50">
                                <input 
                                  type="checkbox"
                                  checked={!!details.edit}
                                  onChange={() => toggleDetailedAction(m.key, 'edit')}
                                  disabled={!hasPerm}
                                  className="rounded text-indigo-900 accent-indigo-900 disabled:opacity-50"
                                />
                                <div>
                                  <span className="font-bold block text-slate-700">Edit / Update</span>
                                  <span className="text-[9px] text-slate-400 block font-sans">Can modify existing data</span>
                                </div>
                              </label>

                              <label className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-lg cursor-pointer hover:bg-slate-50">
                                <input 
                                  type="checkbox"
                                  checked={!!details.delete}
                                  onChange={() => toggleDetailedAction(m.key, 'delete')}
                                  disabled={!hasPerm}
                                  className="rounded text-indigo-900 accent-indigo-900 disabled:opacity-50"
                                />
                                <div>
                                  <span className="font-bold block text-slate-700">Delete</span>
                                  <span className="text-[9px] text-slate-400 block font-sans">Can permanently remove records</span>
                                </div>
                              </label>

                              <label className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-lg cursor-pointer hover:bg-slate-50">
                                <input 
                                  type="checkbox"
                                  checked={!!details.approve}
                                  onChange={() => toggleDetailedAction(m.key, 'approve')}
                                  disabled={!hasPerm}
                                  className="rounded text-indigo-900 accent-indigo-900 disabled:opacity-50"
                                />
                                <div>
                                  <span className="font-bold block text-slate-700">Approve</span>
                                  <span className="text-[9px] text-slate-400 block font-sans">Can sign off requests</span>
                                </div>
                              </label>

                              <label className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-lg cursor-pointer hover:bg-slate-50">
                                <input 
                                  type="checkbox"
                                  checked={!!details.export}
                                  onChange={() => toggleDetailedAction(m.key, 'export')}
                                  disabled={!hasPerm}
                                  className="rounded text-indigo-900 accent-indigo-900 disabled:opacity-50"
                                />
                                <div>
                                  <span className="font-bold block text-slate-700">Export / Download</span>
                                  <span className="text-[9px] text-slate-400 block font-sans">Can export PDF / Excel</span>
                                </div>
                              </label>
                            </div>
                          </div>

                          {/* Part 2: Sub-module Clearance Permissions */}
                          {DEFAULT_SUB_MODULES[m.key] && DEFAULT_SUB_MODULES[m.key].length > 0 && (
                            <div className="space-y-2 pt-2 border-t border-slate-250">
                              <span className="font-bold text-neutral-800 text-[10px] uppercase tracking-wider block font-mono">II. Sub-Module & Feature Level Clearance</span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                {DEFAULT_SUB_MODULES[m.key].map(sub => {
                                  const subPerm = !!details.subModules[sub];
                                  return (
                                    <label key={sub} className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-lg cursor-pointer hover:bg-slate-50">
                                      <input 
                                        type="checkbox"
                                        checked={subPerm}
                                        onChange={() => toggleSubModulePermission(m.key, sub)}
                                        disabled={!hasPerm}
                                        className="rounded text-indigo-900 accent-indigo-900 disabled:opacity-50"
                                      />
                                      <span className="font-semibold text-slate-700">{sub}</span>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Form actions */}
            <div className="pt-4 border-t flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border rounded-xl hover:bg-slate-50 font-bold transition text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-900 hover:bg-indigo-950 text-white font-bold rounded-xl transition shadow-md"
              >
                {editingAccountId ? 'Save Credentials' : 'Provision Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Accounts List Table Grid */}
      {!showForm && (
        <div className="bg-white rounded-xl border border-neutral-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-neutral-50 font-mono text-neutral-500 uppercase text-xs border-b">
                  <th className="p-3">ID</th>
                  <th className="p-3">User Profile / Username</th>
                  <th className="p-3">Assigned Role</th>
                  <th className="p-3">Allow / Deny</th>
                  <th className="p-3">Module Permissions / Access Areas</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-xs text-neutral-750">
                {filteredAccounts.map(acc => {
                  const grantedCount = Object.values(acc.permissions).filter(Boolean).length;
                  return (
                    <tr key={acc.id} className="hover:bg-neutral-50/50">
                      <td className="p-3 font-mono font-bold text-indigo-900">{acc.id}</td>
                      <td className="p-3">
                        <div className="font-semibold text-neutral-850">{acc.fullName}</div>
                        <div className="text-[10px] text-neutral-450 font-mono">@{acc.username} &bull; {acc.email}</div>
                      </td>
                      <td className="p-3 font-semibold text-indigo-950">{acc.role}</td>
                      <td className="p-3 whitespace-nowrap">
                        <button
                          type="button"
                          id={`btn-toggle-clearance-${acc.id}`}
                          onClick={() => toggleAccountStatus(acc.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[10px] border transition ${
                            acc.isActive 
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100' 
                              : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                          }`}
                        >
                          {acc.isActive ? (
                            <>
                              <Unlock size={10} />
                              <span>Clearance: APPROVED</span>
                            </>
                          ) : (
                            <>
                              <Lock size={10} />
                              <span>Clearance: LOCKED</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="p-3 max-w-xs">
                        <div className="flex flex-wrap gap-1">
                          {ALL_MODULES.filter(m => acc.permissions[m.key as keyof typeof acc.permissions]).slice(0, 4).map(m => (
                            <span key={m.key} className="bg-slate-100 text-slate-800 font-mono text-[9px] px-1.5 py-0.5 rounded font-bold">
                              {m.key.slice(0, 8)}..
                            </span>
                          ))}
                          {grantedCount > 4 && (
                            <span className="bg-indigo-50 text-indigo-900 font-bold text-[9px] px-1.5 py-0.5 rounded">
                              +{grantedCount - 4} more
                            </span>
                          )}
                          {grantedCount === 0 && (
                            <span className="text-neutral-400 italic text-[10px]">No modules permitted</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <button
                          id={`btn-edit-account-${acc.id}`}
                          onClick={() => handleOpenEditForm(acc)}
                          className="text-[11px] font-bold text-indigo-900 hover:underline mr-3"
                        >
                          Edit File
                        </button>
                        <button
                          id={`btn-delete-account-${acc.id}`}
                          onClick={() => handleDeleteAccount(acc.id, acc.fullName)}
                          className={`text-[11px] font-bold ${
                            acc.id === 'ACC-001' ? 'text-neutral-300 cursor-not-allowed' : 'text-rose-600 hover:underline'
                          }`}
                          disabled={acc.id === 'ACC-001'}
                        >
                          Revoke
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredAccounts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-neutral-400 italic">
                      No administrative system accounts match the applied filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
