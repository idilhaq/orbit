import React from 'react';
import { Compass, TrendingUp, Archive, Plus } from 'lucide-react';

export default function MobileBottomNav({
  activeView,
  onChangeView,
  onCreateNew,
  driftingCount,
}) {
  const items = [
    {
      id: 'observatory',
      label: 'Observatory',
      icon: Compass,
      badge: driftingCount > 0 ? driftingCount : null,
    },
    { id: 'horizon', label: 'Horizon', icon: TrendingUp },
    { id: 'vault', label: 'Vault', icon: Archive },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-900/10 dark:border-slate-800/90 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] transition-colors"
      style={{ backgroundColor: 'var(--bg-header)' }}
    >
      <div className="grid grid-cols-4 items-center px-2 py-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl transition cursor-pointer ${
                active
                  ? 'text-amber-700 bg-amber-500/12 dark:text-amber-300 dark:bg-amber-400/10'
                  : 'text-slate-500 dark:text-slate-400 active:text-slate-900 dark:active:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.badge && (
                  <span className="absolute -top-1 -right-2 h-4 min-w-[16px] px-1 rounded-full bg-rose-600 dark:bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium">{item.label}</span>
            </button>
          );
        })}

        <button
          onClick={onCreateNew}
          className="flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl active:bg-amber-500/10 transition cursor-pointer"
        >
          <div className="h-5 w-5 rounded-full bg-amber-500 dark:bg-amber-400 text-slate-950 flex items-center justify-center">
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>
          <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-200">
            New Orbit
          </span>
        </button>
      </div>
    </nav>
  );
}
