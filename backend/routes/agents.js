const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    getAgents,
    getAgent,
    getAgentProperties,
    engageAgent,
    getEngagements
} = require('../controllers/agentController');

router.get('/', getAgents);
router.get('/engagements', protect, getEngagements);
router.get('/:id', getAgent);
router.get('/:id/properties', getAgentProperties);
router.post('/engage', protect, engageAgent);

module.exports = router;
