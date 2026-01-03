const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/auth');
const { authorize, requireApprovedAgent } = require('../middleware/roleCheck');
const upload = require('../middleware/upload');
const {
    getProperties,
    getProperty,
    createProperty,
    updateProperty,
    deleteProperty,
    getNearbyProperties
} = require('../controllers/propertyController');

router.get('/', optionalAuth, getProperties);
router.get('/nearby', optionalAuth, getNearbyProperties);
router.get('/:id', getProperty);
router.post(
    '/',
    protect,
    authorize('agent', 'landlord'),
    requireApprovedAgent,
    upload.array('images', 10),
    createProperty
);
router.put(
    '/:id',
    protect,
    authorize('agent', 'landlord', 'admin'),
    upload.array('images', 10),
    updateProperty
);
router.delete(
    '/:id',
    protect,
    authorize('agent', 'landlord', 'admin'),
    deleteProperty
);

module.exports = router;
