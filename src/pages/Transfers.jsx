import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const Transfers = () => {
  const { user } = useAuth();
  const [transfers, setTransfers] = useState([]);
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);

  // Form state
  const [sourceBaseId, setSourceBaseId] = useState('');
  const [destinationBaseId, setDestinationBaseId] = useState('');
  const [equipmentTypeId, setEquipmentTypeId] = useState('');
  const [quantity, setQuantity] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (user?.role === 'BASE_COMMANDER' && user?.baseId) {
      setSourceBaseId(user.baseId.toString());
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [tRes, bRes, eqRes] = await Promise.all([
        api.get('/transfers'),
        api.get('/dashboard/bases'),
        api.get('/dashboard/equipment-types')
      ]);
      setTransfers(tRes.data);
      setBases(bRes.data);
      setEquipmentTypes(eqRes.data);

      if (!sourceBaseId && bRes.data.length > 0 && user?.role !== 'BASE_COMMANDER') {
        setSourceBaseId(bRes.data[0].id.toString());
      }
      if (!destinationBaseId && bRes.data.length > 1) {
        setDestinationBaseId(bRes.data[1].id.toString());
      }
      if (!equipmentTypeId && eqRes.data.length > 0) {
        setEquipmentTypeId(eqRes.data[0].id.toString());
      }
    } catch (err) {
      console.error('Error loading transfers:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (Number(sourceBaseId) === Number(destinationBaseId)) {
      setMessage({ type: 'error', text: 'Source base and Destination base cannot be the same base.' });
      setLoading(false);
      return;
    }

    try {
      await api.post('/transfers', {
        sourceBaseId: Number(sourceBaseId),
        destinationBaseId: Number(destinationBaseId),
        equipmentTypeId: Number(equipmentTypeId),
        quantity: Number(quantity)
      });

      setMessage({
        type: 'success',
        text: 'Atomic database transfer completed successfully.'
      });
      setQuantity('');
      loadData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || err.response?.data?.error || 'Transfer failed.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">Cross-Base Asset Transfers</h2>
        <p className="text-xs text-slate-500 mt-0.5">Atomic inventory movement between military installations</p>
      </div>

      {/* Form Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Initiate Asset Transfer
        </h3>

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

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Source Base (Transfers Out)</label>
            <select
              disabled={user?.role === 'BASE_COMMANDER'}
              value={sourceBaseId}
              onChange={(e) => setSourceBaseId(e.target.value)}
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
            <label className="block text-xs font-bold text-slate-600 mb-1">Destination Base (Transfers In)</label>
            <select
              value={destinationBaseId}
              onChange={(e) => setDestinationBaseId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
            >
              {bases.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Equipment Type</label>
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
            <label className="block text-xs font-bold text-slate-600 mb-1">Quantity</label>
            <input
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 20"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
            />
          </div>

          <div className="md:col-span-4 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 px-6 rounded-lg text-xs transition"
            >
              {loading ? 'Executing...' : 'Execute Cross-Base Transfer'}
            </button>
          </div>
        </form>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Transfer Audit History</h3>
          <button onClick={loadData} className="text-xs text-slate-600 hover:text-slate-900 font-semibold">
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 uppercase text-[10px] text-slate-500 font-bold tracking-wider">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Source Base</th>
                <th className="p-3">Destination Base</th>
                <th className="p-3">Equipment</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Status</th>
                <th className="p-3">Initiated By</th>
                <th className="p-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {transfers.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-slate-500">#{t.id}</td>
                  <td className="p-3 font-semibold text-rose-700">{t.source_base_name}</td>
                  <td className="p-3 font-semibold text-emerald-700">{t.destination_base_name}</td>
                  <td className="p-3 font-medium text-slate-900">{t.equipment_name}</td>
                  <td className="p-3 font-bold text-slate-900">{t.quantity}</td>
                  <td className="p-3">
                    <span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-bold border border-emerald-200">
                      {t.status || 'COMPLETED'}
                    </span>
                  </td>
                  <td className="p-3 text-slate-600">{t.initiated_by_username || 'System'}</td>
                  <td className="p-3 text-slate-500 text-[11px]">
                    {new Date(t.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
              {transfers.length === 0 && (
                <tr>
                  <td colSpan="8" className="p-6 text-center text-slate-400">
                    No transfer history logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Transfers;
