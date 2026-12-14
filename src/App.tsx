import { type ReactNode } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { useAuth } from './lib/authContext';
import AppLayout from './layouts/AppLayout';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import SetoranListPage from './pages/SetoranListPage';
import SetoranFormPage from './pages/SetoranFormPage';
import SetoranDetailPage from './pages/SetoranDetailPage';
import MasterDataPage from './pages/MasterDataPage';

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        className="flex min-h-screen items-center justify-center bg-canvas px-4 text-sm font-medium text-ink-secondary"
      >
        Memeriksa sesi akun...
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="setoran" element={<SetoranListPage />} />
        <Route path="setoran/baru" element={<SetoranFormPage />} />
        <Route path="setoran/:id" element={<SetoranDetailPage />} />
        <Route path="setoran/:id/edit" element={<SetoranFormPage />} />
        <Route path="master" element={<MasterDataPage />} />
        <Route
          path="*"
          element={
            <div className="space-y-3 py-12 text-center">
              <h1 className="font-display text-xl font-semibold text-ink">
                Halaman tidak ditemukan
              </h1>
              <Link to="/" className="text-sm font-medium text-moss-text hover:underline">
                Kembali ke Dashboard
              </Link>
            </div>
          }
        />
      </Route>
    </Routes>
  );
}
