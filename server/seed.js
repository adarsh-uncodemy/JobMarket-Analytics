require('dotenv').config();
const mongoose = require('mongoose');
const { Job, Role, Trend, SkillTrend, Category, Stat } = require('./models');

const N = 28750;
const CITIES = [['Ahmedabad', 5240], ['Bengaluru', 4800], ['Delhi NCR', 4100], ['Mumbai', 3300], ['Pune', 2900],
  ['Hyderabad', 2600], ['Chennai', 2100], ['Kolkata', 1500], ['Jaipur', 1100], ['Noida', 1110]];
const SKILLS = [['Python', 10580], ['SQL', 7878], ['Data Analysis', 6354], ['Machine Learning', 3938]];
const EXP = [['0-2 Yrs', 2875], ['2-5 Yrs', 4600], ['5-10 Yrs', 8625], ['10+ Yrs', 12650]];
const BASE = { '0-2 Yrs': 4.1, '2-5 Yrs': 6.0, '5-10 Yrs': 8.5, '10+ Yrs': 12.0 };
const REMOTE_COUNT = Math.round(N * 0.45);
const TITLES = ['Project Coordinator', 'Project Manager', 'Project Engineer', 'Data Analyst', 'Business Analyst', 'BI Developer', 'Data Scientist', 'Software Engineer'];
const COMPANIES = ['Infosys', 'TCS', 'Wipro', 'Accenture', 'Cognizant', 'L&T', 'Adani Group', 'Zydus', 'Reliance', 'Tech Mahindra', 'Capgemini', 'HCLTech'];
const EXTRA = ['Excel', 'Power BI', 'Tableau', 'Statistics', 'Communication', 'AutoCAD', 'MS Project'];

function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rand = rng(42);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const expand = (pairs) => pairs.flatMap(([v, n]) => Array(n).fill(v));

async function seedAll() {
  await Promise.all([Job, Role, Trend, SkillTrend, Category, Stat].map((m) => m.deleteMany({})));
  const city = shuffle(expand(CITIES)), prim = shuffle(expand(SKILLS)), exp = shuffle(expand(EXP));
  const remote = shuffle(Array.from({ length: N }, (_, i) => i < REMOTE_COUNT));
  const skills = prim.map((p) => [p]);

  // Data Analysis appears in 38.2% of postings (primary + secondary mentions)
  let need = Math.round(N * 0.382) - SKILLS.find((s) => s[0] === 'Data Analysis')[1];
  for (const i of shuffle([...Array(N).keys()])) {
    if (need <= 0) break;
    if (prim[i] !== 'Data Analysis') { skills[i].push('Data Analysis'); need--; }
  }
  for (let i = 0; i < N; i++) {
    const n = 1 + Math.floor(rand() * 2);
    while (n && skills[i].length < 1 + n + (skills[i].includes('Data Analysis') ? 1 : 0)) {
      const s = pick(EXTRA); if (!skills[i].includes(s)) skills[i].push(s);
    }
  }
  const docs = Array.from({ length: N }, (_, i) => ({
    title: pick(TITLES), company: pick(COMPANIES), city: city[i], skills: skills[i], primarySkill: prim[i],
    remote: remote[i], experience: exp[i], salaryLPA: +(BASE[exp[i]] + (i % 2 ? 0.4 : -0.4)).toFixed(1),
    postedAt: new Date(Date.now() - Math.floor(rand() * 180) * 864e5),
  }));
  for (let i = 0; i < N; i += 5000) await Job.insertMany(docs.slice(i, i + 5000), { ordered: false });

  await Role.insertMany([
    { role: 'Project Coordinator', totalJobs: 7420, growth: 20, avgSalary: 6.5, share: 40 },
    { role: 'Project Manager', totalJobs: 5980, growth: 15, avgSalary: 10.2, share: 32 },
    { role: 'Project Engineer', totalJobs: 4120, growth: 10, avgSalary: 8.8, share: 28 },
  ]);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const jobs = [5000, 8000, 12000, 14000, 16500, 19000, 21500, 24850, 22500, 20500, 26000, 29500];
  const py = [8200, 9000, 9800, 10200, 9700, 10900, 11300, 12500, 11600, 10800, 11900, 10400];
  const sq = [6800, 7200, 7600, 8100, 7500, 8000, 8300, 9100, 8600, 8000, 8700, 7800];
  const pb = [5200, 5500, 6000, 6300, 5900, 6800, 7000, 7600, 7200, 6900, 7500, 6600];
  await Trend.insertMany(months.map((m, i) => ({ month: m, order: i, jobs: jobs[i] })));
  await SkillTrend.insertMany(months.map((m, i) => ({ month: m, order: i, Python: py[i], SQL: sq[i], PowerBI: pb[i] })));
  await Category.insertMany([
    { name: 'IT & Software', share: 38 }, { name: 'Data Science & Analytics', share: 32 },
    { name: 'Project Management', share: 24 }, { name: 'Others', share: 6 },
  ]);
  await Stat.insertMany([{ key: 'jobsGrowth', value: 15 }, { key: 'salaryGrowth', value: 12 }]);
  console.log(`Seeded ${N} jobs + analytics data`);
}

module.exports = { seedAll };
if (require.main === module) {
  mongoose.connect(process.env.MONGO_URI).then(seedAll).then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
}
