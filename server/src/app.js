require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./config/db');
const routes = require('./routes');
const { inventoryStream } = require('./sse/inventory');

const swaggerUi = require('swagger-ui-express');
const { swaggerSpec } = require('./swagger-config');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// sse
app.get('/inventory/stream', inventoryStream);

// api routes
app.use('/api', routes);

app.get('/api/openapi.json', (req,res)=>res.json(swaggerSpec));

const PORT = process.env.PORT || 4000;
(async () => {
  try {
    await sequelize.sync();
    app.listen(PORT, () => console.log('Server on http://localhost:'+PORT+'\n'));
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
