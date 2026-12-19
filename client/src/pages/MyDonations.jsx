import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PackagePlus, Pencil, Search, Trash2, Package } from 'lucide-react';
import { donationApi } from '../services/api.js';
import { useAction, useDebounce, useFetch } from '../hooks/hooks.js';
import { DONATION_STATUSES } from '../utils/format.js';
import DonationCard from '../components/DonationCard.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function MyDonations() {
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const q = useDebounce(search);
  const { data, loading, error, reload } = useFetch(() => donationApi.mine({ search: q, status }), [q, status]);
  const { busy, notice, run } = useAction();

  const remove = (d) => {
    if (!window.confirm(`Delete “${d.foodName}”? This cannot be undone.`)) return;
    run(d._id, () => donationApi.remove(d._id), 'Donation deleted', reload);
  };

  const flash = location.state?.notice;

  return (
    <>
      <div className="page-head">
        <div><h1>My donations</h1><p className="muted">Edit, delete and track everything you have listed.</p></div>
        <Link className="btn" to="/donor/donations/new"><PackagePlus size={17} /> Add donation</Link>
      </div>
      {flash && !notice && <Alert type="success">{flash}</Alert>}
      <Alert type={notice?.type}>{notice?.text}</Alert>

      <div className="filters" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="search-wrap"><Search size={16} /><input className="input" placeholder="Search by food, address or note" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search donations" /></div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {DONATION_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {loading && !data ? <Loader text="Loading your donations…" /> : error ? <Alert type="error">{error}</Alert> :
        data?.length ? (
          <div className="grid cols-2">
            {data.map((d) => (
              <DonationCard key={d._id} donation={d}>
                {!['Completed', 'Expired'].includes(d.status) && <Link className="btn outline sm" to={`/donor/donations/${d._id}/edit`}><Pencil size={14} /> Edit</Link>}
                <button className="btn danger sm" disabled={busy === d._id} onClick={() => remove(d)}><Trash2 size={14} /> {busy === d._id ? 'Deleting…' : 'Delete'}</button>
              </DonationCard>
            ))}
          </div>
        ) : (
          <EmptyState icon={Package} title={q || status ? 'No donations match your filters' : 'You have not added any donations yet'}
            text={q || status ? 'Try clearing the search or status filter.' : 'Add your first donation so receivers can find it.'}
            action={!q && !status && <Link className="btn" to="/donor/donations/new">Add donation</Link>} />
        )}
    </>
  );
}
