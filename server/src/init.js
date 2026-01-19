require('dotenv').config();
const bcrypt = require('bcryptjs');

const { sequelize, User, Role } = require('./models');

(async () => {
  try {
    // wipe & recreate tables
    await sequelize.sync({ force: true });

    // create roles
    const [userRole]  = await Role.findOrCreate({ where: { name: 'USER' },  defaults: { name: 'USER' } });
    const [adminRole] = await Role.findOrCreate({ where: { name: 'ADMIN' }, defaults: { name: 'ADMIN' } });

    // seed admin
    const admin = await User.create({
      email: 'admin@gmail.com',
      name: 'Admin',
      passwordHash: await bcrypt.hash('Admin123', 10),
      isActive: true
    });
    await admin.addRoles([adminRole, userRole]);

    // seed regular user
    const user = await User.create({
      email: 'user@gmail.com',
      name: 'User',
      passwordHash: await bcrypt.hash('User123', 10),
      isActive: true
    });
    await user.addRole(userRole);

    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
