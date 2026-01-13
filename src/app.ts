import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import session from 'express-session';
import pgSession from 'connect-pg-simple';
import { Pool } from 'pg';

import { config, databaseUrl } from './config';
import { authRoutes } from './modules/auth/auth.routes';

const PgStore = pgSession(session);

export function buildApp() {
  const app = express();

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

  // Sessions stored in Postgres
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
  app.use('/auth', authRoutes());

  // Error handler (last)
  app.use((err: any, _req: any, res: any, _next: any) => {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Internal Server Error' });
  });

  return app;
}
