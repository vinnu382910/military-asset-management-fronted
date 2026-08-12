import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const Assignments = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('assignments'); // 'assignments' or 'expenditures'
  const [assignments, setAssignments] = useState([]);
  const [expenditures, setExpenditures] = useState([]);
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);

  // Assignment form state
  const [baseId, setBaseId] = useState('');
  const [equipmentTypeId, setEquipmentTypeId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [notes, setNotes] = useState('');

  // Expenditure form state
  const [expendReason, setExpendReason] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (user?.role === 'BASE_COMMANDER' && user?.baseId) {
      setBaseId(user.baseId.toString());
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [aRes, eRes, bRes, eqRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/expenditures'),
        api.get('/dashboard/bases'),
        api.get('/dashboard/equipment-types')
      ]);
      setAssignments(aRes.data);
      setExpenditures(eRes.data);
      setBases(bRes.data);
      setEquipmentTypes(eqRes.data);

      if (!baseId && bRes.data.length > 0 && user?.role !== 'BASE_COMMANDER') {
        setBaseId(bRes.data[0].id.toString());
      }
      if (!equipmentTypeId && eqRes.data.length > 0) {
        setEquipmentTypeId(eqRes.data[0].id.toString());
      }
    } catch (err) {
      console.error('Error loading assignments/expenditures data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await api.post('/assignments', {
        baseId: Number(baseId),
        equipmentTypeId: Number(equipmentTypeId),
        quantity: Number(quantity),
        assignedTo,
        notes
      });

      setMessage({ type: 'success', text: 'Personnel asset assignment recorded successfully.' });
      setQuantity('');
      setAssignedTo('');
      setNotes('');
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Assignment failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleExpenditureSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await api.post('/expenditures', {
        baseId: Number(baseId),
        equipmentTypeId: Number(equipmentTypeId),
        quantity: Number(quantity),
        reason: expendReason
      });

      setMessage({ type: 'success', text: 'Expended asset entry recorded successfully.' });
      setQuantity('');
      setExpendReason('');
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Expenditure log failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Tab Bar */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Personnel Assignments & Expenditures</h2>
          <p className="text-xs text-slate-500 mt-0.5">Track personnel equipment allocations and consumed ammunition</p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => { setActiveTab('assignments'); setMessage(null); }}
            className={`px-4 py-1.5 rounded-md text-xs font-bold transition ${
              activeTab === 'assignments' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Assignments
          </button>
          <button
            onClick={() => { setActiveTab('expenditures'); setMessage(null); }}
            className={`px-4 py-1.5 rounded-md text-xs font-bold transition ${
              activeTab === 'expenditures' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Expended Assets
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg text-xs font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Tab 1: Assignments Form & Table */}
      {activeTab === 'assignments' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Assign Asset to Personnel / Unit
            </h3>

            <form onSubmit={handleAssignmentSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Base Location</label>
                <select
                  disabled={user?.role === 'BASE_COMMANDER'}
                  value={baseId}
                  onChange={(e) => setBaseId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium disabled:bg-slate-100"
                >
                  {bases.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Equipment Item</label>
                <select
                  value={equipmentTypeId}
                  onChange={(e) => setEquipmentTypeId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
                >
                  {equipmentTypes.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      [{eq.category}] {eq.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Assigned Personnel / Unit</label>
                <input
                  type="text"
                  required
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  placeholder="e.g. Sgt. Miller / Squad 2"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">Assignment Notes / Duty</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Patrol deployment"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
                />
              </div>

              <div className="md:col-span-3 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 px-6 rounded-lg text-xs transition"
                >
                  {loading ? 'Processing...' : 'Record Asset Assignment'}
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Active Personnel Assignments</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-100 uppercase text-[10px] text-slate-500 font-bold tracking-wider">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Base</th>
                    <th className="p-3">Assigned To</th>
                    <th className="p-3">Equipment</th>
                    <th className="p-3">Quantity</th>
                    <th className="p-3">Notes</th>
                    <th className="p-3">Assigned By</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {assignments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-500">#{a.id}</td>
                      <td className="p-3 font-semibold text-slate-900">{a.base_name}</td>
                      <td className="p-3 font-bold text-slate-900">{a.assigned_to}</td>
                      <td className="p-3 font-medium">{a.equipment_name}</td>
                      <td className="p-3 font-bold text-slate-900">{a.quantity}</td>
                      <td className="p-3 text-slate-600">{a.notes || '-'}</td>
                      <td className="p-3 text-slate-500">{a.assigned_by_username || 'Commander'}</td>
                      <td className="p-3 text-slate-500 text-[11px]">
                        {new Date(a.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {assignments.length === 0 && (
                    <tr>
                      <td colSpan="8" className="p-6 text-center text-slate-400">
                        No assignments logged yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Expenditures Form & Table */}
      {activeTab === 'expenditures' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Record Expended / Consumed Assets
            </h3>

            <form onSubmit={handleExpenditureSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Base Location</label>
                <select
                  disabled={user?.role === 'BASE_COMMANDER'}
                  value={baseId}
                  onChange={(e) => setBaseId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium disabled:bg-slate-100"
                >
                  {bases.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Equipment / Ammunition</label>
                <select
                  value={equipmentTypeId}
                  onChange={(e) => setEquipmentTypeId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
                >
                  {equipmentTypes.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      [{eq.category}] {eq.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Quantity Expended</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 50"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-600 mb-1">Reason / Event Details</label>
                <input
                  type="text"
                  required
                  value={expendReason}
                  onChange={(e) => setExpendReason(e.target.value)}
                  placeholder="e.g. Spent during live-fire training exercise at Range A"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
                />
              </div>

              <div className="md:col-span-3 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 px-6 rounded-lg text-xs transition"
                >
                  {loading ? 'Processing...' : 'Log Expended Item Entry'}
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Expended Assets Log</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-100 uppercase text-[10px] text-slate-500 font-bold tracking-wider">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Base</th>
                    <th className="p-3">Equipment</th>
                    <th className="p-3">Quantity Expended</th>
                    <th className="p-3">Reason / Details</th>
                    <th className="p-3">Logged By</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {expenditures.map((ex) => (
                    <tr key={ex.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-500">#{ex.id}</td>
                      <td className="p-3 font-semibold text-slate-900">{ex.base_name}</td>
                      <td className="p-3 font-medium">{ex.equipment_name}</td>
                      <td className="p-3 font-bold text-rose-700">-{ex.quantity}</td>
                      <td className="p-3 text-slate-700 font-medium">{ex.reason}</td>
                      <td className="p-3 text-slate-500">{ex.logged_by_username || 'Officer'}</td>
                      <td className="p-3 text-slate-500 text-[11px]">
                        {new Date(ex.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {expenditures.length === 0 && (
                    <tr>
                      <td colSpan="7" className="p-6 text-center text-slate-400">
                        No expenditures logged yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignments;
