const mongoose = require('mongoose');
const config = require('./config/env');
const app = require('./app');

mongoose
  .connect(config.mongoUri)
  .then(() => {
    console.log('Connected to the database');
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to the database:', err);
    process.exit(1);
  });
