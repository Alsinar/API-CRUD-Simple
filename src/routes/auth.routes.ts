const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { authLimiter } = require('../middlewares/rateLimiters');
const { register, login, refresh, logout, me } = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/refresh', refresh);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, me);

module.exports = router;
