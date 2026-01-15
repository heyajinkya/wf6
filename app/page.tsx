"use client";
import React, { useState, useMemo, useEffect } from "react";
import { 
  ClipboardList, 
  CheckSquare, 
  Users, 
  Send, 
  BarChart3, 
  LogOut, 
  Search, 
  ChevronRight,
  Dice5,
  CheckCircle,
  AlertCircle,
  Clock,
  Download,
  School,
  GraduationCap,
  X,
  Filter,
  ArrowUpDown,
  MoreHorizontal
} from "lucide-react";

// ============================================================================
// CONFIG & THEME
// ============================================================================

const THEME = {
  bg: "bg-[#f5f7fa]",
  text: "text-[#1a202c]",
  textMuted: "text-[#64748b]",
  border: "border-[#e2e8f0]",
  sidebarBg: "bg-[#1e293b]", 
  sidebarText: "text-[#cbd5e1]",
  sidebarTextMuted: "text-[#94a3b8]",
  sidebarHover: "hover:bg-white/5",
  activeNavBg: "bg-[rgba(245,158,11,0.1)]", 
  activeNavBorder: "border-[#F59E0B]",      
  activeNavText: "text-[#F59E0B]",          
  primary: "bg-[#F59E0B] hover:bg-[#d97706] text-white",
  outlineBtn: "border border-[#F59E0B] text-[#F59E0B] bg-white hover:bg-[#fffbeb]",
  tableHeaderBg: "bg-[#f8fafc]",
  danger: "bg-red-500 hover:bg-red-600 text-white",
};

const CRITERIA_STYLES = {
  1: { bg: "bg-[#0e6027]", text: "text-[#0e6027]", label: "Sibling" },
  2: { bg: "bg-[#1565C0]", text: "text-[#1565C0]", label: "Staff" },
  3: { bg: "bg-[#6A1B9A]", text: "text-[#6A1B9A]", label: "Past Family" },
  4: { bg: "bg-[#C62828]", text: "text-[#C62828]", label: "Past Sibling" },
  5: { bg: "bg-[#F59E0B]", text: "text-[#F59E0B]", label: "Random" },
  none: { bg: "bg-[#64748b]", text: "text-[#64748b]", label: "None" },
};

const STATUS_STYLES = {
  Applied: "bg-[#fffbeb] text-[#b45309]",
  Selected: "bg-[#d1fae5] text-[#065f46]",
  Offered: "bg-[#dbeafe] text-[#1e40af]",
  Accepted: "bg-[#d1fae5] text-[#065f46] border border-[#10b981]",
  Declined: "bg-[#fef2f2] text-[#991b1b] border border-[#f87171]",
  Waitlisted: "bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]",
};

// ============================================================================
// DATA GENERATION
// ============================================================================

const generateMockData = () => {
  const schools = ["St. Mary's NS", "Gaelscoil Castletroy", "Holy Cross NS", "Our Lady's NS", "Ballyclough NS", "Corpus Christi NS", "Roxboro NS"];
  const data = [];
  // Ensure we have enough data for pagination
  for (let i = 1; i <= 156; i++) {
    const id = `LCG-2026-${String(i).padStart(4, '0')}`;
    let criteria = null;
    const r = Math.random();
    if (r < 0.15) criteria = 1;
    else if (r < 0.20) criteria = 2;
    else if (r < 0.40) criteria = 3;
    else if (r < 0.55) criteria = 4;
    else if (r < 0.95) criteria = null; // Most will be null -> Criteria 5 potential
    
    // Simulate birth dates in 2012
    const month = Math.floor(Math.random() * 12);
    const day = Math.floor(Math.random() * 28) + 1;
    const dob = new Date(2012, month, day).toLocaleDateString('en-GB');

    data.push({
      id,
      name: `Student ${i}`, // Simplified names for bulk
      dob,
      school: schools[Math.floor(Math.random() * schools.length)],
      criteria: criteria,
      submitted: "Jan 5, 2026",
      status: "Applied", // Initial status
      waitlistPosition: null
    });
  }
  return data;
};

