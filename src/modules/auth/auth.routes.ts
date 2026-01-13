import { Router } from 'express';
import { LoginSchema } from './auth.schema';
import { verifyLogin, getMe } from './auth.service';

export function authRoutes() {
  const router = Router();

  // POST /auth/login
  router.post('/login', async (req, res) => {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, error: parsed.error.flatten() });
    }

    const { username, password } = parsed.data;

    const user = await verifyLogin(username, password);
    if (!user) {
      return res.status(401).json({ ok: false, error: 'Invalid credentials' });
    }

    req.session.userId = user.id;

    // return minimal safe info
    return res.json({ ok: true, user });
  });

  // POST /auth/logout
  router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err)
        return res.status(500).json({ ok: false, error: 'Failed to logout' });
      res.clearCookie('sid');
      res.json({ ok: true });
    });
  });

  // GET /auth/me
  router.get('/me', async (req, res) => {
    const userId = req.session.userId;
    if (!userId)
      return res.status(401).json({ ok: false, error: 'Unauthorized' });

    const me = await getMe(userId);
    if (!me) return res.status(401).json({ ok: false, error: 'Unauthorized' });

    res.json({ ok: true, me });
  });

  return router;
}
