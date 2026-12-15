import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { authLimiter } from '../middlewares/rateLimiters';
import { register, login, refresh, logout, me } from '../controllers/auth.controller';

const router = Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/refresh', refresh);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, me);

export default router;
