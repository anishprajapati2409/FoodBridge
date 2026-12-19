import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RequireRole from './components/RequireRole.jsx';
import Landing from './pages/Landing.jsx';
import RoleSelect from './pages/RoleSelect.jsx';
import DonorDashboard from './pages/DonorDashboard.jsx';
import DonationForm from './pages/DonationForm.jsx';
import MyDonations from './pages/MyDonations.jsx';
import AvailableDonations from './pages/AvailableDonations.jsx';
import DonationDetails from './pages/DonationDetails.jsx';
import MyRequests from './pages/MyRequests.jsx';
import AdminOverview from './pages/AdminOverview.jsx';

const DONOR = ['donor'];
const RECEIVER = ['receiver', 'volunteer'];

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/role" element={<RoleSelect />} />

      <Route element={<RequireRole><Layout /></RequireRole>}>
        <Route path="/donor" element={<RequireRole roles={DONOR}><DonorDashboard /></RequireRole>} />
        <Route path="/donor/donations" element={<RequireRole roles={DONOR}><MyDonations /></RequireRole>} />
        <Route path="/donor/donations/new" element={<RequireRole roles={DONOR}><DonationForm /></RequireRole>} />
        <Route path="/donor/donations/:id/edit" element={<RequireRole roles={DONOR}><DonationForm /></RequireRole>} />

        <Route path="/receiver" element={<RequireRole roles={RECEIVER}><AvailableDonations /></RequireRole>} />
        <Route path="/receiver/requests" element={<RequireRole roles={RECEIVER}><MyRequests /></RequireRole>} />

        <Route path="/donations/:id" element={<DonationDetails />} />
        <Route path="/admin" element={<RequireRole roles={['admin']}><AdminOverview /></RequireRole>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
