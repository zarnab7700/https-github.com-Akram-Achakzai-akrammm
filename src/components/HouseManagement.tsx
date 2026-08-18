import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Coffee, 
  UserCheck, 
  Plus, 
  Check, 
  X, 
  Clock, 
  CornerDownRight, 
  AlertCircle,
  Calendar,
  Layers,
  Sparkles,
  Activity,
  Moon,
  Shield,
  Edit2
} from 'lucide-react';
import { Cadet, HostelRoom, MessRecord, LeaveRecord, UserRole } from '../types';

interface HouseManagementProps {
  cadets: Cadet[];
  setCadets?: React.Dispatch<React.SetStateAction<Cadet[]>>;
  rooms: HostelRoom[];
  setRooms: React.Dispatch<React.SetStateAction<HostelRoom[]>>;
  leaves: LeaveRecord[];
  setLeaves: React.Dispatch<React.SetStateAction<LeaveRecord[]>>;
  activeRole: UserRole;
}

export default function HouseManagement({
  cadets,
  setCadets,
  rooms,
  setRooms,
  leaves,
  setLeaves,
  activeRole
}: HouseManagementProps) {
  // Navigation: 'rooms' | 'leaves' | 'states'
  const [subSection, setSubSection] = useState<'rooms' | 'leaves' | 'states'>('rooms');

  // Cadet daily states report states
  interface FallInReport {
    total: number;
    present: number;
    sick: number;
    leave: number;
    date: string;
    house: string;
    leaveCadets: string;
    sickCadets: string;
  }

  interface CadetStatesData {
    breakfast: FallInReport;
    sports: FallInReport;
    lightsOff: FallInReport;
    ptDrill: FallInReport;
  }

  const [cadetStates, setCadetStates] = useState<CadetStatesData>(() => {
    const saved = localStorage.getItem('gccq_cadet_states');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Fallback for old items that don't have the new fields
        const keys: ('breakfast' | 'sports' | 'lightsOff' | 'ptDrill')[] = ['breakfast', 'sports', 'lightsOff', 'ptDrill'];
        keys.forEach(k => {
          if (parsed[k]) {
            if (!parsed[k].date) parsed[k].date = '2026-06-27';
            if (!parsed[k].house) parsed[k].house = 'Hafsa House';
            if (parsed[k].leaveCadets === undefined) parsed[k].leaveCadets = 'Cadet Amara';
            if (parsed[k].sickCadets === undefined) parsed[k].sickCadets = 'Cadet Zainab';
          }
        });
        return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    const tc = cadets.length || 45;
    return {
      breakfast: { total: tc, present: tc - 2, sick: 1, leave: 1, date: '2026-06-27', house: 'Hafsa House', leaveCadets: 'Cadet Amara', sickCadets: 'Cadet Zainab' },
      sports: { total: tc, present: tc - 3, sick: 1, leave: 2, date: '2026-06-27', house: 'Hafsa House', leaveCadets: 'Cadet Amara, Cadet Maryam', sickCadets: 'Cadet Zainab' },
      lightsOff: { total: tc, present: tc - 1, sick: 0, leave: 1, date: '2026-06-27', house: 'Hafsa House', leaveCadets: 'Cadet Maryam', sickCadets: '' },
      ptDrill: { total: tc, present: tc - 3, sick: 2, leave: 1, date: '2026-06-27', house: 'Hafsa House', leaveCadets: 'Cadet Amara', sickCadets: 'Cadet Zainab, Cadet Fatima' }
    };
  });

  useEffect(() => {
    localStorage.setItem('gccq_cadet_states', JSON.stringify(cadetStates));
  }, [cadetStates]);

  // Editing state for Cadet Daily States
  const [editingStateKey, setEditingStateKey] = useState<'breakfast' | 'sports' | 'lightsOff' | 'ptDrill' | null>(null);
  const [tempStateTotal, setTempStateTotal] = useState(0);
  const [tempStatePresent, setTempStatePresent] = useState(0);
  const [tempStateSick, setTempStateSick] = useState(0);
  const [tempStateLeave, setTempStateLeave] = useState(0);
  const [tempStateDate, setTempStateDate] = useState('');
  const [tempStateHouse, setTempStateHouse] = useState('');
  const [tempStateLeaveCadets, setTempStateLeaveCadets] = useState('');
  const [tempStateSickCadets, setTempStateSickCadets] = useState('');

  const startEditingState = (key: 'breakfast' | 'sports' | 'lightsOff' | 'ptDrill') => {
    const report = cadetStates[key];
    setEditingStateKey(key);
    setTempStateTotal(report.total);
    setTempStatePresent(report.present);
    setTempStateSick(report.sick);
    setTempStateLeave(report.leave);
    setTempStateDate(report.date || '2026-06-27');
    setTempStateHouse(report.house || 'Hafsa House');
    setTempStateLeaveCadets(report.leaveCadets || '');
    setTempStateSickCadets(report.sickCadets || '');
  };

  const saveEditingState = (key: 'breakfast' | 'sports' | 'lightsOff' | 'ptDrill') => {
    const sum = tempStatePresent + tempStateSick + tempStateLeave;
    if (sum !== tempStateTotal) {
      const confirmSave = window.confirm(
        `Validation Warning:\nPresent (${tempStatePresent}) + Sick (${tempStateSick}) + Leave (${tempStateLeave}) equals ${sum}, which is different from your specified Total Cadets (${tempStateTotal}).\n\nDo you want to save anyway?`
      );
      if (!confirmSave) return;
    }

    setCadetStates(prev => ({
      ...prev,
      [key]: {
        total: tempStateTotal,
        present: tempStatePresent,
        sick: tempStateSick,
        leave: tempStateLeave,
        date: tempStateDate,
        house: tempStateHouse,
        leaveCadets: tempStateLeaveCadets,
        sickCadets: tempStateSickCadets
      }
    }));
    setEditingStateKey(null);
    alert('Cadet Fall-in report state updated successfully!');
  };

  // Room allocation state
  const [allocatingKit, setAllocatingKit] = useState('');
  const [selectedHouse, setSelectedHouse] = useState<'Hafsa House' | 'Ayesha House' | 'Khadija House'>('Hafsa House');
  const [roomNumber, setRoomNumber] = useState('');
  const [bedNo, setBedNo] = useState('1');

  // New leave request form
  const [showApplyLeave, setShowApplyLeave] = useState(false);
  const [leaveKit, setLeaveKit] = useState(cadets[0]?.kitNumber || '');
  const [leaveType, setLeaveType] = useState<'Outing' | 'Emergency' | 'Weekend visit'>('Outing');
  const [leaveDepDate, setLeaveDepDate] = useState('2026-06-20');
  const [leaveRetDate, setLeaveRetDate] = useState('2026-06-25');
  const [leaveRemarks, setLeaveRemarks] = useState('');

  // Leave request editing state
  const [editingLeaveId, setEditingLeaveId] = useState<string>('');
  const [tempLeaveType, setTempLeaveType] = useState<'Outing' | 'Emergency' | 'Weekend visit'>('Outing');
  const [tempLeaveDep, setTempLeaveDep] = useState('');
  const [tempLeaveRet, setTempLeaveRet] = useState('');
  const [tempLeaveRemarks, setTempLeaveRemarks] = useState('');

  const handleStartEditLeave = (l: LeaveRecord) => {
    setEditingLeaveId(l.id);
    setTempLeaveType(l.leaveType);
    setTempLeaveDep(l.departureDate);
    setTempLeaveRet(l.returnDate);
    setTempLeaveRemarks(l.remarks);
  };

  const handleSaveLeaveEdit = (leaveId: string) => {
    setLeaves(leaves.map(l => {
      if (l.id === leaveId) {
        return {
          ...l,
          leaveType: tempLeaveType,
          departureDate: tempLeaveDep,
          returnDate: tempLeaveRet,
          remarks: tempLeaveRemarks
        };
      }
      return l;
    }));
    setEditingLeaveId('');
    alert(`Leave request updated!`);
  };

  // 1. Room Allocation Handler
  const handleAllocateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocatingKit) {
      alert("Please select a cadet's Kit Number");
      return;
    }
    if (!roomNumber) {
      alert("Please enter a room number (e.g. H-101)");
      return;
    }

    // Check if bed already occupied in that room
    const targetRoomKey = roomNumber.trim();
    const isBedOccupied = rooms.some(r => r.roomNumber === targetRoomKey && r.allocatedCadets.includes(allocatingKit));
    
    // Check if cadet is already allocated in some house
    const existingRoom = rooms.find(r => r.allocatedCadets.includes(allocatingKit));
    if (existingRoom) {
      alert(`Cadet Kit #${allocatingKit} is already allocated inside room ${existingRoom.roomNumber} under ${existingRoom.house}. Vacate first.`);
      return;
    }

    // Allocate in rooms array
    let roomExists = false;
    const updatedRooms = rooms.map(r => {
      if (r.house === selectedHouse && r.roomNumber === targetRoomKey) {
        roomExists = true;
        if (r.allocatedCadets.length >= r.capacity) {
          alert(`Room ${r.roomNumber} is at maximum capacity (${r.capacity} beds)!`);
          return r;
        }
        return { ...r, allocatedCadets: [...r.allocatedCadets, allocatingKit] };
      }
      return r;
    });

    if (!roomExists) {
      // Create room on the fly if it doesn't exist
      updatedRooms.push({
        house: selectedHouse,
        roomNumber: targetRoomKey,
        capacity: 4,
        allocatedCadets: [allocatingKit]
      });
    }

    setRooms(updatedRooms);

    // Sync back to cadet state
    if (setCadets) {
      setCadets(prev => prev.map(c => {
        if (c.kitNumber === allocatingKit) {
          return {
            ...c,
            house: selectedHouse,
            roomNo: targetRoomKey,
            bedNo: bedNo
          };
        }
        return c;
      }));
    }

    setAllocatingKit('');
    setRoomNumber('');
    alert(`Successfully assigned Cadet Kit #${allocatingKit} to ${selectedHouse}, Room ${targetRoomKey}, Bed #${bedNo}!`);
  };

  // 2. De-allocate Cadet
  const handleDeallocate = (houseName: string, roomNum: string, kit: string) => {
    if (window.confirm(`Are you sure you want to de-allocate Kit ${kit} from Room ${roomNum}?`)) {
      setRooms(rooms.map(r => {
        if (r.house === houseName && r.roomNumber === roomNum) {
          return { ...r, allocatedCadets: r.allocatedCadets.filter(k => k !== kit) };
        }
        return r;
      }));

      // Sync back to cadet state to clear housing info
      if (setCadets) {
        setCadets(prev => prev.map(c => {
          if (c.kitNumber === kit) {
            return {
              ...c,
              house: undefined,
              roomNo: undefined,
              bedNo: undefined
            };
          }
          return c;
        }));
      }

      alert(`Cadet Kit #${kit} removed from Room ${roomNum}`);
    }
  };

  // 3. New Outing Leave Registration
  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveKit) return;

    const newLeave: LeaveRecord = {
      id: `LV-${Date.now()}`,
      kitNumber: leaveKit,
      leaveType,
      departureDate: leaveDepDate,
      returnDate: leaveRetDate,
      status: 'Pending',
      remarks: leaveRemarks || "Authorized Cadet holiday"
    };

    setLeaves([newLeave, ...leaves]);
    setShowApplyLeave(false);
    setLeaveRemarks('');
    alert(`Leave request filed for Kit ${leaveKit}. Pending administration clearance.`);
  };

  // 4. Update Leave Status (Warden Authorization)
  const handleUpdateLeaveStatus = (leaveId: string, nextStatus: 'Approved' | 'Declined' | 'Returned') => {
    setLeaves(leaves.map(l => {
      if (l.id === leaveId) {
        return { ...l, status: nextStatus };
      }
      return l;
    }));
    alert(`Leave file updated with status code: "${nextStatus}"`);
  };



  const housesList: ('Hafsa House' | 'Ayesha House' | 'Khadija House')[] = [
    'Hafsa House', 'Ayesha House', 'Khadija House'
  ];

  return (
    <div className="space-y-6" id="house-management-unit">
      {/* Upper Module selector */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-neutral-150 shadow-xs">
        <div className="inline-flex rounded-xl bg-neutral-100 p-1 w-full sm:w-auto">
          <button 
            id="sub-tab-rooms"
            onClick={() => setSubSection('rooms')}
            className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${subSection === 'rooms' ? 'bg-white text-indigo-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
          >
            <Home size={15} /> House & Room Allocations
          </button>
          <button 
            id="sub-tab-leaves"
            onClick={() => setSubSection('leaves')}
            className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${subSection === 'leaves' ? 'bg-white text-indigo-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
          >
            <UserCheck size={15} /> Leaves & Outings logs
          </button>
          <button 
            id="sub-tab-states"
            onClick={() => setSubSection('states')}
            className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition ${subSection === 'states' ? 'bg-white text-indigo-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'}`}
          >
            <Layers size={15} /> Cadet States
          </button>
        </div>

        {subSection === 'leaves' && !showApplyLeave && (
          <button 
            id="btn-apply-outing"
            onClick={() => setShowApplyLeave(true)}
            className="w-full sm:w-auto bg-indigo-900 text-white hover:bg-indigo-950 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            <Plus size={16} /> File Cadet Leave Request
          </button>
        )}
      </div>

      {/* SECTION 1: ROOM ALLOCATION MODULE */}
      {subSection === 'rooms' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Allocator Form controller */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
              <h3 className="font-bold text-neutral-800 text-sm">Room Allocation Assistant</h3>
              
              {activeRole === 'Teacher' ? (
                <p className="text-xs text-neutral-450 italic">Room allocation restricted to Admins, Officers, and Wardens.</p>
              ) : (
                <form onSubmit={handleAllocateRoom} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-neutral-650 mb-1">Select Candidate Cadet *</label>
                    <select 
                      value={allocatingKit}
                      onChange={(e) => setAllocatingKit(e.target.value)}
                      className="w-full bg-neutral-50 border p-2.5 rounded-lg"
                      required
                    >
                      <option value="">-- Choose Cadet --</option>
                      {cadets.map(c => {
                        const inRoom = rooms.some(r => r.allocatedCadets.includes(c.kitNumber));
                        return (
                          <option key={c.kitNumber} value={c.kitNumber}>
                            Kit {c.kitNumber} - {c.fullName} {inRoom ? '(Assigned)' : '(Unassigned)'}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-neutral-650 mb-1">Select House *</label>
                    <select 
                      value={selectedHouse}
                      onChange={(e) => setSelectedHouse(e.target.value as any)}
                      className="w-full bg-neutral-50 border p-2.5 rounded-lg"
                    >
                      <option value="Hafsa House">Hafsa House</option>
                      <option value="Ayesha House">Ayesha House</option>
                      <option value="Khadija House">Khadija House</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-neutral-650 mb-1">Room No. *</label>
                      <input 
                        type="text" 
                        value={roomNumber}
                        onChange={(e) => setRoomNumber(e.target.value)}
                        placeholder="e.g. H-101"
                        className="w-full bg-neutral-50 border p-2.5 rounded-lg"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-650 mb-1">Bed No. *</label>
                      <select 
                        value={bedNo}
                        onChange={(e) => setBedNo(e.target.value)}
                        className="w-full bg-neutral-50 border p-2.5 rounded-lg"
                      >
                        <option value="1">Bed 1</option>
                        <option value="2">Bed 2</option>
                        <option value="3">Bed 3</option>
                        <option value="4">Bed 4</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    id="btn-confirm-allocation"
                    type="submit" 
                    className="w-full bg-indigo-900 text-white font-bold py-2.5 rounded-xl transition hover:bg-indigo-950 shadow-xs"
                  >
                    Confirm Allocation
                  </button>
                </form>
              )}
            </div>

            {/* Cadet House assignment guidelines */}
            <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-950 space-y-1.5">
              <span className="font-bold block flex items-center gap-1">
                <Sparkles size={14} className="text-indigo-700" /> House Management Rules:
              </span>
              <ul className="list-disc pl-4 space-y-1">
                <li>Double check room and bed numbers when assigning to keep records pristine.</li>
                <li>Hafsa House, Ayesha House, and Khadija House are designated cadet residences.</li>
                <li>Leaves must match active roll-call checks closely.</li>
              </ul>
            </div>
          </div>

          {/* Rooms Grid Visualization divided by Cadet Houses */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-neutral-800 text-sm">Residences Occupancy Matrix</h3>
              <p className="text-xs text-neutral-400">Current layouts sorted by official Cadet Houses</p>
            </div>

            <div className="space-y-6">
              {housesList.map(houseName => {
                const houseRooms = rooms.filter(r => r.house === houseName);
                const totalCadetsInHouse = houseRooms.reduce((acc, curr) => acc + curr.allocatedCadets.length, 0);

                return (
                  <div key={houseName} className="space-y-3">
                    <h4 className="text-xs font-bold text-indigo-900 border-b pb-1 flex items-center justify-between">
                      <span className="tracking-wider uppercase font-sans font-extrabold">{houseName}</span>
                      <span className="text-[10px] bg-indigo-50 text-indigo-900 border border-indigo-100 font-mono px-1.5 py-0.5 rounded font-bold">
                        {totalCadetsInHouse} Cadets Assigned
                      </span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {houseRooms.map(room => (
                        <div key={room.roomNumber} className="bg-neutral-50 p-4 border border-neutral-150 rounded-xl space-y-3">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold font-mono bg-neutral-200 text-neutral-700 px-2 py-0.5 rounded">
                              Room {room.roomNumber}
                            </span>
                            <span className="text-neutral-500 font-medium">Capacity: {room.capacity} Beds</span>
                          </div>

                          {/* Beds details layout */}
                          <div className="space-y-1.5">
                            {room.allocatedCadets.length > 0 ? (
                              room.allocatedCadets.map(k => {
                                const cdt = cadets.find(c => c.kitNumber === k);
                                return (
                                  <div key={k} className="bg-white p-2 rounded border border-neutral-100 flex justify-between items-center text-xs">
                                    <div>
                                      <p className="font-bold text-neutral-800">{cdt?.fullName || "Cadet"} (Kit {k})</p>
                                      <p className="text-[10px] text-neutral-500">
                                        Bed: {cdt?.bedNo || 'unspecified'} | {cdt?.batch ? cdt.batch.split(' - ')[0] : 'Class ' + (cdt?.classLevel || '')}
                                      </p>
                                    </div>
                                    {activeRole !== 'Teacher' && (
                                      <button 
                                        id={`btn-deallocate-${room.roomNumber}-${k}`}
                                        onClick={() => handleDeallocate(houseName, room.roomNumber, k)}
                                        className="text-[10px] font-bold text-red-600 hover:text-red-800 hover:underline p-1"
                                      >
                                        Vacate
                                      </button>
                                    )}
                                  </div>
                                );
                              })
                            ) : (
                              <p className="text-neutral-400 text-[11px] italic text-center py-2 bg-white/40 border border-dashed rounded">
                                Dorm room vacant / available
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                      {houseRooms.length === 0 && (
                        <p className="col-span-2 text-xs italic text-neutral-400 py-2">No active rooms in this house. Use the form on the left to allocate.</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}



      {/* SECTION 3: OUTING LEAVES LOG MODULE */}
      {subSection === 'leaves' && (
        <div className="space-y-6">
          {showApplyLeave && (
            <div id="apply-leave-form" className="bg-white p-6 rounded-2xl border border-neutral-150 shadow-md max-w-xl mx-auto space-y-4 animate-fade-in">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-bold text-neutral-800 text-sm">Create Leave / Outpass Request</span>
                <button type="button" onClick={() => setShowApplyLeave(false)} className="text-neutral-400 hover:text-neutral-600">Close</button>
              </div>

              <form onSubmit={handleApplyLeave} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Target Cadet</label>
                    <select 
                      value={leaveKit} 
                      onChange={(e) => setLeaveKit(e.target.value)}
                      className="w-full bg-neutral-50 border p-2 rounded"
                    >
                      {cadets.map(c => <option key={c.kitNumber} value={c.kitNumber}>Kit {c.kitNumber} - {c.fullName}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Holiday Category</label>
                    <select 
                      value={leaveType} 
                      onChange={(e) => setLeaveType(e.target.value as any)}
                      className="w-full bg-neutral-50 border p-2 rounded"
                    >
                      <option value="Outing">Monthly Outing Pass</option>
                      <option value="Weekend visit">Weekend Home Visit</option>
                      <option value="Emergency">Emergency Compassionate Leave</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Departure Date</label>
                    <input type="date" value={leaveDepDate} onChange={(e) => setLeaveDepDate(e.target.value)} className="w-full bg-neutral-50 border p-2 rounded" />
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-bold mb-1">Expected Return Date</label>
                    <input type="date" value={leaveRetDate} onChange={(e) => setLeaveRetDate(e.target.value)} className="w-full bg-neutral-50 border p-2 rounded" />
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-700 font-bold mb-1">Approval Remarks / Destination</label>
                  <textarea 
                    value={leaveRemarks} 
                    placeholder="e.g. Spent weekend with family. Travel approved."
                    onChange={(e) => setLeaveRemarks(e.target.value)}
                    rows={2}
                    className="w-full border p-2 rounded"
                    required
                  />
                </div>

                <button 
                  id="btn-confirm-leave-request"
                  type="submit" 
                  className="w-full bg-indigo-900 text-white font-bold py-2 rounded transition hover:bg-indigo-950"
                >
                  Generate Out-pass
                </button>
              </form>
            </div>
          )}

          {/* Table displaying Cadet outpasses */}
          <div className="bg-white rounded-xl border border-neutral-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-neutral-50 font-mono text-neutral-500 uppercase text-xs border-b">
                    <th className="p-3">Out-pass Reference</th>
                    <th className="p-3">Cadet Identity</th>
                    <th className="p-3">Pass Type</th>
                    <th className="p-3">Journey Date Duration</th>
                    <th className="p-3">Authorizer Remarks</th>
                    <th className="p-3 text-right">Clearance Workflow</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-xs text-neutral-700">
                  {leaves.map(leave => {
                    const cdt = cadets.find(c => c.kitNumber === leave.kitNumber);
                    const isEditingLeave = editingLeaveId === leave.id;

                    if (isEditingLeave) {
                      return (
                        <tr key={leave.id} className="bg-amber-50/40">
                          <td className="p-3 font-mono font-bold text-indigo-900">{leave.id}</td>
                          <td className="p-3">
                            <div className="font-semibold text-neutral-800">{cdt?.fullName || "Cadet"}</div>
                            <div className="text-[10px] text-neutral-400 font-mono">Kit {leave.kitNumber}</div>
                          </td>
                          <td className="p-3">
                            <select 
                              value={tempLeaveType}
                              onChange={(e) => setTempLeaveType(e.target.value as any)}
                              className="bg-white border rounded p-1 text-xs w-full"
                            >
                              <option value="Outing">Outing</option>
                              <option value="Emergency">Emergency</option>
                              <option value="Weekend visit">Weekend visit</option>
                            </select>
                          </td>
                          <td className="p-3 font-mono text-[11px] space-y-1">
                            <div className="flex items-center gap-1">
                              <span className="text-neutral-500">Dep:</span>
                              <input 
                                type="date" 
                                value={tempLeaveDep} 
                                onChange={(e) => setTempLeaveDep(e.target.value)} 
                                className="border rounded p-0.5 text-[10px] bg-white"
                              />
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-neutral-500">Ret:</span>
                              <input 
                                type="date" 
                                value={tempLeaveRet} 
                                onChange={(e) => setTempLeaveRet(e.target.value)} 
                                className="border rounded p-0.5 text-[10px] bg-white"
                              />
                            </div>
                          </td>
                          <td className="p-3">
                            <input 
                              type="text" 
                              value={tempLeaveRemarks} 
                              onChange={(e) => setTempLeaveRemarks(e.target.value)}
                              className="border rounded p-1 text-xs w-full bg-white font-sans text-neutral-700 font-medium"
                            />
                          </td>
                          <td className="p-3 text-right space-x-1 whitespace-nowrap">
                            <button 
                              onClick={() => setEditingLeaveId('')}
                              className="px-2 py-1 bg-neutral-200 text-neutral-850 hover:bg-neutral-350 rounded font-bold transition text-[10px]"
                            >
                              Cancel
                            </button>
                            <button 
                              onClick={() => handleSaveLeaveEdit(leave.id)}
                              className="px-2 py-1 bg-indigo-900 text-white hover:bg-indigo-950 rounded font-bold transition text-[10px]"
                            >
                              Save
                            </button>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={leave.id} className="hover:bg-neutral-50/50">
                        <td className="p-3 font-mono font-bold text-indigo-900">{leave.id}</td>
                        <td className="p-3">
                          <div className="font-semibold text-neutral-800">{cdt?.fullName || "Cadet"}</div>
                          <div className="text-[10px] text-neutral-400 font-mono">Kit {leave.kitNumber}</div>
                        </td>
                        <td className="p-3 font-medium">{leave.leaveType}</td>
                        <td className="p-3 font-mono text-[11px]">
                          <div>Dep: {leave.departureDate}</div>
                          <div>Ret: {leave.returnDate}</div>
                        </td>
                        <td className="p-3 text-neutral-600 max-w-sm leading-relaxed">{leave.remarks}</td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <span className={`inline-block px-2 py-0.5 rounded font-bold text-[10px] mr-2 align-middle ${
                            leave.status === 'Returned' ? 'bg-indigo-50 text-indigo-900 border border-indigo-100' :
                            leave.status === 'Approved' ? 'bg-indigo-50 text-indigo-800 border border-indigo-100' :
                            leave.status === 'Declined' ? 'bg-red-50 text-red-800 border border-red-100' :
                            'bg-amber-50 text-amber-800 border border-amber-100'
                          }`}>
                            {leave.status}
                          </span>

                          {/* Edit / Discard for Teachers / Warden / Admins */}
                          {leave.status === 'Pending' && (activeRole === 'Teacher' || activeRole === 'House Master' || activeRole === 'Admin') && (
                            <>
                              <button 
                                onClick={() => handleStartEditLeave(leave)}
                                className="text-[10px] font-bold text-indigo-700 hover:underline mr-2 align-middle"
                                title="Edit leave details"
                              >
                                Edit
                              </button>
                              <button 
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to discard leave request ${leave.id}?`)) {
                                    setLeaves(leaves.filter(l => l.id !== leave.id));
                                  }
                                }}
                                className="text-[10px] font-bold text-rose-600 hover:underline mr-2 align-middle"
                                title="Discard leave request"
                              >
                                Discard
                              </button>
                            </>
                          )}

                          {/* Approval workflow buttons for Warden */}
                          {(activeRole === 'House Master' || activeRole === 'Admin') && leave.status === 'Pending' && (
                            <div className="inline-flex gap-1 align-middle">
                              <button 
                                id={`btn-approve-leave-${leave.id}`}
                                onClick={() => handleUpdateLeaveStatus(leave.id, 'Approved')}
                                className="bg-indigo-900 text-white font-bold p-1 rounded-md hover:bg-indigo-950 transition shadow-xs text-[10px]"
                              >
                                Approve
                              </button>
                              <button 
                                id={`btn-decline-leave-${leave.id}`}
                                onClick={() => handleUpdateLeaveStatus(leave.id, 'Declined')}
                                className="bg-red-600 text-white font-bold p-1 rounded-md hover:bg-red-700 transition shadow-xs text-[10px]"
                              >
                                Deny
                              </button>
                            </div>
                          )}

                          {(activeRole === 'House Master' || activeRole === 'Admin') && leave.status === 'Approved' && (
                            <button 
                              id={`btn-checkin-leave-${leave.id}`}
                              onClick={() => handleUpdateLeaveStatus(leave.id, 'Returned')}
                              className="bg-indigo-100 text-indigo-900 font-bold px-2 py-1 rounded hover:bg-indigo-200 text-[10px] align-middle"
                            >
                              Check-In Gate
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: CADET STATES MODULE */}
      {subSection === 'states' && (
        <div className="space-y-6 animate-fade-in" id="cadet-states-wing">
          <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b pb-4">
              <div>
                <h3 className="font-bold text-neutral-800 text-sm">Fall-in Roll Call Reports (Daily States)</h3>
                <p className="text-xs text-neutral-400">Log and monitor cadet presence, sick bay rest, and approved leaves across critical daily periods.</p>
              </div>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 font-mono font-bold px-2 py-0.5 rounded border border-indigo-100 self-start">
                Daily surveillance active
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {([
                { key: 'breakfast', title: '1. Fall-in Report Breakfast', icon: <Coffee size={16} />, iconBg: 'bg-amber-50 text-amber-600' },
                { key: 'sports', title: '2. Fall-in Report Sports', icon: <Activity size={16} />, iconBg: 'bg-emerald-50 text-emerald-600' },
                { key: 'lightsOff', title: '3. Fall-in Report Lights Off', icon: <Moon size={16} />, iconBg: 'bg-indigo-50 text-indigo-600' },
                { key: 'ptDrill', title: '4. Fall-in Report PT/Drill', icon: <Shield size={16} />, iconBg: 'bg-rose-50 text-rose-600' }
              ] as const).map(({ key, title, icon, iconBg }) => {
                const report = cadetStates[key];
                const isEditing = editingStateKey === key;

                return (
                  <div key={key} className="p-5 rounded-2xl border border-neutral-150 bg-neutral-50/40 hover:border-indigo-150 transition space-y-4">
                    <div className="flex justify-between items-center border-b pb-2">
                      <div className="flex items-center gap-2">
                        <span className={`p-1.5 ${iconBg} rounded-lg`}>{icon}</span>
                        <div>
                          <span className="font-bold text-neutral-800 text-xs uppercase tracking-wider block">{title}</span>
                          {!isEditing && (
                            <span className="text-[9px] text-neutral-450 uppercase font-bold tracking-wider block">
                              {report.date || 'No Date'} &bull; {report.house || 'Hafsa House'}
                            </span>
                          )}
                        </div>
                      </div>
                      {!isEditing && (
                        <button
                          onClick={() => startEditingState(key)}
                          className="text-[10px] font-bold text-indigo-650 text-indigo-600 hover:underline flex items-center gap-1 shrink-0"
                        >
                          <Edit2 size={11} /> Update
                        </button>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-3 text-xs">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] text-neutral-500 font-bold mb-1">Date</label>
                            <input
                              type="date"
                              value={tempStateDate}
                              onChange={(e) => setTempStateDate(e.target.value)}
                              className="w-full bg-white border rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-700 font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-neutral-500 font-bold mb-1">House</label>
                            <select
                              value={tempStateHouse}
                              onChange={(e) => setTempStateHouse(e.target.value)}
                              className="w-full bg-white border rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-700 font-bold"
                            >
                              <option value="Hafsa House">Hafsa House</option>
                              <option value="Ayesha House">Ayesha House</option>
                              <option value="Khadija House">Khadija House</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                          <div>
                            <label className="block text-[10px] text-neutral-500 font-bold mb-1">Total</label>
                            <input
                              type="number"
                              value={tempStateTotal}
                              onChange={(e) => setTempStateTotal(Number(e.target.value))}
                              className="w-full bg-white border rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-700 font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-neutral-500 font-bold mb-1">Present</label>
                            <input
                              type="number"
                              value={tempStatePresent}
                              onChange={(e) => setTempStatePresent(Number(e.target.value))}
                              className="w-full bg-white border rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-700 font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-neutral-500 font-bold mb-1">Sick</label>
                            <input
                              type="number"
                              value={tempStateSick}
                              onChange={(e) => setTempStateSick(Number(e.target.value))}
                              className="w-full bg-white border rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-700 font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-neutral-500 font-bold mb-1">Leave</label>
                            <input
                              type="number"
                              value={tempStateLeave}
                              onChange={(e) => setTempStateLeave(Number(e.target.value))}
                              className="w-full bg-white border rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-700 font-semibold"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] text-neutral-500 font-bold mb-1">Cadet Names on Leave</label>
                            <input
                              type="text"
                              value={tempStateLeaveCadets}
                              onChange={(e) => setTempStateLeaveCadets(e.target.value)}
                              placeholder="e.g. Cadet Maryam, Cadet Sana"
                              className="w-full bg-white border rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-700 text-[11px]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-neutral-500 font-bold mb-1">Sick Cadet Names</label>
                            <input
                              type="text"
                              value={tempStateSickCadets}
                              onChange={(e) => setTempStateSickCadets(e.target.value)}
                              placeholder="e.g. Cadet Fatima"
                              className="w-full bg-white border rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-700 text-[11px]"
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 justify-end pt-1">
                          <button
                            onClick={() => setEditingStateKey(null)}
                            className="px-2.5 py-1 bg-neutral-200 text-neutral-700 rounded text-[10px] font-bold"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => saveEditingState(key)}
                            className="px-2.5 py-1 bg-indigo-900 text-white rounded text-[10px] font-bold"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-4 gap-2 text-center">
                          <div className="bg-white p-2 rounded-xl border border-neutral-100">
                            <span className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Total</span>
                            <span className="text-lg font-black text-neutral-800">{report.total}</span>
                          </div>
                          <div className="bg-emerald-50 p-2 rounded-xl border border-emerald-100">
                            <span className="block text-[9px] font-bold text-emerald-600 uppercase tracking-wider">Present</span>
                            <span className="text-lg font-black text-emerald-700">{report.present}</span>
                          </div>
                          <div className="bg-rose-50 p-2 rounded-xl border border-rose-100">
                            <span className="block text-[9px] font-bold text-rose-600 uppercase tracking-wider">Sick</span>
                            <span className="text-lg font-black text-rose-700">{report.sick}</span>
                          </div>
                          <div className="bg-blue-50 p-2 rounded-xl border border-blue-100">
                            <span className="block text-[9px] font-bold text-blue-600 uppercase tracking-wider">Leave</span>
                            <span className="text-lg font-black text-blue-700">{report.leave}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10px] bg-neutral-50/80 p-2.5 rounded-xl border border-neutral-150">
                          <div>
                            <span className="font-bold text-neutral-500 uppercase block tracking-wider text-[8px]">On Leave Cadets:</span>
                            <span className="text-neutral-800 font-semibold">{report.leaveCadets || 'None'}</span>
                          </div>
                          <div>
                            <span className="font-bold text-rose-500 uppercase block tracking-wider text-[8px]">Sick Cadets:</span>
                            <span className="text-rose-700 font-semibold">{report.sickCadets || 'None'}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
