import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FileText, Home, MapPin, Rocket, Search, Settings, Target, Users, Wallet, Compass } from 'lucide-react';

const NAV = [
  ['/', 'Dashboard', Home], ['/cities', 'Cities', MapPin], ['/skills', 'Skills', Users],
  ['/salary', 'Salary Insights', Wallet], ['/reports', 'Reports', FileText], ['/check-market', 'Check Market', Compass], ['/settings', 'Settings', Settings],
];
// link:false => button is shown but NOT clickable
const PROMOS = {
  '/salary': { l1: 'Grow Your Career', l2: 'With the Right Skills', btn: 'Explore Now', link: true },
  '/reports': { l1: 'Unlock Your', l2: 'Career Potential', btn: 'Get Started', link: true },
  default: { l1: 'Find Better', l2: 'Career Opportunities', btn: 'Explore Jobs', link: false },
};

function Topbar() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const submit = (e) => { e.preventDefault(); nav(`/jobs?q=${encodeURIComponent(q.trim())}`); };
  return (
    <header className="topbar">
      <form className="search" onSubmit={submit}>
        <Search size={20} color="#4338ca" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for jobs, cities, or skills..." />
      </form></header>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const p = PROMOS[pathname] || PROMOS.default;
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand"><Rocket size={42} color="#a78bfa" /><b>JobMarket</b><span>Analytics</span></div>
        <nav>
          {NAV.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}><Icon size={18} />{label}</NavLink>
          ))}
        </nav>
        <div className="promo">
          <Target size={36} color="#c4b5fd" />
          <p>{p.l1}<br />{p.l2}</p>
          {p.link
            ? <Link to="/jobs" className="pbtn">{p.btn} &rarr;</Link>
            : <span className="pbtn off" aria-disabled="true">{p.btn} &rarr;</span>}
        </div>
      </aside>
      <main className="main"><Topbar /><Outlet /></main>
    </div>
  );
}
