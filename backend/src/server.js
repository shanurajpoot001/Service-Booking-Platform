require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { connectDB } = require('./config/db');
const Provider = require('./models/Provider');
const seedProviders = require('./data/providers.seed');

const authRoutes = require('./routes/auth');
const providerRoutes = require('./routes/providers');
const appointmentRoutes = require('./routes/appointments');

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*'
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/appointments', appointmentRoutes);

app.use((req, res) => res.status(404).json({ message: 'Not found' }));

async function ensureProvidersSeeded() {
  // Upsert by name so you can evolve the seed list over time.
  const results = await Promise.all(
    seedProviders.map((p) =>
      Provider.updateOne(
        { name: p.name },
        { $set: p },
        { upsert: true }
      )
    )
  );

  const updatedCount = results.reduce((sum, r) => sum + r.modifiedCount, 0);
  const upsertedCount = results.reduce(
    (sum, r) => sum + (r.upsertedCount || 0),
    0
  );
  console.log(`✅ Providers seeded/updated (modified: ${updatedCount}, upserted: ${upsertedCount})`);
}

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET missing in environment');
  }
  await connectDB();
  await ensureProvidersSeeded();

  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`✅ API running on http://localhost:${port}`));
}

start().catch((e) => {
  console.error('❌ Failed to start server', e);
  process.exit(1);
});

