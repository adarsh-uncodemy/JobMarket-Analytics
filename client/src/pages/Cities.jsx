import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis } from 'recharts';
import { MapPin } from 'lucide-react';
import { useMany } from '../hooks.js';
import { Card, ErrorBox, Loader, PageHead, kfmt, num } from '../components/ui.jsx';

export default function Cities() {
  const { d, err } = useMany(['cities']);
  if (err) return <ErrorBox msg={err} />;
  if (!d) return <Loader />;
  return (
    <>
      <PageHead icon={<MapPin size={36} color="#6d3df5" />} title="Cities" sub="Job openings across major cities" />
      <Card title="Jobs by City" className="mb">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={d.cities} margin={{ top: 24, right: 10, left: 10 }}>
            <XAxis dataKey="city" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
            <Bar dataKey="jobs" fill="#6d3df5" radius={[6, 6, 0, 0]} barSize={38}>
              <LabelList dataKey="jobs" position="top" formatter={kfmt} fontSize={12} fontWeight={600} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card title="City Ranking">
        <div className="tablewrap"><table>
          <thead><tr><th>#</th><th>City</th><th>Total Jobs</th><th>Share</th></tr></thead>
          <tbody>{d.cities.map((c, i) => (<tr key={c.city}><td>{i + 1}</td><td>{c.city}</td><td>{num(c.jobs)}</td><td>{c.share}%</td></tr>))}</tbody>
        </table></div>
      </Card>
    </>
  );
}
