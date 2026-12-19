import { useState } from 'react';
import { Search, Soup } from 'lucide-react';
import { donationApi } from '../services/api.js';
import { useDebounce, useFetch } from '../hooks/hooks.js';
import { CATEGORIES, DONATION_STATUSES } from '../utils/format.js';
import DonationCard from '../components/DonationCard.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function AvailableDonations() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('open');
  const q = useDebounce(search);
  const { data, loading, error, reload } = useFetch(() => donationApi.list({ search: q, category, status }), [q, category, status]);
  const filtered = q || category || status !== 'open';

  return (
    <>
      <div className="page-head"><div><h1>Available food</h1><p className="muted">Browse surplus food near you and send a request.</p></div></div>
      <div className="filters">
        <div className="search-wrap"><Search size={16} /><input className="input" placeholder="Search food or area" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search donations" /></div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="open">Open for requests</option>
          {DONATION_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {loading && !data ? <Loader text="Finding donations…" /> : error ? (
        <><Alert type="error">{error}</Alert><button className="btn outline" onClick={reload}>Try again</button></>
      ) : data?.length ? (
        <div className="grid cols-2">{data.map((d) => <DonationCard key={d._id} donation={d} />)}</div>
      ) : (
        <EmptyState icon={Soup} title={filtered ? 'No donations match your filters' : 'No food is available right now'}
          text={filtered ? 'Try a different search, category or status.' : 'New donations appear here as soon as donors add them.'} />
      )}
    </>
  );
}
