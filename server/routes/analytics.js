const router = require('express').Router();
const { Job, Role, Trend, SkillTrend, Category, Stat } = require('../models');

const r1 = (n) => Math.round(n * 10) / 10;
const ORDER = ['0-2 Yrs', '2-5 Yrs', '5-10 Yrs', '10+ Yrs'];
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

const cityStats = () => Job.aggregate([
  { $group: { _id: '$city', jobs: { $sum: 1 } } }, { $sort: { jobs: -1 } }, { $project: { _id: 0, city: '$_id', jobs: 1 } }]);
const skillShares = async () => {
  const total = await Job.countDocuments();
  const a = await Job.aggregate([{ $group: { _id: '$primarySkill', count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
  return a.map((x) => ({ skill: x._id, count: x.count, share: r1((x.count / total) * 100) }));
};
const skillDemand = async () => {
  const total = await Job.countDocuments();
  const a = await Job.aggregate([{ $unwind: '$skills' }, { $group: { _id: '$skills', count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
  return a.map((x) => ({ skill: x._id, count: x.count, demand: r1((x.count / total) * 100) }));
};

router.get('/summary', wrap(async (req, res) => {
  const [totalJobs, cities, demand, avg, stats] = await Promise.all([
    Job.countDocuments(), cityStats(), skillDemand(),
    Job.aggregate([{ $group: { _id: null, avg: { $avg: '$salaryLPA' } } }]), Stat.find()]);
  const s = Object.fromEntries(stats.map((x) => [x.key, x.value]));
  res.json({
    totalJobs, jobsGrowth: s.jobsGrowth, salaryGrowth: s.salaryGrowth,
    topCity: cities[0], topSkill: demand[0], avgSalary: r1(avg[0].avg),
  });
}));

router.get('/cities', wrap(async (req, res) => {
  const all = await cityStats();
  const total = all.reduce((a, c) => a + c.jobs, 0);
  const list = all.map((c) => ({ ...c, share: r1((c.jobs / total) * 100) }));
  res.json(req.query.limit ? list.slice(0, +req.query.limit) : list);
}));

router.get('/skills', wrap(async (req, res) => {
  const list = await skillShares();
  res.json(req.query.limit ? list.slice(0, +req.query.limit) : list);
}));
router.get('/skill-demand', wrap(async (req, res) => res.json(await skillDemand())));

router.get('/remote', wrap(async (req, res) => {
  const [total, remote] = await Promise.all([Job.countDocuments(), Job.countDocuments({ remote: true })]);
  const pct = Math.round((remote / total) * 100);
  res.json({ remote: pct, office: 100 - pct, remoteJobs: remote, officeJobs: total - remote });
}));

router.get('/salary', wrap(async (req, res) => {
  const a = await Job.aggregate([{ $group: { _id: '$experience', avg: { $avg: '$salaryLPA' }, jobs: { $sum: 1 } } }]);
  res.json(a.map((x) => ({ band: x._id, avg: r1(x.avg), jobs: x.jobs })).sort((p, q) => ORDER.indexOf(p.band) - ORDER.indexOf(q.band)));
}));

router.get('/trend', wrap(async (req, res) => res.json(await Trend.find().sort({ order: 1 }).select('-_id month jobs'))));
router.get('/skill-trend', wrap(async (req, res) => res.json(await SkillTrend.find().sort({ order: 1 }).select('-_id month Python SQL PowerBI'))));
router.get('/roles', wrap(async (req, res) => res.json(await Role.find().sort({ totalJobs: -1 }).select('-_id role totalJobs growth avgSalary share'))));
router.get('/categories', wrap(async (req, res) => res.json(await Category.find().sort({ share: -1 }).select('-_id name share'))));

router.get('/insights', wrap(async (req, res) => {
  const [sk, ci, roles] = await Promise.all([skillShares(), cityStats(), Role.find().sort({ growth: -1 })]);
  res.json([
    { type: 'skill', text: `${sk[0].skill} is the most in-demand skill with ${sk[0].share}% market share.` },
    { type: 'growth', text: `Project-related roles grew ${roles[0].growth}% this quarter.` },
    { type: 'city', text: `${ci[0].city} has the highest job opportunities (${ci[0].jobs.toLocaleString('en-IN')}).` },
  ]);
}));

module.exports = router;
