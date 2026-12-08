require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { Job } = require('./models');
const { seedAll } = require('./seed');

const app = express();
app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(',') }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/subscribe', require('./routes/subscribe'));
app.use('/api/check', require('./routes/check'));
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ message: 'Server error' }); });

const PORT = process.env.PORT || 5000;
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  if (!(await Job.estimatedDocumentCount())) { console.log('Empty DB, seeding...'); await seedAll(); }
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
})().catch((e) => { console.error(e); process.exit(1); });
