const router = require('express').Router();
const { Subscriber } = require('../models');

router.post('/', async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address' });
    if (await Subscriber.findOne({ email })) return res.json({ message: 'You are already subscribed' });
    await Subscriber.create({ email });
    res.status(201).json({ message: 'Subscribed! You will get job alerts and career tips.' });
  } catch (e) { next(e); }
});
module.exports = router;
