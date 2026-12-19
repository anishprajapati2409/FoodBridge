import { Link } from 'react-router-dom';
import { Clock, MapPin, User } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { CATEGORY_EMOJI, formatDateTime, timeLeft } from '../utils/format.js';

export default function DonationCard({ donation: d, children }) {
  return (
    <article className="card donation-card">
      <div className="top">
        <div className="emoji" aria-hidden="true">{CATEGORY_EMOJI[d.category] || '🍽️'}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="row between">
            <h3>{d.foodName}</h3>
            <StatusBadge status={d.status} />
          </div>
          <div className="muted small">{d.category}</div>
        </div>
      </div>
      <p style={{ margin: 0 }}>
        <strong>{d.availableQuantity}</strong> of {d.totalQuantity} {d.unit} available
      </p>
      <div className="meta">
        <div><MapPin size={15} /> {d.pickupAddress}</div>
        <div><Clock size={15} /> Best before {formatDateTime(d.bestBefore)} ({timeLeft(d.bestBefore)})</div>
        <div><User size={15} /> {d.donorName}</div>
      </div>
      <div className="card-actions">
        <Link className="btn outline sm" to={`/donations/${d._id}`}>View details</Link>
        {children}
      </div>
    </article>
  );
}
