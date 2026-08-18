import React, { useState } from 'react';
import { 
  Package, 
  Shirt, 
  BookOpen, 
  Check, 
  AlertCircle, 
  Clock, 
  Trash2, 
  Edit, 
  Plus, 
  Search, 
  Sparkles, 
  X, 
  ShoppingBag,
  Info
} from 'lucide-react';
import { Cadet, MaterialDistribution, MaterialDistributionStatus } from '../types';

interface MaterialDistributionModuleProps {
  distributionRecords: MaterialDistribution[];
  setDistributionRecords: React.Dispatch<React.SetStateAction<MaterialDistribution[]>>;
  cadets: Cadet[];
}

export default function MaterialDistributionModule({
  distributionRecords,
  setDistributionRecords,
  cadets
}: MaterialDistributionModuleProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'kit' | 'stationary'>('kit');
  
  // Filters and searches
  const [selectedKitNumber, setSelectedKitNumber] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);

  // Form inputs
  const [formKitNumber, setFormKitNumber] = useState(cadets[0]?.kitNumber || '');
  const [formCategory, setFormCategory] = useState<'Kit' | 'Stationary'>('Kit');
  const [formItemName, setFormItemName] = useState('Jogging Shoes');
  const [formQuantity, setFormQuantity] = useState(1);
  const [formSize, setFormSize] = useState('');
  const [formDistributedDate, setFormDistributedDate] = useState(new Date().toISOString().split('T')[0]);
  const [formStatus, setFormStatus] = useState<MaterialDistributionStatus>('Distributed');
  const [formRemarks, setFormRemarks] = useState('');

  // Pre-defined items list requested in prompt
  const kitItems = [
    'Jogging Shoes',
    'Uniform Shoes',
    'Slippers',
    'Bag',
    'Khaki Uniform',
    'Mufti Uniform',
    'Badges',
    'House Sashes',
    'Tracksuits',
    'Socks',
    'Khaki Belt',
    'Mufti Beret',
    'Tracksuit Cap',
    'Khaki Uniform Scarf',
    'Mufti Uniform Scarf',
    'Half-Sleeve T-Shirt',
    'Full-Sleeve T-Shirt',
    'Sleeping Uniform'
  ];

  const stationaryItems = [
    'Books',
    'Note book'
  ];

  // Batch selections for bulk issuance of items with separate issue quantities
  const [batchSelections, setBatchSelections] = useState<Record<string, { checked: boolean; quantity: number; size: string }>>(
    () => {
      const initial: Record<string, { checked: boolean; quantity: number; size: string }> = {};
      [
        'Jogging Shoes',
        'Uniform Shoes',
        'Slippers',
        'Bag',
        'Khaki Uniform',
        'Mufti Uniform',
        'Badges',
        'House Sashes',
        'Tracksuits',
        'Socks',
        'Khaki Belt',
        'Mufti Beret',
        'Tracksuit Cap',
        'Khaki Uniform Scarf',
        'Mufti Uniform Scarf',
        'Half-Sleeve T-Shirt',
        'Full-Sleeve T-Shirt',
        'Sleeping Uniform',
        'Books',
        'Note book'
      ].forEach(item => {
        initial[item] = { checked: false, quantity: 1, size: 'M' };
      });
      return initial;
    }
  );

  // Helper info: items available based on category
  const getItemsForCategory = (cat: 'Kit' | 'Stationary') => {
    return cat === 'Kit' ? kitItems : stationaryItems;
  };

  const handleCategoryChangeForForm = (cat: 'Kit' | 'Stationary') => {
    setFormCategory(cat);
    const available = getItemsForCategory(cat);
    setFormItemName(available[0] || '');
  };

  // Create or Update
  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formKitNumber) {
      alert("Please select or enter a Cadet Kit Number");
      return;
    }

    if (editingRecordId) {
      setDistributionRecords(prev => prev.map(rec => rec.id === editingRecordId ? {
        ...rec,
        kitNumber: formKitNumber,
        category: formCategory,
        itemName: formItemName,
        quantity: Number(formQuantity),
        size: formCategory === 'Kit' ? formSize : undefined,
        distributedDate: formDistributedDate,
        status: formStatus,
        remarks: formRemarks
      } : rec));
      setEditingRecordId(null);
      alert("Distribution item modified successfully.");
    } else {
      // Batch mode: add each checked item separately with its specified issue quantity
      const activeItems = getItemsForCategory(formCategory);
      const checkedEntries = activeItems.filter(item => batchSelections[item]?.checked);

      if (checkedEntries.length === 0) {
        alert("Please select/check at least one item from the checklist to issue!");
        return;
      }

      const newRecordsToAdd: MaterialDistribution[] = checkedEntries.map((itemName, index) => ({
        id: `DIST-${Date.now().toString().slice(-4)}-B${index}`,
        kitNumber: formKitNumber,
        category: formCategory,
        itemName,
        quantity: Number(batchSelections[itemName].quantity || 1),
        size: formCategory === 'Kit' ? (batchSelections[itemName].size || 'M') : undefined,
        distributedDate: formDistributedDate,
        status: formStatus,
        remarks: formRemarks || 'Separate checklist issue'
      }));

      setDistributionRecords(prev => [...prev, ...newRecordsToAdd]);
      alert(`Issued and registered ${newRecordsToAdd.length} separate supply items for Cadet Kit #${formKitNumber} successfully!`);
    }
    setShowAddForm(false);
    resetForm();
  };

  const resetForm = () => {
    setFormKitNumber(cadets[0]?.kitNumber || '');
    setFormCategory(activeTab === 'kit' ? 'Kit' : 'Stationary');
    setFormItemName(activeTab === 'kit' ? kitItems[0] : stationaryItems[0]);
    setFormQuantity(1);
    setFormSize('');
    setFormDistributedDate(new Date().toISOString().split('T')[0]);
    setFormStatus('Distributed');
    setFormRemarks('');
    setEditingRecordId(null);

    // Reset batch selections
    const cleanSelections: Record<string, { checked: boolean; quantity: number; size: string }> = {};
    [...kitItems, ...stationaryItems].forEach(item => {
      cleanSelections[item] = { checked: false, quantity: 1, size: 'M' };
    });
    setBatchSelections(cleanSelections);
  };

  const startEdit = (rec: MaterialDistribution) => {
    setEditingRecordId(rec.id);
    setFormKitNumber(rec.kitNumber);
    setFormCategory(rec.category);
    setFormItemName(rec.itemName);
    setFormQuantity(rec.quantity);
    setFormSize(rec.size || '');
    setFormDistributedDate(rec.distributedDate);
    setFormStatus(rec.status);
    setFormRemarks(rec.remarks || '');
    setShowAddForm(true);
  };

  const handleDelete = (id: string, itemName: string) => {
    if (window.confirm(`Are you sure you want to delete distribution record for ${itemName}?`)) {
      setDistributionRecords(prev => prev.filter(r => r.id !== id));
      alert("Record removed from directory.");
    }
  };

  // Auto-allocate full items set to cadet (Quick batch allocation setup)
  const handleAutoAllotKit = (kitNo: string) => {
    const cadet = cadets.find(c => c.kitNumber === kitNo);
    if (!cadet) {
      alert("Active cadet not found.");
      return;
    }

    if (window.confirm(`Would you like to auto-initialise complete pending/assigned checklist of 18 Kit Items and 2 Stationery Items for Cadet ${cadet.fullName} (${kitNo})?`)) {
      // Find existing items so we don't duplicate
      const existing = distributionRecords.filter(r => r.kitNumber === kitNo);
      const newRecordsToAdd: MaterialDistribution[] = [];

      // Add kits
      kitItems.forEach((kitName, index) => {
        const itemExists = existing.some(e => e.itemName === kitName && e.category === 'Kit');
        if (!itemExists) {
          newRecordsToAdd.push({
            id: `DIST-AUTO-K${index + 1}-${Date.now().toString().slice(-3)}`,
            kitNumber: kitNo,
            category: 'Kit',
            itemName: kitName,
            quantity: 1,
            size: 'M / 9',
            distributedDate: new Date().toISOString().split('T')[0],
            status: 'Pending',
            remarks: 'Auto-initialised cohort load'
          });
        }
      });

      // Add stationary
      stationaryItems.forEach((statName, index) => {
        const itemExists = existing.some(e => e.itemName === statName && e.category === 'Stationary');
        if (!itemExists) {
          newRecordsToAdd.push({
            id: `DIST-AUTO-S${index + 1}-${Date.now().toString().slice(-3)}`,
            kitNumber: kitNo,
            category: 'Stationary',
            itemName: statName,
            quantity: 1,
            distributedDate: new Date().toISOString().split('T')[0],
            status: 'Pending',
            remarks: 'Auto-initialised cohort load'
          });
        }
      });

      if (newRecordsToAdd.length === 0) {
        alert("This Cadet already possesses allocated logs for all materials in the grid.");
        return;
      }

      setDistributionRecords(prev => [...prev, ...newRecordsToAdd]);
      alert(`Initialised ${newRecordsToAdd.length} missing distribution entries for Cadet ${cadet.fullName} with 'Pending' status.`);
    }
  };

  // Instant status toggler for rapid physical checks
  const toggleRecordStatus = (id: string, current: MaterialDistributionStatus) => {
    let next: MaterialDistributionStatus = 'Distributed';
    if (current === 'Distributed') next = 'Pending';
    else if (current === 'Pending') next = 'Not Issued';
    else if (current === 'Not Issued') next = 'Returned';
    else next = 'Distributed';

    setDistributionRecords(prev => prev.map(r => r.id === id ? { ...r, status: next } : r));
  };

  // Filtered lists
  const filteredRecords = distributionRecords.filter(rec => {
    // Tab filtering
    const expectedCat = activeTab === 'kit' ? 'Kit' : 'Stationary';
    if (rec.category !== expectedCat) return false;

    // Cadet filter
    if (selectedKitNumber !== 'all' && rec.kitNumber !== selectedKitNumber) return false;

    // Status filter
    if (statusFilter !== 'all' && rec.status !== statusFilter) return false;

    // Search query
    const cadetObj = cadets.find(c => c.kitNumber === rec.kitNumber);
    const cadetName = cadetObj ? cadetObj.fullName.toLowerCase() : '';
    const query = searchQuery.toLowerCase();

    return (
      rec.itemName.toLowerCase().includes(query) ||
      rec.kitNumber.toLowerCase().includes(query) ||
      cadetName.includes(query) ||
      (rec.remarks && rec.remarks.toLowerCase().includes(query))
    );
  });

  // Calculate statistics
  const currentCategoryLabel = activeTab === 'kit' ? 'Kit' : 'Stationary';
  const totalInCat = distributionRecords.filter(r => r.category === currentCategoryLabel).length;
  const distributedInCat = distributionRecords.filter(r => r.category === currentCategoryLabel && r.status === 'Distributed').length;
  const pendingInCat = distributionRecords.filter(r => r.category === currentCategoryLabel && r.status === 'Pending').length;
  const returnedInCat = distributionRecords.filter(r => r.category === currentCategoryLabel && r.status === 'Returned').length;

  const progressPercent = totalInCat > 0 ? Math.round((distributedInCat / totalInCat) * 100) : 0;

  return (
    <div id="material-distribution-container" className="space-y-6">
      
      {/* Module Title card header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-neutral-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-50 text-cyan-800 rounded-xl shrink-0">
            <Package size={22} className="text-cyan-800" />
          </div>
          <div>
            <h2 className="text-base font-sans font-bold text-neutral-850">Cadet Material & Supply Distribution</h2>
            <p className="text-xs text-neutral-500 font-medium font-sans">Monitor item distribution checklists, kit fits, clothing sizing, and stationery issued for academic cohorts</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {!showAddForm && (
            <>
              <button 
                id="btn-auto-allot-supply"
                onClick={() => {
                  if (selectedKitNumber !== 'all') {
                    handleAutoAllotKit(selectedKitNumber);
                  } else {
                    alert("Please choose a specific cadet from the dropdown to initiate their bulk supplies checklist.");
                  }
                }}
                className="flex-1 sm:flex-initial border border-cyan-200 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5"
              >
                <Sparkles size={14} /> Cohort Auto-Checklist
              </button>

              <button 
                id="btn-show-add-material"
                onClick={() => {
                  resetForm();
                  setShowAddForm(true);
                }}
                className="flex-1 sm:flex-initial bg-cyan-850 hover:bg-cyan-900 bg-cyan-950 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Plus size={16} /> New Supply Issue
              </button>
            </>
          )}
        </div>
      </div>

      {/* Statistics Cards and Cadet Quick Selection Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Quick select cadet */}
        <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-3xs flex flex-col justify-between">
          <div>
            <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">View Cadet Directory</span>
            <select
              id="select-cadet-filter"
              value={selectedKitNumber}
              onChange={(e) => setSelectedKitNumber(e.target.value)}
              className="w-full bg-slate-50 border rounded-lg text-xs p-2 focus:outline-hidden font-bold text-neutral-800"
            >
              <option value="all">All Cadets Allocation</option>
              {cadets.map(c => (
                <option key={c.kitNumber} value={c.kitNumber}>
                  {c.kitNumber} - {c.fullName} ({c.batch})
                </option>
              ))}
            </select>
          </div>
          <p className="text-[10px] text-neutral-450 mt-2 font-medium">
            {selectedKitNumber === 'all' 
              ? "Displaying combined institutional logistic dashboard" 
              : `Tracking distribution for Cadet Kit #${selectedKitNumber}`
            }
          </p>
        </div>

        {/* Distributed supplies */}
        <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-3xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
            <Check size={20} />
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-none">Issued & Checked</span>
            <span className="text-xl font-bold text-neutral-800 mt-1 block font-mono">{distributedInCat} items</span>
            <span className="text-[10px] text-emerald-600 font-semibold">{progressPercent}% rate for {currentCategoryLabel}s</span>
          </div>
        </div>

        {/* Pending distribution */}
        <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-3xs flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg shrink-0">
            <Clock size={20} />
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-none">Awaiting Release</span>
            <span className="text-xl font-bold text-neutral-800 mt-1 block font-mono">{pendingInCat} items</span>
            <span className="text-[10px] text-amber-600 font-medium">To be collected by cadet</span>
          </div>
        </div>

        {/* Progress gauge */}
        <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-3xs flex flex-col justify-center">
          <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 mb-1">
            <span>DISTRIBUTION PROGRESS</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-cyan-600 h-2 rounded-full transition-all duration-500" 
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[9px] text-slate-400 mt-1.5 text-right font-semibold">Total indexed load: {totalInCat} supplies</span>
        </div>

      </div>

      {/* Primary views selection tabs */}
      <div className="flex rounded-xl bg-neutral-100 p-1 w-full" id="supply-tab-selector">
        <button 
          id="tab-supply-kit"
          onClick={() => {
            setActiveTab('kit');
            setShowAddForm(false);
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeTab === 'kit' ? 'bg-white text-cyan-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
        >
          <Shirt size={15} /> Tab 1: Kit Distribution
        </button>
        <button 
          id="tab-supply-stationary"
          onClick={() => {
            setActiveTab('stationary');
            setShowAddForm(false);
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${activeTab === 'stationary' ? 'bg-white text-cyan-950 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
        >
          <BookOpen size={15} /> Tab 2: Stationary Distribution
        </button>
      </div>

      {/* ADD / EDIT MATERIAL DISTRIBUTION ISSUE FORM */}
      {showAddForm && (
        <div id="add-material-form" className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-md max-w-xl mx-auto space-y-4 text-xs animate-fade-in">
          <div className="flex justify-between items-center border-b pb-2">
            <span className="font-bold text-neutral-800 text-sm flex items-center gap-1">
              <Sparkles size={15} className="text-cyan-800" />
              {editingRecordId ? 'Modify Issued Logistics Record' : 'Record Supply Distribution Item'}
            </span>
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)} 
              className="text-neutral-400 hover:text-neutral-600 font-extrabold text-sm"
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleSaveRecord} className="space-y-4">
            
            {/* Cadet identifier */}
            <div>
              <label className="block text-neutral-700 font-bold mb-1">Target Cadet *</label>
              <select 
                value={formKitNumber} 
                onChange={(e) => setFormKitNumber(e.target.value)} 
                className="w-full bg-neutral-50 border border-neutral-300 p-2.5 rounded text-xs focus:bg-white focus:border-cyan-500 font-medium"
              >
                {cadets.map(c => (
                  <option key={c.kitNumber} value={c.kitNumber}>
                    {c.kitNumber} - {c.fullName} [Class {c.batch}]
                  </option>
                ))}
              </select>
            </div>

            {/* Category selection & Item selection */}
            <div>
              <label className="block text-neutral-700 font-bold mb-1 font-sans">Distribution Type Category *</label>
              <select 
                value={formCategory} 
                onChange={(e) => handleCategoryChangeForForm(e.target.value as 'Kit' | 'Stationary')} 
                className="w-full bg-neutral-50 border border-neutral-300 p-2.5 rounded text-xs focus:bg-white focus:border-cyan-500 font-bold"
              >
                <option value="Kit">Kit Distribution</option>
                <option value="Stationary">Stationary Distribution</option>
              </select>
            </div>

            {/* Separate Itemization with individual Issue Quantities (or Single Item view when editing) */}
            {editingRecordId === null ? (
              <div className="space-y-2.5">
                <label className="block text-neutral-700 font-bold mb-1 font-sans">
                  Select Supplies to Issue Separately (with individual Qty):
                </label>
                
                <div className="space-y-2 max-h-[250px] overflow-y-auto border border-neutral-200 p-3.5 rounded-xl bg-neutral-50 shadow-inner">
                  {getItemsForCategory(formCategory).map(item => {
                    const sel = batchSelections[item] || { checked: false, quantity: 1, size: 'M' };
                    return (
                      <div key={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 border rounded-lg bg-white shadow-3xs hover:border-cyan-300 transition duration-150">
                        {/* Checkbox item */}
                        <label className="flex items-center gap-2 font-bold text-neutral-800 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={sel.checked}
                            onChange={(e) => setBatchSelections(prev => ({
                              ...prev,
                              [item]: { ...prev[item], checked: e.target.checked }
                            }))}
                            className="h-4.5 w-4.5 text-cyan-600 rounded focus:ring-cyan-500 border-neutral-300"
                          />
                          <span>{item}</span>
                        </label>

                        {/* Quantity and size fit */}
                        <div className="flex items-center gap-3 pl-6 sm:pl-0 text-xs">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-neutral-400 font-bold uppercase">Qty:</span>
                            <input
                              type="number"
                              min={1}
                              max={100}
                              disabled={!sel.checked}
                              value={sel.quantity}
                              onChange={(e) => setBatchSelections(prev => ({
                                ...prev,
                                [item]: { ...prev[item], quantity: Math.max(1, Number(e.target.value)) }
                              }))}
                              className="w-12 bg-slate-50 border p-1 rounded font-mono font-bold text-center focus:bg-white text-neutral-800"
                            />
                          </div>

                          {formCategory === 'Kit' && (
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-neutral-400 font-bold uppercase">Size:</span>
                              <input
                                type="text"
                                placeholder="M"
                                disabled={!sel.checked}
                                value={sel.size}
                                onChange={(e) => setBatchSelections(prev => ({
                                  ...prev,
                                  [item]: { ...prev[item], size: e.target.value }
                                }))}
                                className="w-16 bg-slate-50 border p-1 rounded text-center focus:bg-white text-neutral-800"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Single Edit form selectors */
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-neutral-700 font-bold mb-1">Supply Item Name *</label>
                    <select 
                      value={formItemName} 
                      onChange={(e) => setFormItemName(e.target.value)} 
                      className="w-full bg-neutral-50 border border-neutral-300 p-2.5 rounded text-xs focus:bg-white focus:border-cyan-500"
                    >
                      {getItemsForCategory(formCategory).map(item => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Issue Qty *</label>
                    <input 
                      type="number" 
                      min={1} 
                      value={formQuantity} 
                      onChange={(e) => setFormQuantity(Number(e.target.value))} 
                      className="w-full bg-neutral-50 border border-neutral-300 p-2 text-xs rounded font-mono font-bold focus:bg-white" 
                    />
                  </div>
                </div>

                {formCategory === 'Kit' && (
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Size fit</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Medium, Size 9, Large" 
                      value={formSize} 
                      onChange={(e) => setFormSize(e.target.value)} 
                      className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-cyan-500" 
                    />
                  </div>
                )}
              </div>
            )}

            {/* Date and Status Option */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold mb-1">Distribution/Collection Date</label>
                <input 
                  type="date" 
                  value={formDistributedDate} 
                  onChange={(e) => setFormDistributedDate(e.target.value)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-cyan-500 font-mono" 
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-bold mb-1">Logistic Check Status *</label>
                <select 
                  value={formStatus} 
                  onChange={(e) => setFormStatus(e.target.value as MaterialDistributionStatus)} 
                  className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-cyan-500 font-bold"
                >
                  <option value="Distributed">Distributed (Collected)</option>
                  <option value="Pending">Pending Collection</option>
                  <option value="Not Issued">Not Issued</option>
                  <option value="Returned">Returned / Sizing Issue</option>
                </select>
              </div>
            </div>

            {/* Remarks */}
            <div>
              <label className="block text-neutral-700 font-bold mb-1">Warden/Distribution Officer Comments</label>
              <textarea 
                rows={2}
                placeholder="Write specific notes, e.g., 'Issued brand new slippers size 9. Box signed...'"
                value={formRemarks} 
                onChange={(e) => setFormRemarks(e.target.value)} 
                className="w-full bg-neutral-50 border border-neutral-300 p-2 rounded text-xs focus:bg-white focus:border-cyan-500"
              />
            </div>

            {/* Submit */}
            <button 
              id="submit-material-btn"
              type="submit" 
              className="w-full bg-cyan-900 text-white font-bold py-2.5 rounded-xl transition hover:bg-cyan-950 flex items-center justify-center gap-1 shadow-xs"
            >
              <Check size={14} /> Record Distribution Status
            </button>
          </form>
        </div>
      )}

      {/* FILTER CONTROLS BAR (if not form) */}
      {!showAddForm && (
        <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-3xs flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Search items & comments */}
            <div className="relative w-full sm:w-64">
              <input 
                type="text" 
                placeholder="Search supplies by name or kit..." 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                className="w-full pl-8 pr-8 py-1.5 bg-neutral-50 hover:bg-neutral-100/55 border border-neutral-200 focus:bg-white focus:border-cyan-500 rounded-lg text-xs outline-hidden transition"
              />
              <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Search size={14} />
              </div>
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-neutral-400 hover:text-neutral-600 rounded-full"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Status filtering dropdown */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-neutral-50 border rounded-lg text-xs p-1.5 focus:outline-hidden font-bold"
            >
              <option value="all">All Statuses</option>
              <option value="Distributed">Distributed (Done)</option>
              <option value="Pending">Pending Collect</option>
              <option value="Not Issued">Not Issued</option>
              <option value="Returned">Returned</option>
            </select>
          </div>

          <span className="text-[10px] font-mono font-bold text-cyan-850 px-2 py-1 bg-cyan-50 rounded border border-cyan-100">
            Cadets tracked list matching parameters: {filteredRecords.length} items found
          </span>
        </div>
      )}

      {/* RENDERED CARDS OR TABLE BY TAB */}
      {!showAddForm && (
        <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-4 space-y-4">
          
          <div className="border-b pb-2 flex justify-between items-center">
            <h3 className="text-xs font-bold text-neutral-800 flex items-center gap-1.5 select-none">
              <ShoppingBag size={15} className="text-cyan-800" />
              Listing Issued Supplies: Class {activeTab === 'kit' ? 'Kit Uniform Supply Check' : 'Educational Stationery Items'}
            </h3>
            <span className="text-[10px] text-neutral-400 italic">💡 Click on a Status Badge to instantly toggle distribution logs</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b text-neutral-650 font-sans font-bold text-[10px] uppercase tracking-wider">
                  <th className="p-3">Cadet (Kit #)</th>
                  <th className="p-3">Material Target Item</th>
                  <th className="p-3 text-center">Qty / Sizing</th>
                  <th className="p-3">Allocated Date</th>
                  <th className="p-3 text-center">Collection Progress</th>
                  <th className="p-3">Warden Notes</th>
                  <th className="p-3 text-right">Settings</th>
                </tr>
              </thead>
              <tbody className="divide-y text-neutral-700 text-xs">
                {filteredRecords.map(rec => {
                  const cadet = cadets.find(c => c.kitNumber === rec.kitNumber);
                  
                  // Status badge styling
                  let badgeStyle = '';
                  switch (rec.status) {
                    case 'Distributed':
                      badgeStyle = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                      break;
                    case 'Pending':
                      badgeStyle = 'bg-amber-50 text-amber-800 border-amber-200';
                      break;
                    case 'Returned':
                      badgeStyle = 'bg-indigo-50 text-indigo-800 border-indigo-200';
                      break;
                    case 'Not Issued':
                      badgeStyle = 'bg-rose-50 text-rose-800 border-rose-200';
                      break;
                  }

                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/50 transition duration-150">
                      
                      {/* Cadet info */}
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-full bg-cyan-100 text-cyan-900 font-extrabold flex items-center justify-center text-[10px] shrink-0">
                            {rec.kitNumber}
                          </span>
                          <div>
                            <p className="font-bold text-neutral-850 leading-tight">{cadet?.fullName || "Unlinked Cadet"}</p>
                            <p className="text-[9px] text-neutral-450 font-mono tracking-tighter">Cohort: {cadet?.batch || "N/A"}</p>
                          </div>
                        </div>
                      </td>

                      {/* Item details */}
                      <td className="p-3">
                        <span className="font-bold text-neutral-800 flex items-center gap-1">
                          {activeTab === 'kit' ? <Shirt size={12} className="text-cyan-800 shrink-0" /> : <BookOpen size={12} className="text-cyan-800 shrink-0" />}
                          {rec.itemName}
                        </span>
                      </td>

                      {/* Qty & sizing */}
                      <td className="p-3 text-center font-mono font-semibold">
                        <div className="flex flex-col items-center">
                          <span className="font-bold">x{rec.quantity}</span>
                          {rec.size && <span className="text-[10px] text-neutral-400">Size: {rec.size}</span>}
                        </div>
                      </td>

                      {/* Allocated date */}
                      <td className="p-3 font-mono text-neutral-500">
                        {rec.distributedDate ? rec.distributedDate : 'N/A'}
                      </td>

                      {/* Status */}
                      <td className="p-3 text-center">
                        <button
                          onClick={() => toggleRecordStatus(rec.id, rec.status)}
                          className={`font-semibold text-[10px] font-sans border text-center font-mono py-1 px-2.5 rounded-full inline-block cursor-pointer transition select-none hover:brightness-95 active:scale-95 ${badgeStyle}`}
                          title="Instant status change slider"
                        >
                          {rec.status}
                        </button>
                      </td>

                      {/* Comments */}
                      <td className="p-3 text-slate-500 italic max-w-xs truncate">
                        {rec.remarks ? rec.remarks : <span className="text-neutral-305 text-[10px] text-neutral-300">No comments</span>}
                      </td>

                      {/* Action tools */}
                      <td className="p-3 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => startEdit(rec)}
                          className="p-1 px-1.5 text-neutral-600 hover:text-cyan-900 border border-neutral-200 rounded-lg hover:bg-slate-100 inline-block transition"
                          title="Modify details"
                        >
                          <Edit size={11} className="inline mr-0.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(rec.id, rec.itemName)}
                          className="p-1 px-1.5 text-rose-600 border border-neutral-200 rounded-lg hover:bg-rose-50 inline-block transition"
                          title="Delete distribution supply"
                        >
                          <Trash2 size={11} className="inline mr-0.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-neutral-400 italic">
                      No matching logistic supplies found for the chosen filters. Click 'New Supply Issue' or 'Cohort Auto-Checklist' to assign supplies.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Quick Guide card requested implicitly */}
          <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-150 flex gap-2.5 items-start text-xs text-neutral-600">
            <Info size={16} className="text-cyan-800 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-neutral-800 block">Cohort Sizing Checklist Guide</span>
              <p className="text-[11px] leading-relaxed select-none">
                All 18 specified military academy Kit uniform items and 2 educational Stationary items (Books & Note books) are preloaded in the dropdown selections. Ensure cadets are checked off regularly before field exercises and term semester rollouts.
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
