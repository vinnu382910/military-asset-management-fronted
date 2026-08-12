import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const NetMoveModal = ({ metrics, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!metrics) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="net-move-title"
    >
      <div
        className="bg-white rounded-xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
          <h2 id="net-move-title" className="text-xs font-bold uppercase tracking-wider">
            Net Movement Breakdown
          </h2>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white transition p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-400"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs text-slate-700">
          <p className="text-slate-500">
            Net Movement reflects the total physical stock added or removed:
            <br />
            <span className="font-semibold text-slate-800">
              Net Movement = Purchases + Transfers In - Transfers Out
            </span>
          </p>

          <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200 font-medium">
            <div className="flex justify-between items-center py-1">
              <span>Purchases (+)</span>
              <span className="font-bold text-blue-700">+{metrics.purchases}</span>
            </div>

            <div className="flex justify-between items-center py-1">
              <span>Transfers In (+)</span>
              <span className="font-bold text-emerald-700">+{metrics.transfersIn}</span>
            </div>

            <div className="flex justify-between items-center py-1">
              <span>Transfers Out (-)</span>
              <span className="font-bold text-rose-700">-{metrics.transfersOut}</span>
            </div>

            <hr className="border-slate-200" />

            <div className="flex justify-between items-center font-bold text-sm text-slate-900 pt-1">
              <span>Total Net Movement:</span>
              <span className={metrics.netMovement >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                {metrics.netMovement >= 0 ? `+${metrics.netMovement}` : metrics.netMovement}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg transition text-xs shadow-xs focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            Close Modal
          </button>
        </div>
      </div>
    </div>
  );
};

export default NetMoveModal;
