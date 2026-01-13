import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import session from 'express-session';
import pgSession from 'connect-pg-simple';
import { Pool } from 'pg';
import { requireAuth, requireRole } from './middleware/auth';

import { config, databaseUrl } from './config';
import { prisma } from './db';
import { authRoutes } from './modules/auth/auth.routes';
import { Role } from './types/roles';

const app = express();

// Middleware
app.use(pinoHttp());
app.use(helmet());
app.use(express.json());

if (config.corsOrigins.length > 0) {
  app.use(
    cors({
      origin: config.corsOrigins,
      credentials: true
    })
  );
}

// Sessions (stored in Postgres)
const PgStore = pgSession(session);
const pool = new Pool({ connectionString: databaseUrl });

app.use(
  session({
    name: 'sid',
    store: new PgStore({
      pool,
      tableName: 'user_sessions',
      createTableIfMissing: true
    }),
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
    }
  })
);

// Routes
app.get('/health', (_req, res) => res.json({ ok: true }));

app.get('/db-check', async (_req, res, next) => {
  try {
    const result = await prisma.$queryRaw<{ ok: number }[]>`SELECT 1 as ok`;
    res.json({ ok: true, result: result[0] ?? null });
  } catch (err) {
    next(err);
  }
});

// Auth routes
app.use('/auth', authRoutes());

// Any logged-in user
app.get('/protected', requireAuth, (_req, res) => {
  res.json({ ok: true, message: 'You are authenticated' });
});

// Only admins (adjust role strings to match your roles.role values)
app.get('/admin-only', requireRole(Role.ADMIN), (_req, res) => {
  res.json({ ok: true, message: 'You are an admin' });
});

// Basic error handler (keep last)
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err);
  res.status(500).json({ ok: false, error: 'Internal Server Error' });
});

// Start server
app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect().catch(() => {});
  await pool.end().catch(() => {});
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await prisma.$disconnect().catch(() => {});
  await pool.end().catch(() => {});
  process.exit(0);
});
