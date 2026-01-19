const { Router } = require('express');
const auth = require('./auth.routes');
const users = require('./users.routes');
const guides = require('./guides.routes');
const reservations = require('./reservations.routes');

const r = Router();
r.use('/auth', auth);
r.use('/users', users);
r.use('/guides', guides);
r.use('/reservations', reservations);

module.exports = r;
