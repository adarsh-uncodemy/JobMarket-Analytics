import { useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, Lightbulb, MapPin, TrendingUp, Trophy } from 'lucide-react';
import api, { errMsg } from '../api.js';
import { useMany } from '../hooks.js';
import { Card, ErrorBox, Loader, PageHead } from '../components/ui.jsx';

const ICONS = { skill: <Trophy color="#f59e0b" />, growth: <TrendingUp color="#16a34a" />, city: <MapPin color="#16a34a" /> };
const BAR_COLORS = ['linear-gradient(90deg,#c084fc,#7c3aed)', 'linear-gradient(90deg,#a78bfa,#3b82f6)', 'linear-gradient(90deg,#3b82f6,#6366f1)', 'linear-gradient(90deg,#fbbf24,#f59e0b)'];

export default function Reports() {
  const { d, err } = useMany(['skill-trend', 'categories', 'insights']);
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  if (err) return <ErrorBox msg={err} />;
  if (!d) return <Loader />;
  const subscribe = async (e) => {
    e.preventDefault();
    try { setMsg((await api.post('/subscribe', { email })).data.message); setEmail(''); } catch (x) { setMsg(errMsg(x)); }
  };
  return (
    <>
      <PageHead icon={<BarChart3 size={38} color="#6d3df5" />} title="Detailed Insights" sub="Get in-depth insights into job market trends" />
      <div className="row r5 mb">
        <Card title="Skills Demand Trend">
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={d['skill-trend']} margin={{ top: 6, right: 12, left: -10 }}>
              <CartesianGrid vertical={false} stroke="#ece9fb" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <YAxis ticks={[0, 5000, 10000, 15000]} tickFormatter={(v) => v / 1000 + 'K'} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend verticalAlign="top" align="right" iconType="circle" />
              <Line type="monotone" dataKey="Python" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="SQL" stroke="#22c58b" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="PowerBI" name="Power BI" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Key Insights" icon={<Lightbulb color="#f59e0b" />}>
          <ul className="insights">{d.insights.map((x) => (<li key={x.type}>{ICONS[x.type]}<span>{x.text}</span></li>))}</ul>
        </Card>
      </div>
      <div className="row r5">
        <Card title="Top Job Categories">
          {d.categories.map((c, i) => (
            <div className="catrow" key={c.name}>
              <span>{c.name}</span>
              <div className="track"><div style={{ width: c.share + '%', background: BAR_COLORS[i % 4] }} /></div>
              <b>{c.share}%</b>
            </div>
          ))}
        </Card>
        <div className="banner">
          <div><h3>Stay Ahead<br />in the Job Market</h3><p>Get personalized job alerts and career tips.</p>
          </div>
        </div>
      </div>
    </>
  );
}
