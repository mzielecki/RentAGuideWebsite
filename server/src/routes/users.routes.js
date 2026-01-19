const { Router } = require('express');
const { listUsers, updateUser, setRoles } = require('../controllers/users.controller');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

const r = Router();
r.get('/', requireAuth, requireRole('ADMIN'), listUsers);
r.patch('/:id', requireAuth, requireRole('ADMIN'), updateUser);
r.post('/:id/roles', requireAuth, requireRole('ADMIN'), setRoles);

module.exports = r;
