import { ClipboardList } from 'lucide-react';
import { requestApi } from '../services/api.js';
import { useAction, useFetch } from '../hooks/hooks.js';
import Alert from '../components/Alert.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import RequestItem from '../components/RequestItem.jsx';
import { Link } from 'react-router-dom';

export default function MyRequests() {
  const { data, loading, error, reload } = useFetch(() => requestApi.mine(), []);
  const { busy, notice, run } = useAction();

  const onAction = (type, r) => {
    const map = {
      cancel: [() => requestApi.cancel(r._id), 'Request cancelled'],
      confirm: [() => requestApi.confirm(r._id), 'Your confirmation is saved'],
    };
    run(`${type}-${r._id}`, map[type][0], map[type][1], reload);
  };

  return (
    <>
      <div className="page-head"><div><h1>My requests</h1><p className="muted">Track each request from pending to completed.</p></div></div>
      <Alert type={notice?.type}>{notice?.text}</Alert>
      {loading && !data ? <Loader text="Loading your requests…" /> : error ? (
        <><Alert type="error">{error}</Alert><button className="btn outline" onClick={reload}>Try again</button></>
      ) : data?.length ? (
        <div className="card">{data.map((r) => <RequestItem key={r._id} request={r} viewer="receiver" onAction={onAction} busy={busy} showDonationLink />)}</div>
      ) : (
        <EmptyState icon={ClipboardList} title="You have not made any requests" text="Find available food and send your first request."
          action={<Link className="btn" to="/receiver">Find food</Link>} />
      )}
    </>
  );
}
