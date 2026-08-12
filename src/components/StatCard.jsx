import React from 'react';

export const StatCard = ({ title, value, icon: Icon, color = 'slate', onClick, clickHint }) => {
  const colorStyles = {
    blue: 'border-l-blue-600 text-blue-900',
    emerald: 'border-l-emerald-600 text-emerald-900 hover:border-emerald-700',
    amber: 'border-l-amber-600 text-amber-900',
    rose: 'border-l-rose-600 text-rose-900',
    purple: 'border-l-purple-600 text-purple-900',
    slate: 'border-l-slate-700 text-slate-900'
  };

  const styleClass = colorStyles[color] || colorStyles.slate;

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`bg-white p-4 lg:p-5 rounded-lg border border-slate-200 border-l-4 ${styleClass} transition shadow-xs ${
        onClick ? 'cursor-pointer hover:shadow-md focus:outline-none focus:ring-2 focus:ring-slate-400' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-slate-500 text-[11px] font-bold uppercase tracking-wider mb-1">{title}</h3>
          <p className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">{value}</p>
          {clickHint && (
            <span className="text-[11px] font-semibold text-emerald-700 block mt-1.5 underline">
              {clickHint}
            </span>
          )}
        </div>
        {Icon && <Icon className="w-5 h-5 lg:w-6 lg:h-6 text-slate-400 opacity-60" />}
      </div>
    </div>
  );
};

export default StatCard;
