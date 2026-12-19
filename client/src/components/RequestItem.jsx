import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { formatDateTime } from '../utils/format.js';

/*
 * One request row. `viewer` decides which buttons appear:
 *  donor    -> Accept / Reject (Pending), Confirm handover (Accepted/Collected)
 *  receiver -> Cancel (Pending), Confirm collection (Accepted/Collected)
 * `onAction(type, request)` is handled by the page.
 */
export default function RequestItem({ request: r, viewer, onAction, busy, showDonationLink }) {
  const d = typeof r.donation === 'object' ? r.donation : null;
  const unit = d?.unit || '';
  const myConfirm = viewer === 'donor' ? r.donorConfirmed : r.receiverConfirmed;
  const otherConfirm = viewer === 'donor' ? r.receiverConfirmed : r.donorConfirmed;
  const canConfirm = ['Accepted', 'Collected'].includes(r.status) && !myConfirm;

  return (
    <div className="request-item">
      <div className="row between">
        <strong>
          {showDonationLink && d ? <Link to={`/donations/${d._id}`}>{d.foodName}</Link> : viewer === 'receiver' ? d?.foodName : r.receiverName}
        </strong>
        <StatusBadge status={r.status} />
      </div>
      <div className="muted small">
        {r.requestedQuantity} {unit} requested · {formatDateTime(r.createdAt)}
        {viewer === 'donor' && showDonationLink ? <> · by {r.receiverName}</> : null}
      </div>
      {r.message && <p style={{ margin: '.4rem 0 0' }}>“{r.message}”</p>}
      {['Accepted', 'Collected'].includes(r.status) && (
        <p className="small muted" style={{ margin: '.4rem 0 0' }}>
          {myConfirm ? 'You confirmed.' : 'Waiting for your confirmation.'} {otherConfirm ? 'The other side confirmed.' : 'The other side has not confirmed yet.'}
          {viewer === 'receiver' && d && <> Pickup: {d.pickupAddress} · Contact: {d.donorContact}</>}
        </p>
      )}
      <div className="card-actions">
        {viewer === 'donor' && r.status === 'Pending' && (
          <>
            <button className="btn sm" disabled={!!busy} onClick={() => onAction('accept', r)}>
              {busy === `accept-${r._id}` ? 'Accepting…' : 'Accept'}
            </button>
            <button className="btn danger sm" disabled={!!busy} onClick={() => onAction('reject', r)}>
              {busy === `reject-${r._id}` ? 'Rejecting…' : 'Reject'}
            </button>
          </>
        )}
        {viewer === 'receiver' && r.status === 'Pending' && (
          <button className="btn danger sm" disabled={!!busy} onClick={() => onAction('cancel', r)}>
            {busy === `cancel-${r._id}` ? 'Cancelling…' : 'Cancel request'}
          </button>
        )}
        {canConfirm && (
          <button className="btn sm" disabled={!!busy} onClick={() => onAction('confirm', r)}>
            {busy === `confirm-${r._id}` ? 'Saving…' : viewer === 'donor' ? 'Confirm handover' : 'Confirm collection'}
          </button>
        )}
      </div>
    </div>
  );
}
