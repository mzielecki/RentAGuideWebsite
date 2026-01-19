/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Login and get token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token: { type: string }
 *                 user: { type: object }
 */

const { Router } = require('express');
const { register, login, me, updateMe } = require('../controllers/auth.controller');
const { emailRule, passwordRule } = require('../utils/validators');
const { requireAuth } = require('../middleware/auth');
const r = Router();

r.post('/register', [emailRule, passwordRule], register);
r.post('/login', [emailRule, passwordRule], login);
r.get('/me', requireAuth, me);
r.patch('/me', requireAuth, updateMe);

module.exports = r;
