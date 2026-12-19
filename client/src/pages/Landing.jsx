import { Link } from 'react-router-dom';
import { ArrowRight, Building2, HeartHandshake, Leaf, PackagePlus, Recycle, Search, Truck, Users, CheckCircle2, Timer } from 'lucide-react';

const steps = [
  { icon: PackagePlus, title: 'Donor lists surplus food', text: 'Add what is left, how much, and when it must be eaten by.' },
  { icon: Search, title: 'Receiver finds and requests', text: 'NGOs and volunteers browse, filter and request the quantity they can collect.' },
  { icon: HeartHandshake, title: 'Donor accepts or rejects', text: 'The donor decides, and the available quantity updates safely.' },
  { icon: Truck, title: 'Pickup and confirmation', text: 'Both sides confirm the handover and the donation is marked Completed.' },
];
const benefits = [
  { icon: Recycle, title: 'Less food in the bin', text: 'Edible food goes to people instead of landfill.' },
  { icon: Timer, title: 'Time-aware', text: 'Best-before times are enforced. Expired food cannot be requested.' },
  { icon: CheckCircle2, title: 'No double booking', text: 'Quantity checks and duplicate-request blocks keep pickups fair.' },
  { icon: Users, title: 'For everyone involved', text: 'Restaurants, hostels, event teams, individuals, NGOs and volunteers.' },
];

export default function Landing() {
  return (
    <>
      <div style={{ background: 'var(--bg)' }}>
        <nav className="landing-nav" aria-label="Top">
          <span className="brand"><span className="logo"><Leaf size={20} color="#fff" /></span> FoodBridge</span>
          <Link className="btn outline sm" to="/role">Try the demo</Link>
        </nav>
      </div>

      <header className="hero">
        <div className="hero-inner">
          <div>
            <h1>Surplus food should reach a plate, not a bin.</h1>
            <p>
              FoodBridge connects restaurants, hotels, hostels, event organisers and individuals with NGOs and volunteers who
              can collect edible food before it goes to waste.
            </p>
            <div className="row" style={{ marginTop: '1.2rem' }}>
              <Link className="btn light" to="/role">Get started <ArrowRight size={16} /></Link>
              <a className="btn outline" href="#how">How it works</a>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="pill"><span className="e">🍛</span><div><strong>Veg biryani, 20 plates</strong><div className="muted small">Best before tonight, 10 pm</div></div></div>
            <div className="pill"><span className="e">🥖</span><div><strong>Bakery bread, 12 packets</strong><div className="muted small">Collect before closing</div></div></div>
            <div className="pill"><span className="e">🥦</span><div><strong>Vegetables, 15 kg</strong><div className="muted small">Request, accept, collect</div></div></div>
            <div className="small" style={{ color: '#bbf7d0' }}>Illustration only. Real listings appear after donors add them.</div>
          </div>
        </div>
      </header>

      <section className="section">
        <h2>The problem and our approach</h2>
        <p className="lead">
          The UN Food and Agriculture Organization estimates that roughly one third of food produced for people is lost or wasted,
          while many people go without enough to eat. Good food is often thrown away because donors and NGOs cannot coordinate quickly.
        </p>
        <div className="grid cols-2">
          <div className="card"><h3>The problem</h3><p className="muted">Surplus food spoils within hours. Donors do not know who needs it, and NGOs do not know what is available.</p></div>
          <div className="card"><h3>The solution</h3><p className="muted">One place to list food with a clear expiry time, request exact quantities, and track every step until collection.</p></div>
        </div>
      </section>

      <section className="section narrow-top" id="how">
        <h2>How it works</h2>
        <div className="steps" style={{ marginTop: '1rem' }}>
          {steps.map(({ icon: Icon, title, text }) => (
            <div className="card step" key={title}>
              <div className="icon"><Icon size={22} /></div>
              <h3>{title}</h3><p className="muted" style={{ margin: 0 }}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section narrow-top">
        <h2>Why FoodBridge</h2>
        <div className="steps" style={{ marginTop: '1rem' }}>
          {benefits.map(({ icon: Icon, title, text }) => (
            <div className="card step" key={title}>
              <div className="icon"><Icon size={22} /></div>
              <h3>{title}</h3><p className="muted" style={{ margin: 0 }}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section narrow-top">
        <div className="cta">
          <h2>Ready to share food or find food?</h2>
          <p style={{ color: '#dcfce7' }}>Pick a demo role and try the full flow in a few minutes.</p>
          <Link className="btn light" to="/role"><Building2 size={16} /> Choose a demo role</Link>
        </div>
      </section>

      <footer className="footer">
        <p style={{ margin: 0 }}>FoodBridge is a demo project built for an internship assessment. Roles are selected without login and NGOs are not verified.</p>
      </footer>
    </>
  );
}
