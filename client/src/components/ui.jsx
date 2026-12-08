import { Link } from 'react-router-dom';

export const num = (n) => Number(n).toLocaleString('en-IN');
export const kfmt = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + 'K' : String(n));
export const inr = (n) => '₹' + Number(n).toFixed(1) + 'L';

export const Loader = () => <div className="loader">Loading data…</div>;
export const ErrorBox = ({ msg }) => <div className="errbox">{msg}</div>;

export const Card = ({ title, icon, to, children, className = '' }) => (
  <section className={`card ${className}`}>
    <div className="card-h">
      <h3>{icon}{title}</h3>
      {to && <Link to={to} className="viewall">View All →</Link>}
    </div>
    {children}
  </section>
);

export const Art = () => (
  <svg viewBox="0 0 230 112" className="art" aria-hidden="true">
    <rect x="72" y="6" width="92" height="64" rx="6" fill="#3b2fb8" />
    <rect x="78" y="12" width="80" height="48" rx="3" fill="#cfc4ff" />
    <rect x="90" y="27" width="56" height="20" rx="4" fill="#5b45e8" />
    <text x="118" y="41" fontSize="12" fontWeight="700" fill="#fff" textAnchor="middle">JOBS</text>
    <rect x="104" y="70" width="28" height="6" fill="#3b2fb8" />
    <rect x="92" y="76" width="52" height="5" rx="2" fill="#3b2fb8" />
    <rect x="160" y="62" width="52" height="40" rx="6" fill="#1d1b5e" />
    <rect x="178" y="54" width="16" height="10" rx="3" fill="none" stroke="#1d1b5e" strokeWidth="3" />
    <rect x="182" y="76" width="8" height="6" rx="1" fill="#cfc4ff" />
    <path d="M30 100 q-12-30 0-52 q8 22 0 52 M30 100 q16-24 24-36 q-5 24-24 36 M30 100 q-20-18-28-30 q12 4 28 30" fill="#2f9e5b" />
    <rect x="18" y="98" width="24" height="12" rx="3" fill="#ece8ff" />
  </svg>
);

export const PageHead = ({ icon, title, sub, art = true }) => (
  <div className="page-head">
    <div className="ph-icon">{icon}</div>
    <div><h1>{title}</h1><p>{sub}</p></div>
    {art && <Art />}
  </div>
);

export const Up = ({ v }) => (<><span className="up">↑ +{v}%</span> vs last month</>);

export const Stat = ({ icon, tone, label, value, sub }) => (
  <div className="stat">
    <div className={`stat-i ${tone}`}>{icon}</div>
    <div><small>{label}</small><b>{value}</b><em>{sub}</em></div>
  </div>
);
