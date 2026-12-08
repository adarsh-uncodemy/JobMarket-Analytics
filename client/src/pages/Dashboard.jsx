import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, Briefcase, Building2, IndianRupee, MapPin, Monitor, Star, TrendingUp } from 'lucide-react';
import { useMany } from '../hooks.js';
import { Card, ErrorBox, Loader, PageHead, Stat, Up, inr, kfmt, num } from '../components/ui.jsx';
import { Donut, SalaryArea } from '../components/charts.jsx';

const SKILL_COLORS = ['#4f7df3', '#22c58b', '#f5b82e', '#e86bd8'];

export const TrendTip = ({ active, payload }) =>
  active && payload?.length ? <div className="tip">{num(payload[0].value)} Jobs</div> : null;

export default function Dashboard() {
  const { d, err } = useMany(['summary', 'cities', 'skills', 'remote', 'salary', 'trend']);
  if (err) return <ErrorBox msg={err} />;
  if (!d) return <Loader />;
  const { summary: s, cities, skills, remote, salary, trend } = d;
  const top4 = skills.slice(0, 4);
  return (
    <>
      <PageHead icon={<BarChart3 size={38} color="#6d3df5" />} title="Job Market Analysis Dashboard"
        sub="Explore job trends, top skills and salary insights across major cities" />
      <div className="stats">
        <Stat tone="purple" icon={<Briefcase />} label="Total Job Postings" value={num(s.totalJobs)} sub={<Up v={s.jobsGrowth} />} />
        <Stat tone="green" icon={<Building2 />} label="Top City" value={s.topCity.city} sub={`${num(s.topCity.jobs)} Jobs`} />
        <Stat tone="orange" icon={<Star />} label="Top Skill" value={s.topSkill.skill} sub={`${s.topSkill.demand}% Demand`} />
        <Stat tone="pink" icon={<IndianRupee />} label="Avg. Salary" value={`₹${s.avgSalary} LPA`} sub={<Up v={s.salaryGrowth} />} />
      </div>

      <div className="row r1">
        <Card title="Top Cities" icon={<MapPin color="#4f46e5" />} to="/cities">
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={cities.slice(0, 5)} margin={{ top: 22, right: 6, left: 6, bottom: 0 }}>
              <defs>
                <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#8b5cf6" /><stop offset="1" stopColor="#5b3df0" />
                </linearGradient>
              </defs>
              <XAxis dataKey="city" tickLine={false} axisLine={{ stroke: '#e5e1fb' }} tick={{ fontSize: 12 }} />
              <Bar dataKey="jobs" fill="url(#bar)" radius={[6, 6, 0, 0]} barSize={40}>
                <LabelList dataKey="jobs" position="top" formatter={kfmt} fontSize={12} fontWeight={600} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Top Skills" icon={<Star color="#f5b82e" fill="#f5b82e" />} to="/skills">
          <div className="split">
            <Donut data={top4} nameKey="skill" valueKey="share" colors={SKILL_COLORS} center={<><b>{top4[0].share}%</b><span>{top4[0].skill}</span></>} />
            <ul className="legend">
              {top4.map((k, i) => (
                <li key={k.skill}><i style={{ background: SKILL_COLORS[i] }} />{k.skill}<b>{k.share}%</b></li>
              ))}
            </ul>
          </div>
        </Card>

        <Card title="Remote vs Office" icon={<Monitor color="#4f46e5" />} to="/reports">
          <div className="split">
            <Donut data={[{ n: 'Remote', v: remote.remote }, { n: 'Office', v: remote.office }]} nameKey="n" valueKey="v"
              colors={['#2b1f9e', '#cdbfff']} center={<><b>{remote.remote}%</b><span>Remote<br />Jobs</span></>} />
            <ul className="legend">
              <li><i style={{ background: '#2b1f9e' }} />Remote<b>{remote.remote}%</b></li>
              <li><i style={{ background: '#cdbfff' }} />Office<b>{remote.office}%</b></li>
            </ul>
          </div>
        </Card>
      </div>

      <div className="row r2">
        <Card title="Salary Range by Experience" icon={<IndianRupee color="#f5a623" />} to="/salary">
          <SalaryArea data={salary} />
        </Card>
        <Card title="Monthly Trend" icon={<TrendingUp color="#4f46e5" />} to="/reports">
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={trend} margin={{ top: 28, right: 14, left: -10, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#ece9fb" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
              <YAxis ticks={[0, 10000, 20000, 30000]} tickFormatter={(v) => v / 1000 + 'K'} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
              <Tooltip content={<TrendTip />} defaultIndex={7} cursor={false} />
              <Line type="monotone" dataKey="jobs" stroke="#3b2fd9" strokeWidth={2} dot={{ r: 4, fill: '#3b2fd9' }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </>
  );
}
