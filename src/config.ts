import 'dotenv/config';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),

  db: {
    host: requireEnv('DB_HOST'),
    port: Number(requireEnv('DB_PORT')),
    name: requireEnv('DB_NAME'),
    user: requireEnv('DB_USER'),
    pass: requireEnv('DB_PASS')
  },

  corsOrigins: process.env.CORS_ORIGIN?.split(',') ?? [],

  sessionSecret: requireEnv('SESSION_SECRET'),
  nodeEnv: process.env.NODE_ENV ?? 'development'
};

export const databaseUrl =
  `postgresql://${encodeURIComponent(config.db.user)}` +
  `:${encodeURIComponent(config.db.pass)}` +
  `@${config.db.host}:${config.db.port}` +
  `/${config.db.name}?schema=public`;
