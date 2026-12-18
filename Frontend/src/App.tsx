import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import Home from './pages/Home';
import Booking from './pages/Booking';
import Login from './pages/Login';
import ServiceDetail from './pages/ServiceDetail';
import AdminDashboard from './pages/admin/Dashboard';
import Appointments from './pages/admin/Appointments';
import CalendarPage from './pages/admin/Calendar';
import Customers from './pages/admin/Customers';
import ServicesAdmin from './pages/admin/Services';
import Enquiries from './pages/admin/Enquiries';

const Protected = () => useAuth().token ? <Outlet /> : <Navigate to="/admin/login" replace />;

export default function App() {
  return <Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/book" element={<Booking />} />
      <Route path="/services/:slug" element={<ServiceDetail />} />
    </Route>
    <Route path="/admin/login" element={<Login />} />
    <Route element={<Protected />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="customers" element={<Customers />} />
        <Route path="services" element={<ServicesAdmin />} />
        <Route path="enquiries" element={<Enquiries />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
