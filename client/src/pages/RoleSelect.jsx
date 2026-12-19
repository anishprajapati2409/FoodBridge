import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Building2, HeartHandshake, ShieldCheck, Truck } from 'lucide-react';
import { useDemoUser, homeForRole } from '../context/DemoUserContext.jsx';

const ROLES = [
  { role: 'donor', title: 'Donor', icon: Building2, text: 'Restaurant, hotel, hostel, event organiser or individual with surplus food.', id: 'donor-1', name: 'Demo Donor' },
  { role: 'receiver', title: 'Receiver / NGO', icon: HeartHandshake, text: 'Browse available food and request what you can collect.', id: 'receiver-1', name: 'Demo NGO' },
  { role: 'volunteer', title: 'Volunteer', icon: Truck, text: 'Uses the same workflow as a receiver in this MVP.', id: 'volunteer-1', name: 'Demo Volunteer' },
  { role: 'admin', title: 'Admin', icon: ShieldCheck, text: 'Monitor all donations and requests.', id: 'admin-1', name: 'Demo Admin' },
];

export default function RoleSelect() {
  const { signIn } = useDemoUser();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(ROLES[0]);
  const [name, setName] = useState(ROLES[0].name);
  const [id, setId] = useState(ROLES[0].id);
  const [error, setError] = useState('');

  const pick = (r) => { setSelected(r); setName(r.name); setId(r.id); setError(''); };

  const start = (e) => {
    e.preventDefault();
    const cleanId = id.trim().replace(/\s+/g, '-');
    if (!name.trim() || !cleanId) return setError('Enter a name and a demo ID.');
    signIn({ role: selected.role, name: name.trim(), id: cleanId });
    navigate(homeForRole(selected.role));
  };

  return (
    <div className="role-page">
      <Link to="/" className="small"><ArrowLeft size={14} /> Back to home</Link>
      <h1 style={{ marginTop: '.75rem' }}>Choose a demo role</h1>
      <div className="alert info"><AlertTriangle size={18} /><div><strong>Demo only.</strong> There is no password or verification. Your choice is stored in this browser and sent with each request. Real authentication is listed as future work.</div></div>

      <div className="role-grid" role="radiogroup" aria-label="Role">
        {ROLES.map((r) => (
          <button key={r.role} type="button" role="radio" aria-checked={selected.role === r.role}
            className={`role-card ${selected.role === r.role ? 'selected' : ''}`} onClick={() => pick(r)}>
            <r.icon className="icon" size={26} />
            <strong>{r.title}</strong>
            <span className="muted small">{r.text}</span>
          </button>
        ))}
      </div>

      <form className="card" onSubmit={start}>
        <div className="form-grid">
          <div className="field"><label htmlFor="name">Display name</label><input id="name" className="input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></div>
          <div className="field">
            <label htmlFor="uid">Demo user ID</label>
            <input id="uid" className="input" value={id} maxLength={60} onChange={(e) => setId(e.target.value)} />
            <div className="muted small">Use a different ID (for example receiver-2) to act as another user.</div>
          </div>
        </div>
        {error && <div className="err" style={{ color: 'var(--red)', marginBottom: '.7rem' }}>{error}</div>}
        <button className="btn" type="submit">Continue as {selected.title}</button>
      </form>
    </div>
  );
}
