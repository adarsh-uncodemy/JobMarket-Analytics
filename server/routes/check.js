const router = require('express').Router();
const { Job } = require('../models');

const EXP = ['0-2 Yrs', '2-5 Yrs', '5-10 Yrs', '10+ Yrs'];
const r1 = (n) => Math.round(n * 10) / 10;
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

// build a Mongo filter from the query. String() blocks object injection like ?city[$ne]=x
// "skip" leaves one filter out so we can compare across it (e.g. all cities for a chosen role)
function build(q, skip) {
  const m = {};
  if (q.role && skip !== 'role') m.title = String(q.role);
  if (q.city && skip !== 'city') m.city = String(q.city);
  if (q.skill && skip !== 'skill') m.skills = String(q.skill);
  if (q.experience && skip !== 'experience') m.experience = String(q.experience);
  if (q.mode === 'remote') m.remote = true;
  if (q.mode === 'office') m.remote = false;
  return m;
}

// values for the dropdowns, taken from the real data
router.get('/options', wrap(async (req, res) => {
  const [roles, cities, skills, exps] = await Promise.all([
    Job.distinct('title'), Job.distinct('city'), Job.distinct('skills'), Job.distinct('experience')]);
  res.json({ roles: roles.sort(), cities: cities.sort(), skills: skills.sort(), experience: EXP.filter((e) => exps.includes(e)) });
}));

router.get('/', wrap(async (req, res) => {
  const q = req.query;
  const m = build(q);
  const top = (field, key, skip, n) => Job.aggregate([
    { $match: build(q, skip) }, { $group: { _id: '$' + field, jobs: { $sum: 1 } } },
    { $sort: { jobs: -1 } }, { $limit: n }, { $project: { _id: 0, [key]: '$_id', jobs: 1 } }]);
  const [allJobs, total, stats, companies, cities, byExp] = await Promise.all([
    Job.countDocuments(),
    Job.countDocuments(m),
    Job.aggregate([{ $match: m }, { $group: { _id: null, avg: { $avg: '$salaryLPA' }, min: { $min: '$salaryLPA' },
      max: { $max: '$salaryLPA' }, remote: { $sum: { $cond: ['$remote', 1, 0] } } } }]),
    top('company', 'company', null, 5),
    top('city', 'city', 'city', 6),
    Job.aggregate([{ $match: build(q, 'experience') }, { $group: { _id: '$experience', avg: { $avg: '$salaryLPA' }, jobs: { $sum: 1 } } }]),
  ]);
  const s = stats[0];
  res.json({
    total, allJobs, share: allJobs ? r1((total / allJobs) * 100) : 0,
    avgSalary: s ? r1(s.avg) : null, minSalary: s ? r1(s.min) : null, maxSalary: s ? r1(s.max) : null,
    remotePct: s && total ? Math.round((s.remote / total) * 100) : null,
    companies, cities,
    salaryByExp: byExp.map((x) => ({ band: x._id, avg: r1(x.avg), jobs: x.jobs })).sort((a, b) => EXP.indexOf(a.band) - EXP.indexOf(b.band)),
  });
}));

module.exports = router;
