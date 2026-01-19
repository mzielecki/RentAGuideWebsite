/**
 * @openapi
 * tags:
 *   name: Reservations
 *   description: Make, view, and manage guide reservations
 *
 * /reservations:
 *   get:
 *     summary: "List reservations (user: own; admin: all with filters)"
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema: { type: string }
 *         description: "use 'me' for current user"
 *       - in: query
 *         name: qEmail
 *         schema: { type: string }
 *         description: Admin filter by user email
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [NOT_CONFIRMED, CONFIRMED, CANCELLED] }
 *         description: Filter by reservation status
 *     responses:
 *       200: { description: OK }
 *   post:
 *     summary: Create a new reservation
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [guideId, start, end]
 *             properties:
 *               guideId: { type: integer, example: 1 }
 *               start: { type: string, format: date-time, example: "2025-11-01T09:00:00Z" }
 *               end:   { type: string, format: date-time, example: "2025-11-01T13:00:00Z" }
 *     responses:
 *       201: { description: Created }
 *
 * /reservations/{id}/confirm:
 *   patch:
 *     summary: Pay & confirm reservation (owner or admin)
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Confirmed }
 *
 * /reservations/{id}/cancel:
 *   patch:
 *     summary: Cancel reservation (owner or admin, 24h rule)
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Cancelled }
 */

const { Router } = require('express');
const { createReservation, confirmReservation, createBatch, listReservations, cancelReservation } = require('../controllers/reservations.controller');
const { requireAuth } = require('../middleware/auth');
const { reservationRules } = require('../utils/validators');
const { validationResult } = require('express-validator');

const r = Router();

r.get('/', requireAuth, listReservations);

r.post('/', requireAuth, reservationRules, (req,res,next)=>{
  const errors = validationResult(req); if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
}, createReservation);

r.patch('/:id/confirm', requireAuth, confirmReservation);
r.post('/batch', requireAuth, createBatch);
r.patch('/:id/cancel', requireAuth, cancelReservation);

module.exports = r;
