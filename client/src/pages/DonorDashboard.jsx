import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Inbox, PackageCheck, PackagePlus, Package, Hourglass } from 'lucide-react';
import { requestApi, statsApi } from '../services/api.js';
import { useAction, useFetch } from '../hooks/hooks.js';
import { useDemoUser } from '../context/DemoUserContext.jsx';
import StatCard from '../components/StatCard.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import RequestItem from '../components/RequestItem.jsx';

export default function DonorDashboard() {
  const { user } = useDemoUser();
  const stats = useFetch(() => statsApi.donor(), []);
  const incoming = useFetch(() => requestApi.incoming({ status: 'Pending' }), []);
  const { busy, notice, run } = useAction();

  const refresh = () => Promise.all([stats.reload(), incoming.reload()]);
  const onAction = (type, r) => {
    const map = {
      accept: [() => requestApi.accept(r._id), 'Request accepted'],
      reject: [() => requestApi.reject(r._id), 'Request rejected'],
    };
    run(`${type}-${r._id}`, map[type][0], map[type][1], refresh);
  };

  if (stats.loading && !stats.data) return <Loader text="Loading your dashboard…" />;
  const s = stats.data;

  return (
    <>
      <div className="page-head">
        <div><h1>Hello, {user.name}</h1><p className="muted">Your donations at a glance.</p></div>
        <Link className="btn" to="/donor/donations/new"><PackagePlus size={17} /> Add donation</Link>
      </div>
      <Alert type="error">{stats.error}</Alert>
      <Alert type={notice?.type}>{notice?.text}</Alert>

      {s && (
        <div className="grid stats">
          <StatCard icon={Package} label="Total donations" value={s.total} />
          <StatCard icon={PackageCheck} label="Available" value={s.byStatus.Available} />
          <StatCard icon={Hourglass} label="Requested" value={s.byStatus.Requested} tone="orange" />
          <StatCard icon={CheckCircle2} label="Completed" value={s.byStatus.Completed} />
          <StatCard icon={Clock} label="Accepted, awaiting pickup" value={s.byStatus.Accepted} tone="blue" />
          <StatCard icon={Inbox} label="Pending requests" value={s.pendingRequests} tone="orange" />
        </div>
      )}

      <h2 style={{ margin: '1.75rem 0 .75rem' }}>Incoming requests</h2>
      {incoming.loading && !incoming.data ? <Loader /> : incoming.error ? <Alert type="error">{incoming.error}</Alert> :
        incoming.data?.length ? (
          <div className="card">
            {incoming.data.map((r) => <RequestItem key={r._id} request={r} viewer="donor" onAction={onAction} busy={busy} showDonationLink />)}
          </div>
        ) : (
          <EmptyState icon={Inbox} title="No pending requests" text="When an NGO or volunteer requests your food, it shows up here." />
        )}
    </>
  );
}
