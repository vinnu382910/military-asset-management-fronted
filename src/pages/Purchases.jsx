import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const Purchases = () => {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);

  // Form state
  const [baseId, setBaseId] = useState('');
  const [equipmentTypeId, setEquipmentTypeId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [vendor, setVendor] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (user?.role === 'BASE_COMMANDER' && user?.baseId) {
      setBaseId(user.baseId.toString());
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [pRes, bRes, eqRes] = await Promise.all([
        api.get('/purchases'),
        api.get('/dashboard/bases'),
        api.get('/dashboard/equipment-types')
      ]);
      setPurchases(pRes.data);
      setBases(bRes.data);
      setEquipmentTypes(eqRes.data);

      if (!baseId && bRes.data.length > 0 && user?.role !== 'BASE_COMMANDER') {
        setBaseId(bRes.data[0].id.toString());
      }
      if (!equipmentTypeId && eqRes.data.length > 0) {
        setEquipmentTypeId(eqRes.data[0].id.toString());
      }
    } catch (err) {
      console.error('Error loading purchase data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await api.post('/purchases', {
        baseId: Number(baseId),
        equipmentTypeId: Number(equipmentTypeId),
        quantity: Number(quantity),
        unitCost: Number(unitCost || 0),
        vendor: vendor || 'Direct Procurement'
      });

      setMessage({ type: 'success', text: 'Stock Purchase logged successfully!' });
      setQuantity('');
      setUnitCost('');
      setVendor('');
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to log purchase.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">Stock Purchases & Procurement</h2>
        <p className="text-xs text-slate-500 mt-0.5">Log incoming inventory additions to military bases</p>
      </div>

      {/* Form Section */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Log New Stock Purchase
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

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Target Base</label>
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
            <label className="block text-xs font-bold text-slate-600 mb-1">Quantity Received</label>
            <input
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 100"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Unit Cost ($)</label>
            <input
              type="number"
              step="0.01"
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
              placeholder="e.g. 1200.00"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Supplier / Vendor</label>
            <input
              type="text"
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
              placeholder="e.g. Defense Armaments Ltd"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-medium"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 rounded-lg text-xs transition"
            >
              {loading ? 'Processing...' : 'Log Purchase Entry'}
            </button>
          </div>
        </form>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Purchase History Logs</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 uppercase text-[10px] text-slate-500 font-bold tracking-wider">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Base</th>
                <th className="p-3">Equipment</th>
                <th className="p-3">Category</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Unit Cost</th>
                <th className="p-3">Vendor</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {purchases.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-slate-500">#{p.id}</td>
                  <td className="p-3 font-semibold text-slate-900">{p.base_name}</td>
                  <td className="p-3 font-medium">{p.equipment_name}</td>
                  <td className="p-3">
                    <span className="bg-slate-100 text-slate-700 text-[10px] px-2 py-0.5 rounded font-bold border border-slate-200">
                      {p.category}
                    </span>
                  </td>
                  <td className="p-3 font-bold text-emerald-700">+{p.quantity}</td>
                  <td className="p-3">${Number(p.unit_cost || 0).toLocaleString()}</td>
                  <td className="p-3 text-slate-600">{p.vendor || 'Direct Procurement'}</td>
                  <td className="p-3 text-slate-500 text-[11px]">
                    {new Date(p.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
              {purchases.length === 0 && (
                <tr>
                  <td colSpan="8" className="p-6 text-center text-slate-400">
                    No purchase records logged yet.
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

export default Purchases;
