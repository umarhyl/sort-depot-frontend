import { Routes, Route, Link } from 'react-router';
import AppLayout from './layouts/AppLayout';
import DashboardPage from './pages/DashboardPage';
import SetoranListPage from './pages/SetoranListPage';
import SetoranFormPage from './pages/SetoranFormPage';
import SetoranDetailPage from './pages/SetoranDetailPage';
import MasterDataPage from './pages/MasterDataPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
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
              <h1 className="text-xl font-semibold text-slate-900">Halaman tidak ditemukan</h1>
              <Link to="/" className="text-sm font-medium text-emerald-700 hover:underline">
                Kembali ke Dashboard
              </Link>
            </div>
          }
        />
      </Route>
    </Routes>
  );
}
