/**
 * @openapi
 * /guides:
 *   get:
 *     summary: List guides
 *     parameters:
 *       - in: query
 *         name: country
 *         schema: { type: string }
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: language
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 *   post:
 *     summary: Create a guide (admin)
 *     security: [ { bearerAuth: [] } ]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, country, city, languages, pricePerHour]
 *             properties:
 *               name: { type: string }
 *               country: { type: string }
 *               city: { type: string }
 *               languages: { type: array, items: { type: string } }
 *               pricePerHour: { type: number }
 *     responses:
 *       201: { description: Created }
 *
 * /guides/{id}:
 *   get:
 *     summary: Get guide by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */

const { Router } = require('express');
const { listGuides, getGuide, createGuide, updateGuide, deleteGuide, availability, reservationsByGuide } = require('../controllers/guides.controller');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { guideCreateRules } = require('../utils/validators');
const { validationResult } = require('express-validator');

const r = Router();

r.get('/', listGuides);
r.get('/:id', getGuide);
r.get('/:id/availability', availability);
r.get('/:id/reservations', requireAuth, requireRole('ADMIN'), reservationsByGuide);

r.post('/', requireAuth, requireRole('ADMIN'), guideCreateRules, (req,res,next)=>{
  const errors = validationResult(req); if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
}, createGuide);

r.patch('/:id', requireAuth, requireRole('ADMIN'), updateGuide);
r.delete('/:id', requireAuth, requireRole('ADMIN'), deleteGuide);

module.exports = r;
