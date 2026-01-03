const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
    register,
    login,
    requestAgent,
    getMe
} = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/request-agent', protect, upload.array('documents', 5), requestAgent);
router.get('/me', protect, getMe);

module.exports = router;
