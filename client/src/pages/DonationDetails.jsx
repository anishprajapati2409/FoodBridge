import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Phone, Inbox, Pencil, Trash2 } from 'lucide-react';
import { donationApi, requestApi } from '../services/api.js';
import { useAction, useFetch } from '../hooks/hooks.js';
import { useDemoUser } from '../context/DemoUserContext.jsx';
import { CATEGORY_EMOJI, formatDateTime, timeLeft } from '../utils/format.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Alert from '../components/Alert.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import RequestItem from '../components/RequestItem.jsx';

export default function DonationDetails() {
  const { id } = useParams();
  const { user } = useDemoUser();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(() => donationApi.get(id), [id]);
  const { busy, notice, run } = useAction();
  const [form, setForm] = useState({ requestedQuantity: '', message: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  if (loading && !data) return <Loader text="Loading donation…" />;
  if (error && !data) return <><Alert type="error">{error}</Alert><button className="btn outline" onClick={() => navigate(-1)}>Go back</button></>;

  const { donation: d, requests, myRequest, isOwner } = data;
  const isReceiver = ['receiver', 'volunteer'].includes(user.role);
  const expired = d.status === 'Expired' || new Date(d.bestBefore) <= Date.now();
  const hasActive = myRequest && ['Pending', 'Accepted', 'Collected'].includes(myRequest.status);
  const canRequest = isReceiver && !isOwner && !expired && d.availableQuantity > 0 && !hasActive && ['Available', 'Requested', 'Accepted'].includes(d.status);

  const submitRequest = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    const qty = Number(form.requestedQuantity);
    if (!Number.isInteger(qty) || qty <= 0) return setFieldErrors({ requestedQuantity: 'Enter a positive whole number' });
    if (qty > d.availableQuantity) return setFieldErrors({ requestedQuantity: `Only ${d.availableQuantity} ${d.unit} available` });
    await run('send', async () => {
      try { await requestApi.create(d._id, { requestedQuantity: qty, message: form.message }); }
      catch (err) { if (err.errors) setFieldErrors(err.errors); throw err; }
      setForm({ requestedQuantity: '', message: '' });
    }, 'Request sent. The donor will respond soon.', reload);
  };

  const onAction = (type, r) => {
    const map = {
      accept: [() => requestApi.accept(r._id), 'Request accepted'],
      reject: [() => requestApi.reject(r._id), 'Request rejected'],
      cancel: [() => requestApi.cancel(r._id), 'Request cancelled'],
      confirm: [() => requestApi.confirm(r._id), 'Your confirmation is saved'],
    };
    run(`${type}-${r._id}`, map[type][0], map[type][1], reload);
  };

  const remove = () => {
    if (!window.confirm(`Delete “${d.foodName}”? This cannot be undone.`)) return;
    run('delete', async () => { await donationApi.remove(d._id); navigate('/donor/donations', { state: { notice: 'Donation deleted.' } }); }, 'Deleted');
  };

  return (
    <>
      <button className="btn outline sm" onClick={() => navigate(-1)}><ArrowLeft size={14} /> Back</button>
      <div className="page-head" style={{ marginTop: '.75rem' }}>
        <div><h1>{CATEGORY_EMOJI[d.category]} {d.foodName}</h1><div className="row"><StatusBadge status={d.status} /><span className="muted small">{d.category}</span></div></div>
        {isOwner && !['Completed', 'Expired'].includes(d.status) && (
          <div className="row">
            <Link className="btn outline sm" to={`/donor/donations/${d._id}/edit`}><Pencil size={14} /> Edit</Link>
            <button className="btn danger sm" onClick={remove} disabled={!!busy}><Trash2 size={14} /> Delete</button>
          </div>
        )}
      </div>
      <Alert type="error">{error}</Alert>
      <Alert type={notice?.type}>{notice?.text}</Alert>

      <div className="detail-grid">
        <div className="card">
          <dl className="kv">
            <dt>Quantity left</dt><dd><strong>{d.availableQuantity}</strong> of {d.totalQuantity} {d.unit}</dd>
            <dt>Prepared</dt><dd>{formatDateTime(d.preparedAt)}</dd>
            <dt>Best before</dt><dd><Clock size={14} style={{ verticalAlign: '-2px' }} /> {formatDateTime(d.bestBefore)} ({timeLeft(d.bestBefore)})</dd>
            <dt>Pickup address</dt><dd><MapPin size={14} style={{ verticalAlign: '-2px' }} /> {d.pickupAddress}</dd>
            <dt>Donor</dt><dd>{d.donorName}</dd>
            <dt>Contact</dt><dd><Phone size={14} style={{ verticalAlign: '-2px' }} /> {d.donorContact}</dd>
            <dt>Description</dt><dd>{d.description || <span className="muted">No description</span>}</dd>
            <dt>Listed</dt><dd>{formatDateTime(d.createdAt)}</dd>
          </dl>
        </div>

        <div>
          {isOwner || user.role === 'admin' ? (
            <div className="card">
              <h2>Requests</h2>
              {requests.length ? requests.map((r) => (
                <RequestItem key={r._id} request={{ ...r, donation: d }} viewer={isOwner ? 'donor' : 'admin'} onAction={onAction} busy={busy} />
              )) : <EmptyState icon={Inbox} title="No requests yet" text="Requests from NGOs and volunteers will appear here." />}
            </div>
          ) : (
            <>
              {myRequest && (
                <div className="card" style={{ marginBottom: '1rem' }}>
                  <h2>Your request</h2>
                  <RequestItem request={{ ...myRequest, donation: d }} viewer="receiver" onAction={onAction} busy={busy} />
                </div>
              )}
              {canRequest && (
                <form className="card" onSubmit={submitRequest} noValidate>
                  <h2>Request this food</h2>
                  <div className="field">
                    <label htmlFor="qty">Quantity ({d.unit}), up to {d.availableQuantity}</label>
                    <input id="qty" type="number" min="1" max={d.availableQuantity} step="1" className="input" value={form.requestedQuantity} onChange={(e) => setForm({ ...form, requestedQuantity: e.target.value })} />
                    {fieldErrors.requestedQuantity && <div className="err" role="alert">{fieldErrors.requestedQuantity}</div>}
                  </div>
                  <div className="field">
                    <label htmlFor="msg">Message to the donor (optional)</label>
                    <textarea id="msg" rows={3} maxLength={300} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Who you are and when you can collect" />
                    {fieldErrors.message && <div className="err">{fieldErrors.message}</div>}
                  </div>
                  <button className="btn" type="submit" disabled={!!busy}>{busy === 'send' ? 'Sending…' : 'Send request'}</button>
                </form>
              )}
              {!canRequest && isReceiver && !isOwner && (
                <Alert type="info">
                  {expired ? 'This donation has expired, so it can no longer be requested.'
                    : hasActive ? 'You already have an active request for this donation.'
                    : d.availableQuantity <= 0 ? 'All of the quantity has been allocated.'
                    : `Requests are closed because this donation is ${d.status}.`}
                </Alert>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
