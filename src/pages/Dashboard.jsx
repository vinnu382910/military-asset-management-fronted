import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import NetMoveModal from '../components/NetMoveModal';

export const Dashboard = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState({
    openingBalance: 0,
    purchases: 0,
    transfersIn: 0,
    transfersOut: 0,
    netMovement: 0,
    assigned: 0,
    expended: 0,
    closingBalance: 0
  });

  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [selectedBase, setSelectedBase] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showNetModal, setShowNetModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Auto-set base context if user is Base Commander
  useEffect(() => {
    if (user?.role === 'BASE_COMMANDER' && user?.baseId) {
      setSelectedBase(user.baseId.toString());
    }
  }, [user]);

  const fetchDropdowns = async () => {
    try {
      const [basesRes, eqRes] = await Promise.all([
        api.get('/dashboard/bases'),
        api.get('/dashboard/equipment-types')
      ]);
      setBases(basesRes.data);
      setEquipmentTypes(eqRes.data);
    } catch (err) {
      console.error('Failed to load filter options:', err);
    }
  };

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedBase) params.baseId = selectedBase;
      if (selectedEquipment) params.equipmentTypeId = selectedEquipment;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await api.get('/dashboard/metrics', { params });
      setMetrics(res.data);
    } catch (err) {
      console.error('Failed to fetch metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDropdowns();
  }, []);

  useEffect(() => {
    fetchMetrics();
  }, [selectedBase, selectedEquipment, startDate, endDate]);

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Inventory Dashboard</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {user?.role === 'BASE_COMMANDER'
              ? `Scoped to Base #${user.baseId}`
              : 'Global inventory view across military bases'}
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Base Selector */}
          <select
            value={selectedBase}
            disabled={user?.role === 'BASE_COMMANDER'}
            onChange={(e) => setSelectedBase(e.target.value)}
            className="bg-slate-50 border border-slate-300 text-xs rounded-lg px-3 py-2 text-slate-800 font-semibold disabled:bg-slate-100"
          >
            <option value="">All Bases (Global View)</option>
            {bases.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          {/* Equipment Category Selector */}
          <select
            value={selectedEquipment}
            onChange={(e) => setSelectedEquipment(e.target.value)}
            className="bg-slate-50 border border-slate-300 text-xs rounded-lg px-3 py-2 text-slate-800 font-semibold"
          >
            <option value="">All Equipment Types</option>
            {equipmentTypes.map((eq) => (
              <option key={eq.id} value={eq.id}>
                [{eq.category}] {eq.name}
              </option>
            ))}
          </select>

          {/* Date Filter: From */}
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            title="Start Date Filter"
            className="bg-slate-50 border border-slate-300 text-xs rounded-lg px-2.5 py-1.5 text-slate-800 font-medium"
          />

          {/* Date Filter: To */}
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            title="End Date Filter"
            className="bg-slate-50 border border-slate-300 text-xs rounded-lg px-2.5 py-1.5 text-slate-800 font-medium"
          />

          <button
            onClick={fetchMetrics}
            className="px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          title="Opening Balance"
          value={metrics.openingBalance}
          color="blue"
        />

        <StatCard
          title="Net Movement"
          value={metrics.netMovement >= 0 ? `+${metrics.netMovement}` : metrics.netMovement}
          color="emerald"
          onClick={() => setShowNetModal(true)}
          clickHint="Click for Breakdown"
        />

        <StatCard
          title="Assigned to Personnel"
          value={metrics.assigned}
          color="amber"
        />

        <StatCard
          title="Expended / Consumed"
          value={metrics.expended}
          color="rose"
        />

        <StatCard
          title="Closing Balance"
          value={metrics.closingBalance}
          color="purple"
        />
      </div>

      {/* Inventory Mathematical Equation Summary Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Mathematical Inventory Calculation Engine
        </h3>
        <div className="bg-slate-50 p-4 rounded-lg font-mono text-xs text-slate-800 space-y-2 border border-slate-200">
          <p>
            <strong className="text-purple-700">Closing Balance</strong> = Opening Balance ({metrics.openingBalance}) + Net Movement ({metrics.netMovement}) - Assigned ({metrics.assigned}) - Expended ({metrics.expended})
          </p>
          <p className="text-emerald-700 font-bold text-sm">
            = {metrics.closingBalance} Units
          </p>
          <hr className="border-slate-200 my-2" />
          <p className="text-slate-600 text-xs">
            <strong className="text-emerald-700">Net Movement</strong> = Purchases ({metrics.purchases}) + Transfers In ({metrics.transfersIn}) - Transfers Out ({metrics.transfersOut}) = {metrics.netMovement} Units
          </p>
        </div>
      </div>

      {/* Net Movement Detail Modal */}
      {showNetModal && (
        <NetMoveModal
          metrics={metrics}
          onClose={() => setShowNetModal(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
