const express = require('express');
const router = express.Router();
const { createCheckoutSession, stripeWebhook } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// Create checkout session
router.post('/create-checkout-session', protect, createCheckoutSession);

// Webhook (Note: this should use express.raw() middleware in server.js)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

module.exports = router;