// ============================================================================
// COMPONENTS
// ============================================================================

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`
      flex items-center gap-3 px-5 py-3 cursor-pointer transition-all duration-200 border-l-[3px]
      ${active 
        ? `${THEME.activeNavBg} ${THEME.activeNavBorder} ${THEME.activeNavText}` 
        : `border-transparent ${THEME.sidebarText} ${THEME.sidebarHover} hover:text-white`
      }
    `}
  >
    <Icon size={20} />
    <span className="text-sm font-medium">{label}</span>
  </div>
);

const CriteriaBadge = ({ criteria }) => {
  const style = CRITERIA_STYLES[criteria || 'none'];
  return (
    <div className={`w-8 h-8 rounded-md flex items-center justify-center font-bold text-sm text-white ${style.bg}`}>
      {criteria || '—'}
    </div>
  );
};

const StatusBadge = ({ status }) => (
  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[status] || STATUS_STYLES.Waiting}`}>
    {status}
  </span>
);

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg border ${THEME.border} shadow-sm ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ title, children }) => (
  <div className={`px-6 py-5 border-b ${THEME.border} flex justify-between items-center`}>
    <h3 className={`text-base font-semibold ${THEME.text}`}>{title}</h3>
    {children}
  </div>
);

const StatBox = ({ value, label, colorClass }) => (
  <div className="text-center">
    <div className={`text-2xl font-bold ${colorClass || "text-[#F59E0B]"}`}>{value}</div>
    <div className={`text-[11px] ${THEME.textMuted} uppercase tracking-wide mt-1`}>{label}</div>
  </div>
);

const Logo = () => (
  <div className="flex items-center gap-2.5 px-2">
    <div className="w-10 h-10 bg-[#F59E0B] rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/10 shrink-0">
      <GraduationCap className="text-white" size={24} strokeWidth={2.5} />
    </div>
    <div className="flex flex-col justify-center">
      <h1 className="text-[19px] font-bold tracking-tight text-white leading-none font-sans">UniqueSchools</h1>
    </div>
  </div>
);

const Toast = ({ message, type = 'success', onClose }) => (
  <div className={`fixed bottom-4 right-4 z-50 px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 animate-slide-up border-l-4 ${type === 'success' ? 'bg-white border-[#10b981] text-slate-800' : 'bg-white border-[#F59E0B] text-slate-800'}`}>
    {type === 'success' ? <CheckCircle size={20} className="text-[#10b981]"/> : <AlertCircle size={20} className="text-[#F59E0B]"/>}
    <div>
      <h4 className="font-bold text-sm">{type === 'success' ? 'Success' : 'Notification'}</h4>
      <p className="text-sm text-slate-600">{message}</p>
    </div>
    <button onClick={onClose} className="ml-4 text-slate-400 hover:text-slate-600"><X size={16}/></button>
  </div>
);

const Modal = ({ isOpen, title, children, onClose, footer }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 overflow-hidden animate-scale-in">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-lg text-slate-800">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200 transition-colors" aria-label="Close modal">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {children}
        </div>
        {footer && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APPLICATION
// ============================================================================

export default function AdminDashboard() {
  const [activeScreen, setActiveScreen] = useState('applications');
  const [applicants, setApplicants] = useState([]);
  
  // Feature Flags / State
  const [lotteryRun, setLotteryRun] = useState(false);
  const [selectionConfirmed, setSelectionConfirmed] = useState(false);
  
  // Table State
  const [filters, setFilters] = useState({ status: 'All', criteria: 'All', search: '' });
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'asc' });
  const [pagination, setPagination] = useState({ currentPage: 1, itemsPerPage: 10 });
  
  // UI State
  const [toasts, setToasts] = useState([]);
  const [activeModal, setActiveModal] = useState(null); // { type: 'offer'|'preview', data: any }

  // Init Data
  useEffect(() => {
    setApplicants(generateMockData());
  }, []);

  // --------------------------------------------------------------------------
  // LOGIC: Filter, Sort, Pagination
  // --------------------------------------------------------------------------
  
  const filteredApplicants = useMemo(() => {
    return applicants.filter(app => {
      const matchStatus = filters.status === 'All' || app.status === filters.status;
      const matchCriteria = filters.criteria === 'All' || String(app.criteria || 'none') === filters.criteria;
      const matchSearch = app.name.toLowerCase().includes(filters.search.toLowerCase()) || app.id.toLowerCase().includes(filters.search.toLowerCase());
      return matchStatus && matchCriteria && matchSearch;
    });
  }, [applicants, filters]);

  const sortedApplicants = useMemo(() => {
    let sortableItems = [...filteredApplicants];
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [filteredApplicants, sortConfig]);

  const paginatedApplicants = useMemo(() => {
    const startIndex = (pagination.currentPage - 1) * pagination.itemsPerPage;
    return sortedApplicants.slice(startIndex, startIndex + pagination.itemsPerPage);
  }, [sortedApplicants, pagination]);

  const totalPages = Math.ceil(sortedApplicants.length / pagination.itemsPerPage);

  // --------------------------------------------------------------------------
  // ACTIONS
  // --------------------------------------------------------------------------

  const addToast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const runSelectionAlgorithm = () => {
    // Logic: 
    // 1. Select everyone with Criteria 1-4 automatically.
    // 2. Select randomly from remaining (Criteria null -> becomes 5) to fill 120 spots.
    // 3. Put rest on Waitlist.
    
    const maxPlaces = 120;
    let selectedCount = 0;
    
    const updated = applicants.map(app => {
      // Auto select 1-4
      if (app.criteria && app.criteria <= 4) {
        selectedCount++;
        return { ...app, status: 'Selected' };
      }
      // Assign Criteria 5 to nulls
      if (app.criteria === null) {
        return { ...app, criteria: 5 };
      }
      return app;
    });

    const remainingSpots = maxPlaces - selectedCount;
    const poolForLottery = updated.filter(a => a.criteria === 5 && a.status === 'Applied');
    
    // Shuffle pool
    const shuffled = [...poolForLottery].sort(() => 0.5 - Math.random());
    
    const selectedFromLottery = shuffled.slice(0, remainingSpots);
    const waitlistedFromLottery = shuffled.slice(remainingSpots);

    // Apply statuses
    const finalData = updated.map(app => {
      if (selectedFromLottery.find(s => s.id === app.id)) return { ...app, status: 'Selected' };
      const wlIndex = waitlistedFromLottery.findIndex(w => w.id === app.id);
      if (wlIndex >= 0) return { ...app, status: 'Waitlisted', waitlistPosition: wlIndex + 1 };
      return app;
    });

    setApplicants(finalData);
    setLotteryRun(true);
    addToast(`Lottery complete. ${selectedFromLottery.length} selected randomly. ${waitlistedFromLottery.length} waitlisted.`);
  };

  const confirmSelectionAction = () => {
    setSelectionConfirmed(true);
    setActiveScreen('selected');
    setFilters({ ...filters, status: 'Selected' }); // Auto filter to show results
    addToast("Selection confirmed. You can now send offers.", "success");
  };

  const sendOffersAction = () => {
    const updated = applicants.map(app => 
      app.status === 'Selected' ? { ...app, status: 'Offered' } : app
    );
    setApplicants(updated);
    setActiveScreen('offers');
    setFilters({ ...filters, status: 'Offered' });
    addToast("120 Offers have been emailed successfully.", "success");
  };

  const updateStudentStatus = (id, newStatus) => {
    setApplicants(prev => prev.map(app => {
      if (app.id === id) {
        // Logic for waitlist progression if declined
        if (newStatus === 'Declined' && app.status === 'Offered') {
           // Find top waitlist
           // This requires global state update in real app, simulating here
           setTimeout(() => promoteWaitlistStudent(), 1000); 
        }
        return { ...app, status: newStatus };
      }
      return app;
    }));
    setActiveModal(null);
    addToast(`Status updated to ${newStatus}`);
  };

  const promoteWaitlistStudent = () => {
    // Find top waitlist student
    const topWaitlist = applicants.filter(a => a.status === 'Waitlisted').sort((a,b) => a.waitlistPosition - b.waitlistPosition)[0];
    if (topWaitlist) {
      setApplicants(prev => prev.map(a => {
        if (a.id === topWaitlist.id) return { ...a, status: 'Offered', waitlistPosition: null };
        if (a.status === 'Waitlisted') return { ...a, waitlistPosition: a.waitlistPosition - 1 };
        return a;
      }));
      addToast(`Waitlist updated. ${topWaitlist.name} promoted to Offered.`, "warning");
    }
  };

  // --------------------------------------------------------------------------
  // SUB-COMPONENTS (Internal)
  // --------------------------------------------------------------------------

  const PaginationControls = () => (
    <div className="flex items-center justify-between border-t border-slate-200 pt-4 mt-4">
      <div className="text-sm text-slate-500">
        Showing {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1} to {Math.min(pagination.currentPage * pagination.itemsPerPage, filteredApplicants.length)} of {filteredApplicants.length}
      </div>
      <div className="flex gap-2">
        <button 
          onClick={() => setPagination(p => ({...p, currentPage: Math.max(1, p.currentPage - 1)}))}
          disabled={pagination.currentPage === 1}
          className={`px-3 py-1 rounded text-sm ${THEME.outlineBtn} disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          Previous
        </button>
        <span className="px-3 py-1 bg-slate-100 rounded text-sm font-medium text-slate-600">
          Page {pagination.currentPage} of {totalPages || 1}
        </span>
        <button 
          onClick={() => setPagination(p => ({...p, currentPage: Math.min(totalPages, p.currentPage + 1)}))}
          disabled={pagination.currentPage === totalPages}
          className={`px-3 py-1 rounded text-sm ${THEME.outlineBtn} disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          Next
        </button>
      </div>
    </div>
  );

  return (
    <div className={`flex min-h-screen ${THEME.bg} font-sans ${THEME.text}`}>
      
      {/* TOAST CONTAINER */}
      <div className="fixed z-50">
        {toasts.map(t => <Toast key={t.id} message={t.msg} type={t.type} onClose={() => setToasts(prev => prev.filter(x => x.id !== t.id))} />)}
      </div>

      {/* MODALS */}
      <Modal 
        isOpen={!!activeModal} 
        title={activeModal?.title || 'Action'} 
        onClose={() => setActiveModal(null)}
        footer={activeModal?.footer}
      >
        {activeModal?.content}
      </Modal>

      {/* SIDEBAR */}
      <div className={`w-[260px] ${THEME.sidebarBg} text-white fixed h-full flex flex-col z-20`}>
        <div className="px-4 py-6 border-b border-white/10">
            <Logo />
        </div>

        <nav className="flex-1 py-5">
          {[
            { id: 'applications', icon: ClipboardList, label: 'Applications' },
            { id: 'selection', icon: CheckSquare, label: 'Selection Process' },
            { id: 'selected', icon: Users, label: 'Selected' },
            { id: 'offers', icon: Send, label: 'Offers' },
            { id: 'waitlist', icon: Clock, label: 'Waitlist' }, // New Waitlist Tab
            { id: 'reports', icon: BarChart3, label: 'Reports' },
          ].map(item => (
            <SidebarItem 
              key={item.id}
              icon={item.icon} 
              label={item.label} 
              active={activeScreen === item.id} 
              onClick={() => { setActiveScreen(item.id); setPagination({...pagination, currentPage: 1}); }} 
            />
          ))}
        </nav>

        <div className="p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[#F59E0B] flex items-center justify-center font-bold text-sm text-white">MC</div>
            <div>
              <div className="text-sm font-semibold">Michelle Collins</div>
              <div className={`text-xs ${THEME.sidebarTextMuted}`}>School Admin</div>
            </div>
          </div>
          <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-md border border-[#F59E0B]/50 text-[#F59E0B] hover:bg-[#F59E0B] hover:text-white transition-colors text-sm font-medium">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="ml-[260px] flex-1 flex flex-col min-h-screen">
        
        {/* TOP BAR */}
        <div className={`h-20 bg-white border-b ${THEME.border} px-8 flex justify-between items-center sticky top-0 z-10`}>
          <h1 className="text-2xl font-bold">
            {activeScreen === 'waitlist' ? 'Waitlist Management' : activeScreen.charAt(0).toUpperCase() + activeScreen.slice(1)}
          </h1>
          <div className="flex gap-8">
            <StatBox value={applicants.length} label="Total Apps" colorClass="text-[#1a202c]" />
            <StatBox value="120" label="Places" colorClass="text-[#F59E0B]" />
            <StatBox value={applicants.filter(a => a.status === 'Offered').length} label="Offers Pending" colorClass="text-[#10b981]" />
          </div>
        </div>

        {/* CONTENT AREA */}
        <div className="p-8 flex-1 overflow-y-auto">
          
          {/* COMMON FILTER BAR (Reusable) */}
          {activeScreen !== 'selection' && activeScreen !== 'reports' && (
            <div className="mb-6 flex flex-wrap gap-3 items-center bg-white p-4 rounded-lg border border-[#e2e8f0] shadow-sm">
              <div className="flex items-center gap-2 text-slate-500 mr-2"><Filter size={16}/> Filters:</div>
              
              <select 
                value={filters.criteria}
                onChange={(e) => setFilters({...filters, criteria: e.target.value})}
                className="px-3 py-2 border border-[#e2e8f0] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                aria-label="Filter by criteria"
              >
                <option value="All">All Criteria</option>
                {[1,2,3,4,5].map(c => <option key={c} value={String(c)}>Criteria {c}</option>)}
              </select>

              <select 
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
                className="px-3 py-2 border border-[#e2e8f0] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                aria-label="Filter by status"
              >
                <option value="All">All Statuses</option>
                {Object.keys(STATUS_STYLES).map(s => <option key={s} value={s}>{s}</option>)}
              </select>

              <div className="relative ml-auto">
                <input 
                  type="text" 
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value})}
                  placeholder="Search students..." 
                  className="pl-9 pr-4 py-2 border border-[#e2e8f0] rounded-md text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                  aria-label="Search students"
                />
                <Search className="absolute left-3 top-2.5 text-[#94a3b8]" size={16} />
              </div>
            </div>
          )}

          {/* DYNAMIC TABLE COMPONENT (Used across screens) */}
          {activeScreen !== 'selection' && activeScreen !== 'reports' && (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead className={`${THEME.tableHeaderBg} border-b ${THEME.border}`}>
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase cursor-pointer hover:bg-slate-100" onClick={() => handleSort('id')}>
                        <div className="flex items-center gap-1">App ID <ArrowUpDown size={12}/></div>
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase cursor-pointer hover:bg-slate-100" onClick={() => handleSort('name')}>
                        <div className="flex items-center gap-1">Name <ArrowUpDown size={12}/></div>
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Criteria</th>
                      {activeScreen === 'waitlist' && <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Position</th>}
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedApplicants.length > 0 ? paginatedApplicants.map(app => (
                      <tr key={app.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{app.id}</td>
                        <td className="px-6 py-4 text-sm text-slate-700">{app.name} <div className="text-[10px] text-slate-400">{app.school}</div></td>
                        <td className="px-6 py-4">
                          <div className={`w-8 h-8 rounded-md flex items-center justify-center font-bold text-sm text-white ${CRITERIA_STYLES[app.criteria || 'none'].bg}`}>
                            {app.criteria || '-'}
                          </div>
                        </td>
                        {activeScreen === 'waitlist' && (
                          <td className="px-6 py-4 font-mono font-bold text-slate-600">#{app.waitlistPosition}</td>
                        )}
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[app.status] || STATUS_STYLES.Waiting}`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            {/* Action Buttons based on status */}
                            {app.status === 'Offered' && (
                              <button 
                                onClick={() => setActiveModal({
                                  title: `Manage Offer: ${app.name}`,
                                  content: (
                                    <div>
                                      <p className="mb-4 text-slate-600">Has the parent accepted or declined the offer?</p>
                                      <div className="flex gap-3">
                                        <button onClick={() => updateStudentStatus(app.id, 'Accepted')} className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700">Mark Accepted</button>
                                        <button onClick={() => updateStudentStatus(app.id, 'Declined')} className="flex-1 bg-red-500 text-white py-2 rounded hover:bg-red-600">Mark Declined</button>
                                      </div>
                                    </div>
                                  )
                                })}
                                className={`px-3 py-1 text-xs rounded font-medium ${THEME.outlineBtn}`}
                              >
                                Manage
                              </button>
                            )}
                            
                            {/* Generic View for all */}
                            <button className="text-slate-400 hover:text-[#F59E0B] p-1"><MoreHorizontal size={18}/></button>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center text-slate-400">
                          No applicants found matching filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {filteredApplicants.length > 0 && <div className="px-6 pb-6"><PaginationControls /></div>}
            </Card>
          )}

          {/* SCREEN: SELECTION PROCESS (Specific Logic) */}
          {activeScreen === 'selection' && (
            <div className="space-y-6">
               <div className="bg-[#dbeafe] border border-[#93c5fd] rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="text-[#1e3a8a] shrink-0 mt-0.5" size={20} />
                <div className="text-[#1e3a8a] text-sm">
                  <strong>Processing Status:</strong> Applications will be processed sequentially by criteria.
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-lg border border-slate-200 text-center">
                  <div className="text-3xl font-bold text-[#F59E0B]">120</div>
                  <div className="text-xs text-slate-500 uppercase mt-1">Total Places</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-slate-200 text-center">
                  <div className="text-3xl font-bold text-slate-900">{applicants.length}</div>
                  <div className="text-xs text-slate-500 uppercase mt-1">Total Apps</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-slate-200 text-center">
                  <div className="text-3xl font-bold text-[#10b981]">{applicants.filter(a => a.status === 'Selected' || a.status === 'Offered').length}</div>
                  <div className="text-xs text-slate-500 uppercase mt-1">Filled</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-slate-200 text-center">
                  <div className="text-3xl font-bold text-[#64748b]">
                    {120 - applicants.filter(a => a.status === 'Selected' || a.status === 'Offered').length}
                  </div>
                  <div className="text-xs text-slate-500 uppercase mt-1">Remaining</div>
                </div>
              </div>

              {/* Action Cards */}
              <div className="grid grid-cols-1 gap-6">
                {/* 1. Lottery Card */}
                <Card>
                  <div className="p-6">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                          <Dice5 className="text-[#F59E0B]"/> Run Random Selection
                        </h3>
                        <p className="text-sm text-slate-500 mt-1">Required for Criteria 5 applicants due to oversubscription.</p>
                      </div>
                      {lotteryRun ? (
                        <span className="flex items-center gap-1 text-green-600 font-bold bg-green-50 px-3 py-1 rounded-full text-sm"><CheckCircle size={14}/> Complete</span>
                      ) : (
                        <button 
                          onClick={runSelectionAlgorithm}
                          className={`px-4 py-2 ${THEME.primary} font-medium rounded-lg shadow-sm flex items-center gap-2`}
                        >
                          Run Selection Algorithm
                        </button>
                      )}
                    </div>
                  </div>
                </Card>

                {/* 2. Confirm Selection */}
                {lotteryRun && !selectionConfirmed && (
                  <Card className="border-[#10b981] border-l-4">
                    <div className="p-6 flex justify-between items-center">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Confirm Selection List</h3>
                        <p className="text-sm text-slate-500">Review the 120 selected students before proceeding to offers.</p>
                      </div>
                      <button 
                        onClick={confirmSelectionAction}
                        className={`px-6 py-3 bg-[#10b981] hover:bg-[#059669] text-white font-medium rounded-lg shadow-sm flex items-center gap-2`}
                      >
                        <CheckCircle size={18}/> Confirm List
                      </button>
                    </div>
                  </Card>
                )}

                {/* 3. Send Offers */}
                {selectionConfirmed && (
                  <Card className="bg-[#fffbeb] border-[#F59E0B]">
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-[#92400e] mb-2">Ready to Send Offers</h3>
                      <p className="text-sm text-[#b45309] mb-4">This will email offer letters to all 120 selected students instantly.</p>
                      <button 
                        onClick={sendOffersAction}
                        className={`w-full py-4 ${THEME.primary} font-bold text-lg rounded-lg shadow-sm flex items-center justify-center gap-3`}
                      >
                        <Send size={24} /> Send 120 Offers Now
                      </button>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          )}

          {/* SCREEN: REPORTS (Placeholder) */}
          {activeScreen === 'reports' && (
             <Card className="h-96 flex items-center justify-center">
                <div className={`text-center ${THEME.textMuted}`}>
                  <BarChart3 size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Reports & Analytics module coming soon...</p>
                </div>
             </Card>
          )}

        </div>
      </div>
    </div>
  );
}
