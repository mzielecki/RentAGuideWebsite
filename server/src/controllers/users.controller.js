const { User, Role } = require('../models');
const { Op } = require('sequelize');

async function listUsers(req,res){
  const { email='', limit=20, offset=0 } = req.query;
  const where = email ? { email: { [Op.like]: `%${email}%` } } : {};
  const { rows, count } = await User.findAndCountAll({ where, limit:+limit, offset:+offset, include:[Role] });
  res.json({ total: count, items: rows.map(u=>({ id:u.id, email:u.email, isActive:u.isActive, roles:u.roles.map(r=>r.name) })) });
}

async function updateUser(req,res){
  const id = req.params.id;
  const { isActive } = req.body;
  const u = await User.findByPk(id);
  if(!u) return res.status(404).json({ message: 'Not found' });
  if(typeof isActive === 'boolean') u.isActive = isActive;
  await u.save();
  res.json({ id: u.id, isActive: u.isActive });
}

async function setRoles(req,res){
  const id = req.params.id;
  const { roles=[] } = req.body;
  const u = await User.findByPk(id);
  if(!u) return res.status(404).json({ message: 'Not found' });
  const rs = await Role.findAll({ where: { name: roles } });
  await u.setRoles(rs);
  res.json({ id: u.id, roles: rs.map(r=>r.name) });
}

module.exports = { listUsers, updateUser, setRoles };
