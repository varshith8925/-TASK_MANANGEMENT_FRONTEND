const CARDS = [
    { key: 'total', label: 'Total tasks', accent: 'text-slate-900' },
    { key: 'completed', label: 'Completed', accent: 'text-emerald-600' },
    { key: 'pending', label: 'Pending', accent: 'text-amber-600' },
    { key: 'inProgress', label: 'In progress', accent: 'text-blue-600' },
    { key: 'overdue', label: 'Overdue', accent: 'text-red-600' },
  ];
  
  export default function StatsCards({ totals }) {
    const percentage = totals.completionPercentage ?? 0;
  
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {CARDS.map((card) => (
            <div key={card.key} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{card.label}</p>
              <p className={`mt-1 text-3xl font-bold ${card.accent}`}>{totals[card.key] ?? 0}</p>
            </div>
          ))}
        </div>
  
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-baseline justify-between">
            <p className="text-sm font-medium text-slate-700">Overall completion</p>
            <p className="text-2xl font-bold text-slate-900">{percentage}%</p>
          </div>
          <div
            className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall completion"
          >
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${percentage}%` }} />
          </div>
        </div>
      </div>
    );
  }
  