const express = require('express');
const morgan = require('morgan');
const corsMiddleware = require('./config/cors');

const app = express();
app.use(corsMiddleware);
app.use(express.json());
app.use(morgan('dev'));

app.use('/api', require('./routes/api'));

module.exports = app;