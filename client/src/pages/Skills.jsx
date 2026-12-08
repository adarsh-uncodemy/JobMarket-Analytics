import { Users } from 'lucide-react';
import { useMany } from '../hooks.js';
import { Card, ErrorBox, Loader, PageHead, num } from '../components/ui.jsx';
import { Donut } from '../components/charts.jsx';

const COLORS = ['#4f7df3', '#22c58b', '#f5b82e', '#e86bd8'];

export default function Skills() {
  const { d, err } = useMany(['skills', 'skill-demand']);
  if (err) return <ErrorBox msg={err} />;
  if (!d) return <Loader />;
  return (
    <>
      <PageHead icon={<Users size={36} color="#6d3df5" />} title="Skills" sub="Which skills employers ask for the most" />
      <div className="row r3 mb">
        <Card title="Primary Skill Share">
          <div className="split">
            <Donut data={d.skills} nameKey="skill" valueKey="share" colors={COLORS} center={<><b>{d.skills[0].share}%</b><span>{d.skills[0].skill}</span></>} />
            <ul className="legend">{d.skills.map((k, i) => (<li key={k.skill}><i style={{ background: COLORS[i] }} />{k.skill}<b>{k.share}%</b></li>))}</ul>
          </div>
        </Card>
        <Card title="Skill Demand (all postings)">
          <div className="tablewrap"><table>
            <thead><tr><th>Skill</th><th>Postings</th><th>Demand</th></tr></thead>
            <tbody>{d['skill-demand'].map((k) => (<tr key={k.skill}><td>{k.skill}</td><td>{num(k.count)}</td><td>{k.demand}%</td></tr>))}</tbody>
          </table></div>
        </Card>
      </div>
    </>
  );
}
