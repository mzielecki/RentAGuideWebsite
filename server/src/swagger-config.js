// server/src/swagger-config.js  (CommonJS)
const swaggerJsdoc = require('swagger-jsdoc');

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'My Web Advanced API',
      version: '1.0.0',
      description: 'API documentation generated with JSDoc + swagger-jsdoc',
    },
    servers: [{ url: 'http://localhost:4000/api' }],
  },
  // JSDoc comments inside your route files
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
module.exports = { swaggerSpec };
