import 'dotenv/config';
import { defineConfig } from 'prisma/config';
function requireEnv(name) {
    const v = process.env[name];
    if (!v)
        throw new Error(`Missing env var: ${name}`);
    return v;
}
const DB_USER = requireEnv('DB_USER');
const DB_PASS = requireEnv('DB_PASS');
const DB_HOST = requireEnv('DB_HOST');
const DB_PORT = requireEnv('DB_PORT');
const DB_NAME = requireEnv('DB_NAME');
const DATABASE_URL = `postgresql://${encodeURIComponent(DB_USER)}` +
    `:${encodeURIComponent(DB_PASS)}` +
    `@${DB_HOST}:${DB_PORT}/${DB_NAME}?schema=public`;
export default defineConfig({
    schema: 'prisma/schema.prisma',
    datasource: {
        url: DATABASE_URL
    }
});
//# sourceMappingURL=prisma.config.js.map