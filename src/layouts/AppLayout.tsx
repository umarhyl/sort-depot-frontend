import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { getActiveRole, ROLE_STORAGE_KEY } from '../lib/api';
import type { ActorRole, AppOutletContext } from '../types/domain';

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
  pengurusOnly?: boolean;
}

const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/setoran', label: 'Daftar Setoran' },
  { to: '/setoran/baru', label: 'Ajukan Setoran' },
  { to: '/master', label: 'Master & Kapasitas', pengurusOnly: true },
];

const roles: ActorRole[] = ['WARGA', 'PENGURUS'];

export default function AppLayout() {
  const [role, setRole] = useState<ActorRole>(getActiveRole);

  useEffect(() => {
    localStorage.setItem(ROLE_STORAGE_KEY, role);
  }, [role]);

  const visibleNav = navItems.filter((item) => !item.pengurusOnly || role === 'PENGURUS');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="flex flex-wrap items-center gap-6">
            <span className="text-lg font-bold tracking-tight text-emerald-700">Sort Depot</span>
            <nav className="flex flex-wrap items-center gap-1">
              {visibleNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-1.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium">
            {roles.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setRole(option)}
                className={`rounded-md px-2.5 py-1 transition ${
                  role === option
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option === 'WARGA' ? 'Mode Warga' : 'Mode Pengurus'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet context={{ role, setRole } satisfies AppOutletContext} />
      </main>
    </div>
  );
}
