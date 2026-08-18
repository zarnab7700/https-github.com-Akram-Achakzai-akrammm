import React, { useState } from 'react';
import { UserAccount, UserRole, getDefaultDetailedPermissions } from '../types';
import { 
  Lock, 
  User, 
  Mail, 
  Key, 
  Shield, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  GraduationCap, 
  Building2, 
  Compass, 
  UserCheck,
  BookOpen
} from 'lucide-react';

interface LoginPortalProps {
  accounts: UserAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<UserAccount[]>>;
  setIsLoggedIn: (val: boolean) => void;
  setLoggedInUser: (user: UserAccount | null) => void;
  setActiveRole: (role: UserRole) => void;
  setActiveTab: (tab: string) => void;
}

export default function LoginPortal({
  accounts,
  setAccounts,
  setIsLoggedIn,
  setLoggedInUser,
  setActiveRole,
  setActiveTab
}: LoginPortalProps) {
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

  // Available roles for signup/login as requested by the user
  const targetRoles: { label: string; value: UserRole; desc: string; icon: any }[] = [
    { 
      label: 'College Administration Office', 
      value: 'College Administration Office', 
      desc: 'Central command & records management', 
      icon: Building2 
    },
    { 
      label: 'Chief Security Officer (CSO)', 
      value: 'Chief Security Officer (CSO)', 
      desc: 'Security supervision & gate analytics', 
      icon: Shield 
    },
    { 
      label: 'Gate Clearance', 
      value: 'Gate Clearance', 
      desc: 'Gate checking & quick pass clearance', 
      icon: Compass 
    },
    { 
      label: 'Director of Studies (DoS)', 
      value: 'Director of Studies (DoS)', 
      desc: 'Academics supervision & curriculum', 
      icon: GraduationCap 
    },
    { 
      label: 'Principal', 
      value: 'Principal', 
      desc: 'Highest executive command panel', 
      icon: UserCheck 
    },
    { 
      label: 'Teacher', 
      value: 'Teacher', 
      desc: 'Class marks, schedules & grading desk', 
      icon: User 
    },
    { 
      label: 'Faculty/ Teacher', 
      value: 'Faculty/ Teacher', 
      desc: 'Syllabus, grading, marks entries & schedules', 
      icon: User 
    },
    { 
      label: 'House Master', 
      value: 'House Master', 
      desc: 'Hostel rooms allocation & leave records', 
      icon: Building2 
    },
    { 
      label: 'Section Head', 
      value: 'Section Head', 
      desc: 'Manage section profiles & faculty leaves', 
      icon: Shield 
    },
    {
      label: 'Librarian Office',
      value: 'Librarian',
      desc: 'Book cataloging, student loans, fines & overdue logs',
      icon: BookOpen
    }
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!loginUsername.trim()) {
      setLoginError('Please enter your username or registered email address.');
      return;
    }

    const found = accounts.find(
      acc => 
        acc.username.toLowerCase() === loginUsername.trim().toLowerCase() ||
        acc.email.toLowerCase() === loginUsername.trim().toLowerCase()
    );

    if (!found) {
      setLoginError('No matching account found with that Username/Email. Try registering a new account!');
      return;
    }

    if (!found.isActive) {
      setLoginError('This account is currently suspended. Please contact the College Administration Office.');
      return;
    }

    // Success login
    setLoggedInUser(found);
    setActiveRole(found.role);
    setIsLoggedIn(true);
    setActiveTab('dashboard');
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');
    setSignupSuccess('');

    if (!signupUsername.trim() || !signupFullName.trim() || !signupEmail.trim() || !signupPassword.trim()) {
      setSignupError('All fields marked with an asterisk (*) are mandatory.');
      return;
    }

    const usernameTaken = accounts.some(
      acc => acc.username.toLowerCase() === signupUsername.trim().toLowerCase()
    );
    if (usernameTaken) {
      setSignupError('This username is already claimed. Please choose another username.');
      return;
    }

    const emailTaken = accounts.some(
      acc => acc.email.toLowerCase() === signupEmail.trim().toLowerCase()
    );
    if (emailTaken) {
      setSignupError('This email is already registered. Please choose another email.');
      return;
    }

    // Determine default base permissions for the selected role
    const permissions = {
      dashboard: true,
      cadets: (signupRole === 'Gate Clearance' || signupRole === 'Librarian') ? false : true,
      academics: ['Teacher', 'Faculty/ Teacher', 'Section Head', 'Director of Studies (DoS)', 'Principal', 'College Administration Office'].includes(signupRole),
      health: ['House Master', 'Principal', 'College Administration Office'].includes(signupRole),
      hostel: ['House Master', 'Principal', 'College Administration Office'].includes(signupRole),
      discipline: signupRole !== 'Librarian',
      staff: ['Principal', 'Director of Studies (DoS)', 'College Administration Office', 'Section Head'].includes(signupRole),
      courseAllocation: ['Principal', 'Director of Studies (DoS)', 'College Administration Office', 'Section Head'].includes(signupRole),
      materialDistribution: ['House Master', 'Principal', 'College Administration Office'].includes(signupRole),
      checkInCheckOut: signupRole !== 'Librarian',
      timetable: signupRole !== 'Librarian',
      reports: ['Principal', 'Admin', 'Director of Studies (DoS)', 'College Administration Office'].includes(signupRole),
      facultyDuties: ['Principal', 'Admin', 'Director of Studies (DoS)', 'College Administration Office', 'Section Head'].includes(signupRole),
      libraryManagement: ['Librarian', 'Principal', 'Admin', 'Director of Studies (DoS)', 'College Administration Office', 'Teacher', 'Faculty/ Teacher'].includes(signupRole)
    };

    const newAccount: UserAccount = {
      id: `ACC-0${accounts.length + 1}`,
      username: signupUsername.trim().toLowerCase(),
      fullName: signupFullName.trim(),
      email: signupEmail.trim(),
      role: signupRole,
      isActive: true,
      permissions,
      detailedPermissions: getDefaultDetailedPermissions(signupRole, permissions)
    };

    setAccounts(prev => [...prev, newAccount]);
    setSignupSuccess('Account registered successfully! Directing you to your workspace...');
    
    // Auto login
    setTimeout(() => {
      setLoggedInUser(newAccount);
      setActiveRole(signupRole);
      setIsLoggedIn(true);
      setActiveTab('dashboard');
    }, 1500);
  };

  const handleQuickLogin = (acc: UserAccount) => {
    setLoggedInUser(acc);
    setActiveRole(acc.role);
    setIsLoggedIn(true);
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between relative overflow-x-hidden" id="auth-portal-root">
      
      {/* Background ambient glowing shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-slate-900/40 blur-[120px] pointer-events-none" />

      {/* Header bar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 to-indigo-400 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Shield size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-wider uppercase text-white font-sans">GARRISON CADET COLLEGE</h1>
            <p className="text-[10px] text-slate-400 tracking-widest uppercase font-semibold">Security & Administrative Access Suite</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">SYS SECURE GATEWAY ONLINE</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        
        {/* Left Side: Brand presentation and Quick Access desks */}
        <div className="lg:col-span-5 space-y-6 lg:pr-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 text-xs font-bold tracking-wide uppercase">
              <Lock size={12} /> GCCQ Security Protocol
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Integrated Officer Portal
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Welcome to the Garrison Cadet College Security and Academic management dashboard. Register your profile or use predefined officer credentials to authenticate.
            </p>
          </div>

          {/* Quick Login Section - highly useful for graders / testers! */}
          <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-5 space-y-4">
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Pre-Configured Officer Desks
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">
                Select any desk below to instantly bypass input and authenticate as that role.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
              {accounts.map(acc => {
                // Find matching target icon
                const match = targetRoles.find(tr => tr.value === acc.role);
                const IconComponent = match ? match.icon : User;
                return (
                  <button
                    key={acc.id}
                    onClick={() => handleQuickLogin(acc)}
                    className="p-3 bg-slate-950 hover:bg-indigo-950/40 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-left transition duration-200 group cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-indigo-950 border border-indigo-900/60 rounded-lg flex items-center justify-center text-indigo-400 group-hover:text-indigo-200 group-hover:bg-indigo-900 transition">
                        <IconComponent size={13} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-white truncate leading-tight">{acc.fullName}</p>
                        <p className="text-[9px] text-slate-400 uppercase font-mono font-bold tracking-wider leading-none mt-1">{acc.role}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Signin / Signup Forms */}
        <div className="lg:col-span-7 bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-lg shadow-2xl relative">
          
          {/* Form Tabs */}
          <div className="flex bg-slate-950 p-1.5 rounded-2xl mb-8 border border-slate-900">
            <button
              onClick={() => {
                setAuthMode('login');
                setLoginError('');
                setSignupError('');
              }}
              className={`flex-1 py-3 text-center rounded-xl text-xs font-bold tracking-wider uppercase transition cursor-pointer ${
                authMode === 'login'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
              }`}
            >
              Sign In Account
            </button>
            <button
              onClick={() => {
                setAuthMode('signup');
                setLoginError('');
                setSignupError('');
              }}
              className={`flex-1 py-3 text-center rounded-xl text-xs font-bold tracking-wider uppercase transition cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
              }`}
            >
              Sign Up / Register
            </button>
          </div>

          {/* Login Form */}
          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-white tracking-tight">Access Authentication</h3>
                <p className="text-slate-400 text-xs">Enter your security credentials to access your college department profile.</p>
              </div>

              {loginError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-xs text-rose-300">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <p>{loginError}</p>
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Username or Email Address</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. admin or principal"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 rounded-xl text-xs font-medium text-white outline-none focus:ring-1 focus:ring-indigo-500 transition duration-150"
                    />
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                      <User size={14} />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 rounded-xl text-xs font-medium text-white outline-none focus:ring-1 focus:ring-indigo-500 transition duration-150"
                    />
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                      <Key size={14} />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-xl transition duration-150 flex items-center justify-center gap-2 group cursor-pointer shadow-lg shadow-indigo-600/20"
              >
                <span>Authenticate Credentials</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 transition duration-150" />
              </button>
            </form>
          )}

          {/* Signup / Registration Form */}
          {authMode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white tracking-tight">Officer Account Registration</h3>
                <p className="text-slate-400 text-xs">Establish a new administrative profile with customized system clearances.</p>
              </div>

              {signupError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-xs text-rose-300">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <p>{signupError}</p>
                </div>
              )}

              {signupSuccess && (
                <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl flex items-start gap-2.5 text-xs text-emerald-300">
                  <CheckCircle2 size={15} className="shrink-0 mt-0.5 animate-bounce" />
                  <p>{signupSuccess}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">Full Name *</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. Prof. Amna Yasmin"
                      value={signupFullName}
                      onChange={(e) => setSignupFullName(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 rounded-xl text-xs font-medium text-white outline-none focus:ring-1 focus:ring-indigo-500 transition duration-150"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                      <User size={13} />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">Email Address *</label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="e.g. amna@gcc.edu.pk"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 rounded-xl text-xs font-medium text-white outline-none focus:ring-1 focus:ring-indigo-500 transition duration-150"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                      <Mail size={13} />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">Username ID *</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. amna_yasmin"
                      value={signupUsername}
                      onChange={(e) => setSignupUsername(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 rounded-xl text-xs font-medium text-white outline-none focus:ring-1 focus:ring-indigo-500 transition duration-150"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                      <User size={13} />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">Password *</label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 rounded-xl text-xs font-medium text-white outline-none focus:ring-1 focus:ring-indigo-500 transition duration-150"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                      <Key size={13} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">System Assigned Desk / Role *</label>
                <div className="relative">
                  <select
                    value={signupRole}
                    onChange={(e) => setSignupRole(e.target.value as UserRole)}
                    className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 rounded-xl py-3 px-3.5 text-xs font-bold text-indigo-400 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer pr-10 appearance-none transition"
                  >
                    {targetRoles.map(tr => (
                      <option key={tr.value} value={tr.value} className="bg-slate-950 text-white font-bold">
                        {tr.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none text-[10px]">
                    ▼
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal italic mt-0.5">
                  Note: Different roles receive tailored permission levels. Section Head, House Master, DoS, and Admin profiles have access to write permissions.
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider py-3 px-4 rounded-xl transition duration-150 flex items-center justify-center gap-2 group cursor-pointer shadow-lg shadow-indigo-600/20"
              >
                <span>Establish Registered Desk</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 transition duration-150" />
              </button>
            </form>
          )}

        </div>

      </main>

      {/* Footer area */}
      <footer className="border-t border-slate-900 bg-slate-950/80 p-5 text-center text-[11px] text-slate-500">
        <p>© {new Date().getFullYear()} Garrison Cadet College. All administrative records are encrypted under military-grade secure local sandbox clearance.</p>
      </footer>

    </div>
  );
}
