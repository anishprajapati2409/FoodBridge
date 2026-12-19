import { CheckCircle2, ClipboardList, Hourglass, Package, Users, XCircle } from 'lucide-react';
import { donationApi, requestApi, statsApi } from '../services/api.js';
import { useFetch } from '../hooks/hooks.js';
import { formatDateTime } from '../utils/format.js';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Alert from '../components/Alert.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function AdminOverview() {
  const stats = useFetch(() => statsApi.admin(), []);
  const donations = useFetch(() => donationApi.list({}), []);
  const requests = useFetch(() => requestApi.all(), []);

  if (stats.loading && !stats.data) return <Loader text="Loading overview…" />;
  const s = stats.data;

  return (
    <>
      <div className="page-head"><div><h1>Admin overview</h1><p className="muted">Live numbers from the database. Read-only monitoring.</p></div></div>
      <Alert type="error">{stats.error}</Alert>
      {s && (
        <div className="grid stats">
          <StatCard icon={Package} label="Total donations" value={s.totalDonations} />
          <StatCard icon={Hourglass} label="Available now" value={s.donationsByStatus.Available} />
          <StatCard icon={CheckCircle2} label="Completed donations" value={s.donationsByStatus.Completed} />
          <StatCard icon={XCircle} label="Expired donations" value={s.donationsByStatus.Expired} tone="red" />
          <StatCard icon={ClipboardList} label="Total requests" value={s.totalRequests} tone="orange" />
          <StatCard icon={Hourglass} label="Pending requests" value={s.requestsByStatus.Pending} tone="orange" />
          <StatCard icon={Users} label="Donors / receivers" value={`${s.activeDonors} / ${s.activeReceivers}`} tone="blue" />
        </div>
      )}

      <h2 style={{ margin: '1.75rem 0 .75rem' }}>All donations</h2>
      {donations.loading && !donations.data ? <Loader /> : donations.error ? <Alert type="error">{donations.error}</Alert> : donations.data?.length ? (
        <div className="card table-wrap"><table>
          <thead><tr><th>Food</th><th>Donor</th><th>Left / total</th><th>Best before</th><th>Status</th></tr></thead>
          <tbody>{donations.data.map((d) => (
            <tr key={d._id}><td><Link to={`/donations/${d._id}`}>{d.foodName}</Link></td><td>{d.donorName}</td>
              <td>{d.availableQuantity} / {d.totalQuantity} {d.unit}</td><td>{formatDateTime(d.bestBefore)}</td><td><StatusBadge status={d.status} /></td></tr>
          ))}</tbody></table></div>
      ) : <EmptyState icon={Package} title="No donations yet" text="Donations will be listed here once donors add them." />}

      <h2 style={{ margin: '1.75rem 0 .75rem' }}>All requests</h2>
      {requests.loading && !requests.data ? <Loader /> : requests.error ? <Alert type="error">{requests.error}</Alert> : requests.data?.length ? (
        <div className="card table-wrap"><table>
          <thead><tr><th>Food</th><th>Receiver</th><th>Quantity</th><th>Requested</th><th>Status</th></tr></thead>
          <tbody>{requests.data.map((r) => (
            <tr key={r._id}><td>{r.donation?.foodName || 'Deleted donation'}</td><td>{r.receiverName}</td>
              <td>{r.requestedQuantity} {r.donation?.unit}</td><td>{formatDateTime(r.createdAt)}</td><td><StatusBadge status={r.status} /></td></tr>
          ))}</tbody></table></div>
      ) : <EmptyState icon={ClipboardList} title="No requests yet" text="Requests will be listed here once receivers send them." />}
    </>
  );
}
