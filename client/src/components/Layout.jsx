import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, PlusCircle, ListChecks, Search, ClipboardList, ShieldCheck, Leaf, LogOut, AlertTriangle,
} from 'lucide-react';
import { useDemoUser } from '../context/DemoUserContext.jsx';

const NAV = {
  donor: [
    { to: '/donor', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/donor/donations', label: 'My donations', icon: ListChecks, end: true },
    { to: '/donor/donations/new', label: 'Add donation', icon: PlusCircle },
  ],
  receiver: [
    { to: '/receiver', label: 'Find food', icon: Search, end: true },
    { to: '/receiver/requests', label: 'My requests', icon: ClipboardList },
  ],
  admin: [{ to: '/admin', label: 'Overview', icon: ShieldCheck }],
};
NAV.volunteer = NAV.receiver;

export default function Layout() {
  const { user, signOut } = useDemoUser();
  const navigate = useNavigate();
  const links = NAV[user.role];
  const switchRole = () => { signOut(); navigate('/role'); };

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <Link to="/" className="brand"><span className="logo"><Leaf size={20} /></span> FoodBridge</Link>
        <nav className="nav-links">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}><Icon size={18} /> {label}</NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="user-chip">
            <strong>{user.name}</strong>
            <span className="small">{user.role} · ID {user.id}</span>
          </div>
          <button className="btn light sm" onClick={switchRole}><LogOut size={15} /> Switch role</button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <Link to="/" className="brand" style={{ fontSize: '1.05rem' }}><span className="logo"><Leaf size={16} /></span> FoodBridge</Link>
          <button className="btn light sm" onClick={switchRole}><LogOut size={14} /> Switch</button>
        </header>
        <div className="demo-banner" role="note">
          <AlertTriangle size={15} />
          <span><strong>Demo mode:</strong> you picked the role “{user.role}” without logging in. This is not secure authentication.</span>
        </div>
        <main className="page"><Outlet /></main>
        <nav className="bottom-nav" aria-label="Mobile navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}><Icon size={20} />{label}</NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
