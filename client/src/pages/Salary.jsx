import { Link } from 'react-router-dom';
import { Users, Wallet } from 'lucide-react';
import { useMany } from '../hooks.js';
import { Card, ErrorBox, Loader, PageHead, num } from '../components/ui.jsx';
import { Donut, SalaryArea } from '../components/charts.jsx';

const COLORS = ['#4f7df3', '#22c58b', '#f5a623'];

export default function Salary() {
  const { d, err } = useMany(['roles', 'salary']);
  if (err) return <ErrorBox msg={err} />;
  if (!d) return <Loader />;
  return (
    <>
      <PageHead icon={<Users size={38} color="#6d3df5" />} title="Job Roles Analysis" sub="Explore demand and salary for different job roles in the market" />
      <Card title="Job Roles Demand" className="mb">
        <div className="tablewrap"><table>
          <thead><tr><th>Job Role</th><th>Total Jobs</th><th>Growth</th><th>Avg. Salary</th></tr></thead>
          <tbody>{d.roles.map((r) => (
            <tr key={r.role}><td>{r.role}</td><td>{num(r.totalJobs)}</td><td><span className="up">↑ +{r.growth}%</span></td><td>₹{r.avgSalary} LPA</td></tr>
          ))}</tbody>
        </table></div>
      </Card>
      <div className="row r4 mb">
        <Card title="Job Roles Share">
          <div className="split">
            <Donut data={d.roles} nameKey="role" valueKey="share" colors={COLORS} center={<b>100%</b>} />
            <ul className="legend">{d.roles.map((r, i) => (<li key={r.role}><i style={{ background: COLORS[i] }} />{r.role.replace('Project ', '')}<b>{r.share}%</b></li>))}</ul>
          </div>
        </Card>
        <div className="banner">
          <div><h3>Build a Career<br />in High-Demand Roles</h3><p>Explore the latest job opportunities in your domain.</p>
            <Link to="/jobs" className="wbtn">View Jobs →</Link></div>
        </div>
      </div>
      <Card title="Salary Range by Experience" icon={<Wallet color="#f5a623" />}><SalaryArea data={d.salary} height={190} /></Card>
    </>
  );
}
