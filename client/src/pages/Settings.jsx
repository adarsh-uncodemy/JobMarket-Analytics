import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings as Cog, Play, Trash2 } from 'lucide-react';
import { Card, PageHead, inr, num } from '../components/ui.jsx';
import { clearHistory, loadHistory, removeCheck } from '../history.js';

const MODE = { remote: 'Remote only', office: 'Office only' };
const any = (v) => v || 'Any';

export default function Settings() {
  const [list, setList] = useState(loadHistory);
  const nav = useNavigate();
  const del = (id) => { removeCheck(id); setList(loadHistory()); };
  const clear = () => { clearHistory(); setList([]); };

  return (
    <>
      <PageHead icon={<Cog size={36} color="#6d3df5" />} title="Settings" sub="Dashboard preferences" art={false} />
      <Card title="About" className="mb">
        <p>JobMarket Analytics - Job Market Analysis Dashboard built with the MERN stack.</p>
        <p style={{ marginTop: 8, color: '#6b6a85' }}>API: {import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}</p>
      </Card>

      <Card title={'My Checks (' + list.length + ')'} className="formcard">
        {list.length === 0 ? (
          <p className="empty">No checks yet. Use the filters in Check Market and your checks will be saved here.</p>
        ) : (
          <>
            <div className="histbar">
              <span className="cmhint">Saved in this browser only. Newest first, up to 50.</span>
              <button type="button" className="ghost" onClick={clear}>Clear history</button>
            </div>
            <div className="tablewrap"><table>
              <thead><tr><th>When</th><th>Role</th><th>City</th><th>Skill</th><th>Experience</th><th>Work mode</th><th>Jobs found</th><th>Avg. salary</th><th></th></tr></thead>
              <tbody>{list.map((e) => (
                <tr key={e.id}>
                  <td>{new Date(e.time).toLocaleString('en-IN')}</td>
                  <td>{any(e.filters.role)}</td><td>{any(e.filters.city)}</td><td>{any(e.filters.skill)}</td>
                  <td>{any(e.filters.experience)}</td><td>{MODE[e.filters.mode] || 'Remote + Office'}</td>
                  <td>{num(e.total)}</td><td>{e.avgSalary == null ? '-' : inr(e.avgSalary)}</td>
                  <td><div className="hrow">
                    <button type="button" className="hbtn" title="Run again" onClick={() => nav('/check-market', { state: { filters: e.filters } })}><Play size={15} /></button>
                    <button type="button" className="hbtn red" title="Delete" onClick={() => del(e.id)}><Trash2 size={15} /></button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table></div>
          </>
        )}
      </Card>
    </>
  );
}
