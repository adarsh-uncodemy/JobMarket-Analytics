import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Cities from './pages/Cities.jsx';
import Skills from './pages/Skills.jsx';
import Salary from './pages/Salary.jsx';
import Reports from './pages/Reports.jsx';
import Settings from './pages/Settings.jsx';
import Jobs from './pages/Jobs.jsx';
import CheckMarket from './pages/CheckMarket.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/cities" element={<Cities />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/salary" element={<Salary />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/check-market" element={<CheckMarket />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
