import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis } from 'recharts';
import { Briefcase, Building2, Compass, IndianRupee, MapPin, Monitor } from 'lucide-react';
import api, { errMsg } from '../api.js';
import { saveCheck } from '../history.js';
import { Card, ErrorBox, PageHead, Stat, inr, kfmt, num } from '../components/ui.jsx';

const EMPTY = { role: '', city: '', skill: '', experience: '', mode: '' };
const NONE = { roles: [], cities: [], skills: [], experience: [] };
const same = (a, b) => !!a && !!b && a.toLowerCase() === b.toLowerCase();

export default function CheckMarket() {
  const [opt, setOpt] = useState(null);
  const [f, setF] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const loc = useLocation();
  const nav = useNavigate();
  const booted = useRef(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const run = async (filters, save) => {
    setBusy(true); setErr('');
    try {
      const params = {};
      Object.keys(filters).forEach((k) => { if (filters[k]) params[k] = filters[k]; });
      const r = await api.get('/check', { params });
      setData(r.data); setApplied(filters);
      if (save) saveCheck(filters, r.data);
    } catch (x) { setErr(errMsg(x) + ' - is the backend running?'); } finally { setBusy(false); }
  };

  useEffect(() => {
    api.get('/check/options').then((r) => setOpt(r.data)).catch(() => {});
    if (booted.current) return;
    booted.current = true;
    // coming from Settings > My Checks > Run again
    const again = loc.state && loc.state.filters;
    if (again) {
      const fl = { ...EMPTY, ...again };
      setF(fl); run(fl, true);
      nav('/check-market', { replace: true, state: null });
    } else run(EMPTY);
  }, []);

  const o = opt || NONE;
  const label = Object.keys(applied).map((k) => applied[k]).filter(Boolean).join(' / ') || 'All jobs';
  const top = data && data.companies[0];

  return (
    <>
      <PageHead icon={<Compass size={38} color="#6d3df5" />} title="Check Market" sub="Pick a role, city, skill and experience to see what the job market looks like" />

      <Card title="Choose what to check" className="formcard mb">
        <div className="cmgrid">
          <div className="fld"><label>Role</label>
            <select value={f.role} onChange={set('role')}><option value="">Any role</option>{o.roles.map((x) => <option key={x}>{x}</option>)}</select></div>
          <div className="fld"><label>City</label>
            <select value={f.city} onChange={set('city')}><option value="">Any city</option>{o.cities.map((x) => <option key={x}>{x}</option>)}</select></div>
          <div className="fld"><label>Skill</label>
            <select value={f.skill} onChange={set('skill')}><option value="">Any skill</option>{o.skills.map((x) => <option key={x}>{x}</option>)}</select></div>
          <div className="fld"><label>Experience</label>
            <select value={f.experience} onChange={set('experience')}><option value="">Any experience</option>{o.experience.map((x) => <option key={x}>{x}</option>)}</select></div>
          <div className="fld"><label>Work mode</label>
            <select value={f.mode} onChange={set('mode')}><option value="">Remote + Office</option><option value="remote">Remote only</option><option value="office">Office only</option></select></div>
        </div>
        <div className="fbtns">
          <button className="primary" disabled={busy} onClick={() => run(f, true)}>{busy ? 'Checking...' : 'Check market'}</button>
          <button className="ghost" disabled={busy} onClick={() => { setF(EMPTY); run(EMPTY); }}>Reset</button>
          <span className="cmhint">Every check is saved in Settings &rarr; My Checks</span>
        </div>
      </Card>

      {err && <ErrorBox msg={err} />}

      {data && (
        <>
          <p className="cmlabel">Results for: <b>{label}</b></p>
          {data.total === 0 ? (
            <Card title="No match" className="formcard"><p className="empty">No jobs match this combination. Try removing one filter.</p></Card>
          ) : (
            <>
              <div className="stats">
                <Stat tone="purple" icon={<Briefcase />} label="Matching Jobs" value={num(data.total)} sub={data.share + '% of all ' + num(data.allJobs) + ' jobs'} />
                <Stat tone="orange" icon={<IndianRupee />} label="Avg. Salary" value={inr(data.avgSalary)} sub={'Range ' + inr(data.minSalary) + ' - ' + inr(data.maxSalary)} />
                <Stat tone="green" icon={<Monitor />} label="Remote Jobs" value={data.remotePct + '%'} sub={'Office ' + (100 - data.remotePct) + '%'} />
                <Stat tone="pink" icon={<Building2 />} label="Top Company" value={top.company} sub={num(top.jobs) + ' Jobs'} />
              </div>

              <div className="row r1">
                <Card title="Top Companies" icon={<Building2 color="#4f46e5" />}>
                  {data.companies.map((c) => (
                    <div className="cmrow" key={c.company}>
                      <span>{c.company}</span>
                      <div className="track"><div style={{ width: (c.jobs / top.jobs) * 100 + '%', background: 'linear-gradient(90deg,#a78bfa,#7c3aed)' }} /></div>
                      <b>{num(c.jobs)}</b>
                    </div>
                  ))}
                </Card>

                <Card title="Top Cities for this selection" icon={<MapPin color="#4f46e5" />}>
                  <ResponsiveContainer width="100%" height={190}>
                    <BarChart data={data.cities} margin={{ top: 22, right: 6, left: 6, bottom: 0 }}>
                      <XAxis dataKey="city" tickLine={false} axisLine={{ stroke: '#e5e1fb' }} tick={{ fontSize: 10 }} interval={0} />
                      <Bar dataKey="jobs" radius={[6, 6, 0, 0]} barSize={28}>
                        {data.cities.map((c) => <Cell key={c.city} fill={same(c.city, applied.city) ? '#f59e0b' : '#6d3df5'} />)}
                        <LabelList dataKey="jobs" position="top" formatter={kfmt} fontSize={11} fontWeight={600} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Card>

                <Card title="Salary by Experience" icon={<IndianRupee color="#f5a623" />}>
                  <ResponsiveContainer width="100%" height={190}>
                    <BarChart data={data.salaryByExp} margin={{ top: 22, right: 6, left: 6, bottom: 0 }}>
                      <XAxis dataKey="band" tickLine={false} axisLine={{ stroke: '#e5e1fb' }} tick={{ fontSize: 11 }} />
                      <Bar dataKey="avg" radius={[6, 6, 0, 0]} barSize={34}>
                        {data.salaryByExp.map((c) => <Cell key={c.band} fill={c.band === applied.experience ? '#f59e0b' : '#22c58b'} />)}
                        <LabelList dataKey="avg" position="top" formatter={inr} fontSize={11} fontWeight={600} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
