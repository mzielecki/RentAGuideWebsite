const { sequelize } = require('../config/db');
const { DataTypes } = require('sequelize');

// User model
const User = sequelize.define('user', {
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  name: { type: DataTypes.STRING }
});

// Roles
const Role = sequelize.define('role', { name: { type: DataTypes.STRING, allowNull: false } });
const UserRole = sequelize.define('user_role', {});

// Guide model
const Guide = sequelize.define('guide', {
  name: { type: DataTypes.STRING, allowNull: false },
  country: { type: DataTypes.STRING, allowNull: false, defaultValue: 'Poland' },
  city: { type: DataTypes.STRING, allowNull: false },
  languages: { type: DataTypes.TEXT, allowNull: false, defaultValue: '[]' }, // JSON in text
  pricePerHour: { type: DataTypes.FLOAT, allowNull: false },
  ratingAvg: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
  description: { type: DataTypes.TEXT },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true }
});

// Guide availability windows
const GuideAvailability = sequelize.define('guide_availability', {
  start: { type: DataTypes.DATE, allowNull: false },
  end: { type: DataTypes.DATE, allowNull: false }
});

// Reservations
const Reservation = sequelize.define('reservation', {
  start: { type: DataTypes.DATE, allowNull: false },
  end: { type: DataTypes.DATE, allowNull: false },
  status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'NOT_CONFIRMED' }, // NOT_CONFIRMED | CONFIRMED | CANCELLED
  totalPrice: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 }
});

// Relations
User.belongsToMany(Role, { through: UserRole });
Role.belongsToMany(User, { through: UserRole });

Guide.hasMany(GuideAvailability, { onDelete: 'CASCADE' });
GuideAvailability.belongsTo(Guide);

User.hasMany(Reservation, { onDelete: 'CASCADE' });
Reservation.belongsTo(User);

Guide.hasMany(Reservation, { onDelete: 'CASCADE' });
Reservation.belongsTo(Guide);

module.exports = { sequelize, User, Role, UserRole, Guide, GuideAvailability, Reservation };
