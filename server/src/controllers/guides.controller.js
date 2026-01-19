const { Guide } = require('../models');
const { Op } = require('sequelize');
const { inventoryEmit } = require('../sse/inventory');

function parseJSON(text){ try{ return JSON.parse(text); }catch(e){ return []; } }

async function listGuides(req,res){
  let { country, city, language, minPrice, maxPrice, limit=20, offset=0, sort } = req.query;

  const where = { isActive: true };

  if (country && country.trim()) {
    where.country = { [Op.like]: `%${country.trim()}%` };
  }
  if (city && city.trim()) {
    where.city = { [Op.like]: `%${city.trim()}%` };
  }
  if (language && language.trim()) {
    where.languages = { [Op.like]: `%${language.trim()}%` };
  }

  if (minPrice !== undefined && minPrice !== '') minPrice = +minPrice;
  else minPrice = undefined;
  if (maxPrice !== undefined && maxPrice !== '') maxPrice = +maxPrice;
  else maxPrice = undefined;

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.pricePerHour = {};
    if (minPrice !== undefined) where.pricePerHour[Op.gte] = minPrice;
    if (maxPrice !== undefined) where.pricePerHour[Op.lte] = maxPrice;
  }

  const order = sort
    ? sort.split(',').map(f => f.startsWith('-') ? [f.slice(1),'DESC'] : [f,'ASC'])
    : [['ratingAvg','DESC']];

  const { rows, count } = await Guide.findAndCountAll({ where, limit:+limit, offset:+offset, order });

  const items = rows.map(g => {
    const pojo = g.toJSON();
    pojo.languages = parseJSON(pojo.languages);
    pojo.links = [
      { rel:'self', href:`/api/guides/${pojo.id}` },
      { rel:'availability', href:`/api/guides/${pojo.id}/availability` }
    ];
    return pojo;
  });

  res.json({ total: count, items, links: [{ rel:'self', href:'/api/guides' }] });
}


async function getGuide(req,res){
  const id = req.params.id;
  const g = await Guide.findByPk(id);
  if(!g) return res.status(404).json({ message:'Not found' });
  const pojo = g.toJSON();
  pojo.languages = parseJSON(pojo.languages);
  pojo.links = [
    { rel:'availability', href:`/api/guides/${pojo.id}/availability` },
    { rel:'reservations', href:`/api/guides/${pojo.id}/reservations` }
  ];
  res.json(pojo);
}

async function createGuide(req,res){
  const { name, country='Poland', city, languages=[], pricePerHour, ratingAvg=0, description='' } = req.body;
  const g = await Guide.create({
    name, country, city,
    languages: JSON.stringify(languages),
    pricePerHour, ratingAvg, description, isActive:true
  });
  inventoryEmit('guide-created', { guide: g });
  res.status(201).json(g);
}

async function updateGuide(req,res){
  const id = req.params.id;
  const g = await Guide.findByPk(id);
  if(!g) return res.status(404).json({ message:'Not found' });
  const payload = { ...req.body };
  if(payload.languages) payload.languages = JSON.stringify(payload.languages);
  await g.update(payload);
  inventoryEmit('guide-updated', { guide: g });
  res.json(g);
}

async function deleteGuide(req,res){
  const id = req.params.id;
  const g = await Guide.findByPk(id);
  if(!g) return res.status(404).json({ message:'Not found' });
  await g.destroy();
  inventoryEmit('guide-deleted', { guideId: id });
  res.json({ ok:true });
}

async function availability(req,res){
  const id = req.params.id;
  const { from, to } = req.query;
  const g = await Guide.findByPk(id);
  if(!g) return res.status(404).json({ message:'Not found' });
  const where = { guideId: g.id };
  if(from && to){
    where.start = { [Op.gte]: new Date(from) };
    where.end = { [Op.lte]: new Date(to) };
  }
  const slots = await GuideAvailability.findAll({ where });
  res.json(slots);
}

async function reservationsByGuide(req,res){
  const id = req.params.id;
  const g = await Guide.findByPk(id);
  if(!g) return res.status(404).json({ message:'Not found' });
  const rs = await Reservation.findAll({ where: { guideId: g.id } });
  res.json(rs);
}

module.exports = { listGuides, getGuide, createGuide, updateGuide, deleteGuide, availability, reservationsByGuide };
