const { Reservation, Guide, User } = require('../models');
const { Op } = require('sequelize');

async function createReservation(req,res){
  const { guideId, start, end } = req.body;
  const userId = req.user.id;

  const g = await Guide.findByPk(guideId);
  if(!g || !g.isActive) return res.status(404).json({ message:'Guide not found' });

  const s = new Date(start), e = new Date(end);
  if(!(s < e)) return res.status(400).json({ message:'Bad time' });

  const hours = Math.ceil((e - s)/3600000);
  const totalPrice = hours * g.pricePerHour;

  const r = await Reservation.create({ userId, guideId, start:s, end:e, status:'NOT_CONFIRMED', totalPrice });
  res.status(201).json({ ...r.toJSON(), links:[
    { rel:'confirm', href:`/api/reservations/${r.id}/confirm` },
    { rel:'cancel', href:`/api/reservations/${r.id}/cancel` }
  ]});
}

async function confirmReservation(req,res){
  const id = req.params.id;
  const r = await Reservation.findByPk(id);
  if(!r) return res.status(404).json({ message:'Not found' });
  if (r.userId !== req.user.id && !(req.user.roles||[]).includes('ADMIN'))
    return res.status(403).json({ message:'No permission' });

  if (r.status === 'CONFIRMED') return res.json({ message: 'Already confirmed' });

  const overlaps = await Reservation.count({
    where: {
      guideId: r.guideId,
      status: 'CONFIRMED',
      [Op.or]: [
        { start: { [Op.lt]: r.end } },
        { end: { [Op.gt]: r.start } }
      ]
    }
  });
  if (overlaps > 0) return res.status(409).json({ message: 'Time slot not available anymore' });

  r.status = 'CONFIRMED';
  await r.save();
  res.json({ message:'Confirmed', id: r.id });
}

async function createBatch(req,res){
  const items = req.body.items || [];
  if(!Array.isArray(items) || !items.length) return res.status(400).json({ message:'No items' });
  return res.status(201).json({ ok:true });
}

async function listReservations(req,res){
  const { guideId, from, to, limit=20, offset=0, status, qEmail } = req.query;
  const isAdmin = (req.user.roles||[]).includes('ADMIN');

  const where = {};
  if(!isAdmin) where.userId = req.user.id;
  if(guideId) where.guideId = +guideId;
  if(status) where.status = status;
  if(from) where.start = { [Op.gte]: new Date(from) };
  if(to) where.end = { ...(where.end||{}), [Op.lte]: new Date(to) };

  const include = [{ model: User, attributes:['id','email'] }];

  if(isAdmin && qEmail && qEmail.trim()){
    include[0].where = { email: { [Op.like]: `%${qEmail.trim()}%` } };
    include[0].required = true;
  }

  const { rows, count } = await Reservation.findAndCountAll({
    where, include, limit:+limit, offset:+offset, order:[['start','DESC']]
  });

  const items = rows.map(r => {
    const obj = r.toJSON();
    obj.userEmail = obj.user?.email || null;
    return obj;
  });

  res.json({ total: count, items });
}

async function cancelReservation(req,res){
  const id = req.params.id;
  const r = await Reservation.findByPk(id);
  if(!r) return res.status(404).json({ message:'Not found' });
  const isOwner = r.userId === req.user.id;
  const isAdmin = (req.user.roles||[]).includes('ADMIN');
  if(!isOwner && !isAdmin) return res.status(403).json({ message:'No permission' });
  const now = new Date();
  const hours = (new Date(r.start) - now)/3600000;
  if(hours < 24) return res.status(400).json({ message:'Only 24h before start' });
  r.status = 'CANCELLED';
  await r.save();
  res.json({ message:'Cancelled' });
}

module.exports = { createReservation, confirmReservation, createBatch, listReservations, cancelReservation };
