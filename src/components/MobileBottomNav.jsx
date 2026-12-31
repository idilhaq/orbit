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
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-md pb-[env(safe-area-inset-bottom)] transition-colors"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="grid grid-cols-4 items-center px-2 py-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className="relative flex flex-col items-center justify-center gap-0.5 py-2 transition cursor-pointer"
              style={{ color: active ? 'var(--ink)' : 'var(--ink-muted)' }}
            >
              {active && (
                <span
                  className="absolute top-0 w-7 h-[2px]"
                  style={{ backgroundColor: 'var(--ink)' }}
                />
              )}
              <div className="relative">
                <Icon className="w-[18px] h-[18px]" />
                {item.badge && (
                  <span
                    className="absolute -top-1 -right-2 h-3.5 min-w-[14px] px-1 rounded-full text-[9px] font-mono-tech font-semibold flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--alert)',
                      color: '#FAF8F2',
                    }}
                  >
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
          className="flex flex-col items-center justify-center gap-0.5 py-2 transition cursor-pointer"
          style={{ color: 'var(--ink)' }}
        >
          <div
            className="h-5 w-5 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: 'var(--ink)',
              color: 'var(--bg-surface)',
            }}
          >
            <Plus className="w-3 h-3 stroke-[2.5]" />
          </div>
          <span className="text-[11px] font-medium">New</span>
        </button>
      </div>
    </nav>
  );
}
