const { body, query } = require('express-validator');

const emailRule = body('email').isEmail().withMessage('Email format bad');
const passwordRule = body('password').isLength({ min: 6 }).withMessage('Min 6 chars');

const guideCreateRules = [
  body('name').isString().isLength({ min: 2 }),
  body('country').optional().isString().isLength({ min: 2 }),
  body('city').isString().isLength({ min: 2 }),
  body('languages').isArray({ min: 1 }),
  body('pricePerHour').isFloat({ gt: 0 })
];

const reservationRules = [
  body('guideId').isInt({ gt: 0 }),
  body('start').isISO8601(),
  body('end').isISO8601()
];

const listQueryRules = [
  query('limit').optional().isInt({ min:1, max:100 }),
  query('offset').optional().isInt({ min:0 }),
  query('sort').optional().isString()
];

module.exports = { emailRule, passwordRule, guideCreateRules, reservationRules, listQueryRules };
