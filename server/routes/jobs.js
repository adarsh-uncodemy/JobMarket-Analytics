const router = require('express').Router();
const { Job } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const q = String(req.query.q || ''), city = req.query.city && String(req.query.city), skill = req.query.skill && String(req.query.skill), remote = req.query.remote === undefined ? undefined : String(req.query.remote);
    const page = Math.max(1, +req.query.page || 1);
    const limit = Math.min(50, +req.query.limit || 12);
    const f = {};
    if (q.trim()) {
      const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      f.$or = [{ title: rx }, { company: rx }, { city: rx }, { skills: rx }];
    }
    if (city) f.city = city;
    if (skill) f.skills = skill;
    if (remote !== undefined) f.remote = remote === 'true';
    const [items, total] = await Promise.all([
      Job.find(f).sort({ postedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), Job.countDocuments(f)]);
    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (e) { next(e); }
});
module.exports = router;
