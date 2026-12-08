import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import api, { errMsg } from '../api.js';
import { Card, ErrorBox, Loader, PageHead, num } from '../components/ui.jsx';

export default function Jobs() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') || '';
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => setPage(1), [q]);
  useEffect(() => {
    setErr('');
    api.get('/jobs', { params: { q, page, limit: 12 } }).then((r) => setData(r.data)).catch((e) => setErr(errMsg(e)));
  }, [q, page]);
  if (err) return <ErrorBox msg={err} />;
  return (
    <>
      <PageHead icon={<Briefcase size={36} color="#6d3df5" />} title="Job Listings" sub={q ? `Results for “${q}”` : 'Browse all job postings'} art={false} />
      <Card title={data ? `${num(data.total)} jobs found` : 'Searching…'}>
        <div className="filterbar">
          <input value={q} onChange={(e) => setSp(e.target.value ? { q: e.target.value } : {})} placeholder="Filter by role, company, city or skill" />
        </div>
        {!data ? <Loader /> : (
          <>
            <div className="tablewrap"><table>
              <thead><tr><th>Role</th><th>Company</th><th>City</th><th>Mode</th><th>Experience</th><th>Salary</th><th>Skills</th></tr></thead>
              <tbody>{data.items.map((j) => (
                <tr key={j._id}><td>{j.title}</td><td>{j.company}</td><td>{j.city}</td><td>{j.remote ? 'Remote' : 'Office'}</td>
                  <td>{j.experience}</td><td>₹{j.salaryLPA}L</td><td className="skl">{j.skills.join(', ')}</td></tr>
              ))}</tbody>
            </table></div>
            {data.items.length === 0 && <p className="empty">No jobs match this search. Try a city or skill like “Python”.</p>}
            <div className="pager">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {data.page} of {data.pages}</span>
              <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
