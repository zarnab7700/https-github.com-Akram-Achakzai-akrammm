import React, { useState } from 'react';
import { 
  BookOpen, 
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
  Bookmark, 
  DollarSign, 
  Hash, 
  BookOpenCheck, 
  Library,
  User,
  Info
} from 'lucide-react';
import { LibraryBook, BookLoan, Cadet, UserRole } from '../types';

interface LibraryManagementModuleProps {
  books: LibraryBook[];
  setBooks: React.Dispatch<React.SetStateAction<LibraryBook[]>>;
  loans: BookLoan[];
  setLoans: React.Dispatch<React.SetStateAction<BookLoan[]>>;
  cadets: Cadet[];
  activeRole: UserRole;
}

export default function LibraryManagementModule({
  books,
  setBooks,
  loans,
  setLoans,
  cadets,
  activeRole
}: LibraryManagementModuleProps) {
  // Master Tab: 'catalog' | 'loans'
  const [activeTab, setActiveTab] = useState<'catalog' | 'loans'>('catalog');

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loanStatusFilter, setLoanStatusFilter] = useState('All');

  // Modal / Form state for Books
  const [showBookModal, setShowBookModal] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookIsbn, setBookIsbn] = useState('');
  const [bookCategory, setBookCategory] = useState('General Fiction');
  const [bookTotalCopies, setBookTotalCopies] = useState<number>(5);
  const [bookShelfLocation, setBookShelfLocation] = useState('Aisle 3 - Shelf B');

  // Modal / Form state for Issuing Book
  const [showIssueModal, setShowIssueModal] = useState(false);
  
  const [issueBookId, setIssueBookId] = useState(books[0]?.id || '');
  const [issueCadetKit, setIssueCadetKit] = useState('');
  const [issueCadetName, setIssueCadetName] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(() => {
    const defaultDue = new Date();
    defaultDue.setDate(defaultDue.getDate() + 14); // 14-day standard lending period
    return defaultDue.toISOString().split('T')[0];
  });

  const categories = [
    'All', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 
    'Computer Science', 'General Fiction', 'History', 'Biography', 'Islamic Studies', 
    'Urdu Literature', 'English Literature', 'Encyclopedias'
  ];

  const writeAllowed = ['Admin', 'Principal', 'Director of Studies (DoS)', 'College Administration Office', 'Administration Office', 'Librarian'].includes(activeRole);

  // Overdue fine helper (20 PKR per day overdue)
  const calculateFine = (loan: BookLoan): number => {
    if (loan.status === 'Returned') return loan.fineAmount;

    const due = new Date(loan.dueDate);
    const today = new Date();
    
    if (today > due) {
      const diffTime = Math.abs(today.getTime() - due.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays * 20; // 20 PKR per day
    }
    return 0;
  };

  // -------------------------------------------------------------
  // CRUD Handlers for Books
  // -------------------------------------------------------------
  const handleStartAddBook = () => {
    setEditingBookId(null);
    setBookTitle('');
    setBookAuthor('');
    setBookIsbn('');
    setBookCategory('Physics');
    setBookTotalCopies(5);
    setBookShelfLocation('Aisle 4 - Shelf C');
    setShowBookModal(true);
  };

  const handleStartEditBook = (book: LibraryBook) => {
    setEditingBookId(book.id);
    setBookTitle(book.title);
    setBookAuthor(book.author);
    setBookIsbn(book.isbn);
    setBookCategory(book.category);
    setBookTotalCopies(book.totalCopies);
    setBookShelfLocation(book.shelfLocation);
    setShowBookModal(true);
  };

  const handleSaveBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim() || !bookAuthor.trim() || !bookIsbn.trim()) {
      alert('Please fill out all mandatory fields.');
      return;
    }

    if (editingBookId) {
      setBooks(prev => prev.map(b => b.id === editingBookId ? {
        ...b,
        title: bookTitle,
        author: bookAuthor,
        isbn: bookIsbn,
        category: bookCategory,
        totalCopies: bookTotalCopies,
        availableCopies: b.availableCopies + (bookTotalCopies - b.totalCopies), // adjust available count
        shelfLocation: bookShelfLocation
      } : b));
    } else {
      const newBook: LibraryBook = {
        id: `BK-${Date.now().toString().slice(-4)}`,
        title: bookTitle,
        author: bookAuthor,
        isbn: bookIsbn,
        category: bookCategory,
        totalCopies: bookTotalCopies,
        availableCopies: bookTotalCopies,
        shelfLocation: bookShelfLocation
      };
      setBooks(prev => [newBook, ...prev]);
    }
    setShowBookModal(false);
  };

  const handleDeleteBook = (id: string) => {
    const isLoaned = loans.some(l => l.bookId === id && l.status === 'Issued');
    if (isLoaned) {
      alert('Cannot delete this book. There are active outstanding student loans associated with it.');
      return;
    }
    if (window.confirm('Are you sure you want to delete this book from the library database?')) {
      setBooks(prev => prev.filter(b => b.id !== id));
    }
  };

  // -------------------------------------------------------------
  // Issuance and Returns Handlers
  // -------------------------------------------------------------
  const handleStartIssueBook = (bookId?: string) => {
    setIssueBookId(bookId || books[0]?.id || '');
    setIssueCadetKit('');
    setIssueCadetName('');
    setIssueDate(new Date().toISOString().split('T')[0]);
    const dDate = new Date();
    dDate.setDate(dDate.getDate() + 14);
    setDueDate(dDate.toISOString().split('T')[0]);
    setShowIssueModal(true);
  };

  const handleSearchCadet = (kitNum: string) => {
    setIssueCadetKit(kitNum);
    const cadet = cadets.find(c => c.kitNumber === kitNum || c.id === kitNum);
    if (cadet) {
      setIssueCadetName(cadet.fullName);
    } else {
      setIssueCadetName('');
    }
  };

  const handleIssueBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueBookId) {
      alert('Please select a book to issue.');
      return;
    }
    if (!issueCadetKit.trim() || !issueCadetName.trim()) {
      alert('Please provide a valid registered Cadet Kit Number.');
      return;
    }

    const book = books.find(b => b.id === issueBookId);
    if (!book) return;

    if (book.availableCopies <= 0) {
      alert('No physical copies of this book are currently available in library inventory.');
      return;
    }

    // Add Loan
    const newLoan: BookLoan = {
      id: `LN-${Date.now().toString().slice(-4)}`,
      bookId: issueBookId,
      bookTitle: book.title,
      cadetKitNumber: issueCadetKit,
      cadetName: issueCadetName,
      issueDate,
      dueDate,
      fineAmount: 0,
      status: 'Issued'
    };

    // Update book inventory
    setBooks(prev => prev.map(b => b.id === issueBookId ? { ...b, availableCopies: b.availableCopies - 1 } : b));
    setLoans(prev => [newLoan, ...prev]);
    setShowIssueModal(false);
    alert(`Successfully issued "${book.title}" to Cadet ${issueCadetName} (Kit-${issueCadetKit}).`);
  };

  const handleReturnBook = (loan: BookLoan) => {
    const fine = calculateFine(loan);
    let confirmMsg = `Return "${loan.bookTitle}" from Cadet ${loan.cadetName}?`;
    if (fine > 0) {
      confirmMsg += `\n\n⚠️ Fine Accumulated: ${fine} PKR due to delay. Confirm fine settlement?`;
    }

    if (window.confirm(confirmMsg)) {
      setLoans(prev => prev.map(l => l.id === loan.id ? {
        ...l,
        returnDate: new Date().toISOString().split('T')[0],
        fineAmount: fine,
        status: 'Returned'
      } : l));

      // Put copy back in inventory
      setBooks(prev => prev.map(b => b.id === loan.bookId ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) } : b));
    }
  };

  // -------------------------------------------------------------
  // Calculations & Filtering
  // -------------------------------------------------------------
  const totalBooksCount = books.reduce((sum, b) => sum + b.totalCopies, 0);
  const activeLoansCount = loans.filter(l => l.status === 'Issued').length;
  
  // Real-time calculated overdues
  const overdueLoans = loans.filter(l => {
    if (l.status === 'Returned') return false;
    const due = new Date(l.dueDate);
    return new Date() > due;
  });
  
  const totalOutstandingFines = loans.reduce((sum, l) => sum + (l.status === 'Issued' ? calculateFine(l) : l.fineAmount), 0);

  const filteredBooks = books.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.isbn.includes(searchTerm);
    const matchesCategory = selectedCategory === 'All' || b.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredLoans = loans.filter(l => {
    const matchesSearch = l.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          l.cadetName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          l.cadetKitNumber.includes(searchTerm);
    
    // Check Status Filter
    const calcStatus = l.status === 'Issued' && new Date() > new Date(l.dueDate) ? 'Overdue' : l.status;
    const matchesStatus = loanStatusFilter === 'All' || 
                          (loanStatusFilter === 'Overdue' && calcStatus === 'Overdue') ||
                          (loanStatusFilter === 'Issued' && calcStatus === 'Issued') ||
                          (loanStatusFilter === 'Returned' && calcStatus === 'Returned');
                          
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 text-xs font-sans animate-fade-in" id="library-management-root">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-2xl border border-neutral-150 shadow-3xs gap-4">
        <div>
          <h1 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Library className="text-indigo-900" size={20} />
            Library Management Desk
          </h1>
          <p className="text-neutral-500 font-medium text-[11px] mt-0.5">
            Administer the cadet college library catalog, log student book loans, monitor due dates, and track fines.
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {writeAllowed && (
            <>
              <button
                onClick={handleStartAddBook}
                className="bg-indigo-900 hover:bg-indigo-950 text-white font-bold py-2 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm w-full sm:w-auto"
                id="btn-add-library-book"
              >
                <Plus size={14} /> Add Book Title
              </button>
              <button
                onClick={() => handleStartIssueBook()}
                className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-2 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm w-full sm:w-auto"
                id="btn-issue-book"
              >
                <BookOpenCheck size={14} /> Issue Book to Cadet
              </button>
            </>
          )}
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="library-stats-dashboard">
        <div className="bg-white p-4 rounded-2xl border border-neutral-150 shadow-3xs flex items-center gap-3.5">
          <div className="p-2.5 bg-indigo-50 text-indigo-900 rounded-xl">
            <BookOpen size={18} />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Total Books Cataloged</p>
            <p className="text-base font-extrabold text-slate-800">{totalBooksCount} <span className="text-[10px] text-neutral-400 font-medium">({books.length} titles)</span></p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-150 shadow-3xs flex items-center gap-3.5">
          <div className="p-2.5 bg-emerald-50 text-emerald-900 rounded-xl">
            <BookOpenCheck size={18} />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Active Loans</p>
            <p className="text-base font-extrabold text-slate-800">{activeLoansCount}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-150 shadow-3xs flex items-center gap-3.5">
          <div className="p-2.5 bg-rose-50 text-rose-900 rounded-xl">
            <AlertTriangle size={18} />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Overdue Delays</p>
            <p className="text-base font-extrabold text-slate-800">{overdueLoans.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-150 shadow-3xs flex items-center gap-3.5">
          <div className="p-2.5 bg-amber-50 text-amber-950 rounded-xl">
            <DollarSign size={18} />
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Settled & Pending Fines</p>
            <p className="text-base font-extrabold text-slate-800">{totalOutstandingFines} <span className="text-[10px] text-neutral-400 font-medium">PKR</span></p>
          </div>
        </div>
      </div>

      {/* Control Navigation and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-150 shadow-3xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex bg-neutral-100 p-1 rounded-xl self-start gap-1">
            <button
              onClick={() => { setActiveTab('catalog'); setSearchTerm(''); }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition ${activeTab === 'catalog' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
            >
              Book Catalog Directory
            </button>
            <button
              onClick={() => { setActiveTab('loans'); setSearchTerm(''); }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition ${activeTab === 'loans' ? 'bg-white text-indigo-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
            >
              Lending & Issuance Logs ({loans.length})
            </button>
          </div>

          {/* Filters and Inputs */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-2.5 text-neutral-400" size={14} />
              <input
                type="text"
                placeholder={activeTab === 'catalog' ? "Search by title, author, ISBN..." : "Search by book, cadet name, kit..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 pl-9 pr-4 text-xs font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-900 transition"
              />
            </div>

            {activeTab === 'catalog' ? (
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-neutral-50 border border-neutral-200 text-xs rounded-xl px-3 py-2 font-medium text-neutral-700"
              >
                <option value="All">All Categories</option>
                {categories.slice(1).map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            ) : (
              <select
                value={loanStatusFilter}
                onChange={(e) => setLoanStatusFilter(e.target.value)}
                className="bg-neutral-50 border border-neutral-200 text-xs rounded-xl px-3 py-2 font-medium text-neutral-700"
              >
                <option value="All">All Lending Records</option>
                <option value="Issued">Active Outstanding</option>
                <option value="Overdue">Overdue Only</option>
                <option value="Returned">Returned Successfully</option>
              </select>
            )}
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------------
          TAB 1: BOOK CATALOG DIRECTORY
          ------------------------------------------------------------- */}
      {activeTab === 'catalog' && (
        <div className="bg-white rounded-2xl border border-neutral-150 shadow-3xs overflow-hidden">
          <div className="p-4 border-b bg-neutral-50/50 flex justify-between items-center">
            <span className="font-extrabold text-neutral-800 uppercase tracking-wide">Library Inventory</span>
            <span className="bg-indigo-50 text-indigo-900 font-bold px-2 py-0.5 rounded-full text-[10px]">{filteredBooks.length} Books Listed</span>
          </div>

          {/* Category Filter Pills */}
          <div className="px-4 py-3 bg-neutral-50/25 border-b border-neutral-100 flex flex-wrap gap-1.5 items-center" id="category-filter-pills-bar">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mr-1">Filter by Category:</span>
            {categories.map(cat => {
              const count = cat === 'All' 
                ? books.length 
                : books.filter(b => b.category === cat).length;
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full font-bold text-[10px] transition-all duration-150 flex items-center gap-1.5 border cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-900 text-white border-indigo-950 shadow-2xs'
                      : 'bg-white hover:bg-neutral-50 text-neutral-600 border-neutral-200'
                  }`}
                  id={`pill-filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {cat === 'All' ? 'All Books' : cat}
                  <span className={`px-1.5 py-0.25 rounded-full text-[8px] font-mono font-bold ${
                    isSelected ? 'bg-indigo-800 text-indigo-100' : 'bg-neutral-100 text-neutral-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          {filteredBooks.length === 0 ? (
            <div className="p-12 text-center text-neutral-400">
              <BookOpen className="mx-auto text-neutral-300 mb-2" size={32} />
              <p className="font-bold text-neutral-500">No Books Found</p>
              <p className="text-[11px] text-neutral-400 mt-1">Try adjusting your search criteria or register a new book title.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-neutral-50 text-neutral-500 font-bold uppercase text-[10px] tracking-wider border-b">
                    <th className="py-3 px-4">Title & ISBN</th>
                    <th className="py-3 px-4">Author</th>
                    <th className="py-3 px-4">Subject Stream</th>
                    <th className="py-3 px-4">Shelf Location</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Available / Total Copies</th>
                    {writeAllowed && <th className="py-3 px-4 text-center">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredBooks.map(b => (
                    <tr key={b.id} className="border-b hover:bg-neutral-50/35 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-start gap-2.5">
                          <div className="p-1.5 bg-indigo-50 text-indigo-900 rounded-lg mt-0.5">
                            <Bookmark size={14} />
                          </div>
                          <div>
                            <span className="font-extrabold text-slate-800 text-[12px]">{b.title}</span>
                            <span className="block text-[10px] text-neutral-400 font-mono mt-0.5">ISBN: {b.isbn} • ID: {b.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-700">{b.author}</td>
                      <td className="py-3 px-4">
                        <span className="bg-neutral-100 text-slate-700 font-semibold px-2 py-0.5 rounded-full text-[10px]">
                          {b.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-neutral-500">{b.shelfLocation}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase border ${
                          b.availableCopies === 0 
                            ? 'bg-rose-50 text-rose-800 border-rose-200' 
                            : b.availableCopies <= 2 
                            ? 'bg-amber-50 text-amber-800 border-amber-200 animate-pulse' 
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            b.availableCopies === 0 ? 'bg-rose-600' : b.availableCopies <= 2 ? 'bg-amber-500' : 'bg-emerald-600'
                          }`} />
                          {b.availableCopies === 0 ? 'Out of Stock' : b.availableCopies <= 2 ? 'Few Left' : 'Available'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5 font-bold">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                            b.availableCopies === 0 ? 'bg-rose-50 text-rose-700' :
                            b.availableCopies <= 2 ? 'bg-amber-50 text-amber-700 animate-pulse' :
                            'bg-emerald-50 text-emerald-800'
                          }`}>
                            {b.availableCopies} available
                          </span>
                          <span className="text-neutral-400 font-normal">/ {b.totalCopies} total</span>
                        </div>
                      </td>
                      {writeAllowed && (
                        <td className="py-3 px-4 text-center">
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => handleStartIssueBook(b.id)}
                              className="p-1 text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 rounded-md transition font-bold text-[10px] px-1.5 flex items-center gap-1"
                              title="Quick Issue"
                              disabled={b.availableCopies === 0}
                            >
                              <BookOpenCheck size={12} /> Issue
                            </button>
                            <button
                              onClick={() => handleStartEditBook(b)}
                              className="p-1 text-slate-500 hover:text-indigo-900 bg-neutral-50 hover:bg-neutral-100 rounded-md transition"
                              title="Edit details"
                            >
                              <Edit size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteBook(b.id)}
                              className="p-1 text-slate-500 hover:text-rose-600 bg-neutral-50 hover:bg-neutral-100 rounded-md transition"
                              title="Delete catalog"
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
          TAB 2: LENDING & ISSUANCE LOGS
          ------------------------------------------------------------- */}
      {activeTab === 'loans' && (
        <div className="bg-white rounded-2xl border border-neutral-150 shadow-3xs overflow-hidden">
          <div className="p-4 border-b bg-neutral-50/50 flex justify-between items-center">
            <span className="font-extrabold text-neutral-800 uppercase tracking-wide">Cadet Book Lendings</span>
            <span className="bg-indigo-50 text-indigo-900 font-bold px-2 py-0.5 rounded-full text-[10px]">{filteredLoans.length} Loans Logged</span>
          </div>
          {filteredLoans.length === 0 ? (
            <div className="p-12 text-center text-neutral-400">
              <Clock className="mx-auto text-neutral-300 mb-2" size={32} />
              <p className="font-bold text-neutral-500">No Lending Records Found</p>
              <p className="text-[11px] text-neutral-400 mt-1">Issue a book to a cadet to initiate checkout records.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-neutral-50 text-neutral-500 font-bold uppercase text-[10px] tracking-wider border-b">
                    <th className="py-3 px-4">Lent Book</th>
                    <th className="py-3 px-4">Issued To</th>
                    <th className="py-3 px-4">Issue Date</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Return Date</th>
                    <th className="py-3 px-4 text-right">Fine (PKR)</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    {writeAllowed && <th className="py-3 px-4 text-center">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredLoans.map(l => {
                    const currentFine = calculateFine(l);
                    const isOverdue = l.status === 'Issued' && new Date() > new Date(l.dueDate);
                    
                    return (
                      <tr key={l.id} className="border-b hover:bg-neutral-50/35 transition">
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-800">{l.bookTitle}</span>
                          <span className="block text-[10px] text-neutral-400 font-mono mt-0.5">Loan Reference: {l.id}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-800 block">{l.cadetName}</span>
                          <span className="text-[10px] text-neutral-400 font-mono font-bold">Kit-{l.cadetKitNumber}</span>
                        </td>
                        <td className="py-3 px-4 text-neutral-500 font-medium">{l.issueDate}</td>
                        <td className="py-3 px-4 text-neutral-500 font-medium">{l.dueDate}</td>
                        <td className="py-3 px-4 text-neutral-500 font-medium italic">{l.returnDate || 'Pending Return'}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-800">
                          {currentFine > 0 ? (
                            <span className={l.status === 'Returned' ? 'text-slate-600' : 'text-rose-600 font-extrabold animate-pulse'}>
                              {currentFine} PKR
                            </span>
                          ) : (
                            <span className="text-neutral-300">--</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase ${
                            l.status === 'Returned' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                            isOverdue ? 'bg-rose-50 text-rose-800 border border-rose-200 animate-pulse' :
                            'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}>
                            {isOverdue ? 'Overdue' : l.status}
                          </span>
                        </td>
                        {writeAllowed && (
                          <td className="py-3 px-4 text-center">
                            {l.status === 'Issued' ? (
                              <button
                                onClick={() => handleReturnBook(l)}
                                className="bg-emerald-800 hover:bg-emerald-950 text-white font-bold py-1 px-2.5 rounded-lg text-[10px] shadow-sm transition"
                              >
                                Mark Returned
                              </button>
                            ) : (
                              <span className="text-neutral-400 text-[10px] font-bold flex items-center justify-center gap-0.5">
                                <CheckCircle size={12} className="text-emerald-700" /> Settled
                              </span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------------
          MODAL: ADD/EDIT BOOK IN CATALOG
          ------------------------------------------------------------- */}
      {showBookModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-3xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-xl max-w-md w-full overflow-hidden text-neutral-700 animate-slide-up">
            <div className="bg-indigo-900 p-4 text-white flex justify-between items-center">
              <span className="font-bold text-xs uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles size={14} className="text-amber-400" />
                {editingBookId ? 'Modify Catalog Record' : 'Add New Book to Inventory'}
              </span>
              <button onClick={() => setShowBookModal(false)} className="text-white/80 hover:text-white font-extrabold text-sm">&times;</button>
            </div>
            <form onSubmit={handleSaveBook} className="p-5 space-y-4">
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Book Title *</label>
                <input
                  type="text"
                  placeholder="Enter complete book title"
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Author Name *</label>
                  <input
                    type="text"
                    placeholder="Primary Author"
                    value={bookAuthor}
                    onChange={(e) => setBookAuthor(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">ISBN Reference *</label>
                  <input
                    type="text"
                    placeholder="ISBN-13 or Code"
                    value={bookIsbn}
                    onChange={(e) => setBookIsbn(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Subject Category *</label>
                  <select
                    value={bookCategory}
                    onChange={(e) => setBookCategory(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  >
                    {categories.slice(1).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Physical Stock Copies *</label>
                  <input
                    type="number"
                    min="1"
                    value={bookTotalCopies}
                    onChange={(e) => setBookTotalCopies(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-600 font-bold mb-1">Shelf / Aisle Location *</label>
                <input
                  type="text"
                  placeholder="e.g. Aisle 3 - Shelf D, Physics lab cab, Head desk"
                  value={bookShelfLocation}
                  onChange={(e) => setBookShelfLocation(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-900 hover:bg-indigo-950 text-white font-bold rounded-xl shadow-md transition"
                >
                  {editingBookId ? 'Save Changes' : 'Catalog Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          MODAL: ISSUE BOOK TO CADET
          ------------------------------------------------------------- */}
      {showIssueModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-3xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-xl max-w-md w-full overflow-hidden text-neutral-700 animate-slide-up">
            <div className="bg-indigo-900 p-4 text-white flex justify-between items-center">
              <span className="font-bold text-xs uppercase tracking-wide flex items-center gap-1.5">
                <BookOpenCheck size={14} className="text-emerald-400" />
                Issue Book to Cadet Student
              </span>
              <button onClick={() => setShowIssueModal(false)} className="text-white/80 hover:text-white font-extrabold text-sm">&times;</button>
            </div>
            <form onSubmit={handleIssueBookSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-neutral-600 font-bold mb-1">Select Book Title *</label>
                <select
                  value={issueBookId}
                  onChange={(e) => setIssueBookId(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                >
                  <option value="" disabled>-- Select Available Title --</option>
                  {books.map(b => (
                    <option key={b.id} value={b.id} disabled={b.availableCopies <= 0}>
                      {b.title} ({b.availableCopies} available in {b.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Cadet Kit Number *</label>
                  <input
                    type="text"
                    placeholder="Enter Kit (e.g. 1001)"
                    value={issueCadetKit}
                    onChange={(e) => handleSearchCadet(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Cadet Name Match</label>
                  <input
                    type="text"
                    disabled
                    placeholder="Auto-searched Name..."
                    value={issueCadetName}
                    className="w-full bg-neutral-100 border p-2 text-xs rounded-xl text-slate-700 font-extrabold cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-150 flex items-center gap-2 text-[10px] text-neutral-500 font-sans leading-normal">
                <Info size={14} className="text-indigo-900 shrink-0" />
                <span>
                  {issueCadetName ? (
                    <span className="text-emerald-800 font-bold">✓ Matching Cadet "{issueCadetName}" was verified in system directory.</span>
                  ) : (
                    <span>Input an active Cadet Kit number to pull up registration details. Try <b>1101</b>, <b>1201</b>, etc.</span>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Issue Lending Date *</label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-neutral-600 font-bold mb-1">Required Due Date *</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded-xl focus:bg-white focus:ring-1 focus:ring-indigo-900 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setShowIssueModal(false)}
                  className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!issueCadetName}
                  className={`px-4 py-2 text-white font-bold rounded-xl shadow-md transition ${
                    issueCadetName ? 'bg-emerald-800 hover:bg-emerald-950' : 'bg-neutral-300 cursor-not-allowed'
                  }`}
                >
                  Issue Book Roster
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
