const { User, Role } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

async function register(req,res){
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { email, password, name='' } = req.body;
  const exists = await User.findOne({ where:{ email } });
  if(exists) return res.status(409).json({ message: 'Email in use' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash, name });
  const role = await Role.findOne({ where:{ name: 'USER' } });
  if(role) await user.addRole(role);
  res.status(201).json({ id: user.id, email: user.email, name: user.name });
}

async function login(req,res){
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { email, password } = req.body;
  const user = await User.findOne({ where:{ email }, include: [Role] });
  if(!user || !user.isActive) return res.status(401).json({ message: 'Bad login' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if(!ok) return res.status(401).json({ message: 'Bad login' });
  const roles = user.roles.map(r=>r.name);
  const token = jwt.sign({ id: user.id, roles }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, roles } });
}

async function me(req,res){
  res.json({ id: req.user.id, roles: req.user.roles });
}

// update own name, email, password
async function updateMe(req,res){
  const userId = req.user.id;
  const { name, email, password } = req.body || {};
  const u = await User.findByPk(userId);
  if(!u) return res.status(404).json({ message:'Not found' });

  // change name
  if (typeof name === 'string') u.name = name;

  // change email
  if (typeof email === 'string' && email.trim()) {
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return res.status(400).json({ message: 'Email format bad' });
    }
    const exists = await User.findOne({ where: { email: trimmed } });
    if (exists && exists.id !== u.id) {
      return res.status(409).json({ message: 'Email in use' });
    }
    u.email = trimmed;
  }

  // change password
  if (typeof password === 'string' && password.length) {
    if (password.length < 6) return res.status(400).json({ message: 'Min password 6' });
    u.passwordHash = await bcrypt.hash(password, 10);
  }

  await u.save();
  res.json({ id: u.id, email: u.email, name: u.name });
}

module.exports = { register, login, me, updateMe };
