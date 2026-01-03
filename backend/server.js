require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/database');
const config = require('./config/config');

// Initialize express
const app = express();

// Connect to database
connectDB();

// Middleware
app.use(helmet());
app.use(cors());
// Serve static files (uploads)
app.use('/uploads', express.static(config.uploadPath));

// Special handling for Stripe Webhook (needs raw body)
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

// Regular Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/properties', require('./routes/properties'));
app.use('/api/agents', require('./routes/agents'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/users', require('./routes/users'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/payments', require('./routes/payments'));

// Welcome route
app.get('/', (req, res) => {
    res.json({
        message: 'Real Estate Multi-Tenancy API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            properties: '/api/properties',
            agents: '/api/agents',
            admin: '/api/admin',
            users: '/api/users',
            favorites: '/api/favorites',
            payments: '/api/payments'
        }
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Server Error'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

const PORT = config.port;

app.listen(PORT, () => {
    console.log(`Server running in ${config.nodeEnv} mode on port ${PORT}`);
});

module.exports = app;
