const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const {
    getAgentRequests,
    approveAgentRequest,
    rejectAgentRequest,
    getUsers,
    deleteUser,
    getAllProperties,
    deleteProperty,
    getDashboardStats
} = require('../controllers/adminController');

// All routes are admin only
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/agent-requests', getAgentRequests);
router.put('/agent-requests/:id/approve', approveAgentRequest);
router.put('/agent-requests/:id/reject', rejectAgentRequest);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.get('/properties', getAllProperties);
router.delete('/properties/:id', deleteProperty);

module.exports = router;
