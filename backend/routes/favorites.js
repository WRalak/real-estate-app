const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Favorite = require('../models/Favorite');
const Property = require('../models/Property');

// @desc    Get user's favorite properties
// @route   GET /api/favorites
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const favorites = await Favorite.find({ user: req.user.id })
            .populate({
                path: 'property',
                populate: { path: 'owner', select: 'fullName email phone' }
            })
            .sort('-createdAt');

        // Filter out favorites where property was deleted
        const validFavorites = favorites.filter(fav => fav.property != null);

        res.json({
            success: true,
            data: validFavorites.map(fav => fav.property)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @desc    Add property to favorites
// @route   POST /api/favorites/:propertyId
// @access  Private
router.post('/:propertyId', protect, async (req, res) => {
    try {
        const property = await Property.findById(req.params.propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        // Check if already favorited
        const existing = await Favorite.findOne({
            user: req.user.id,
            property: req.params.propertyId
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'Property already in favorites'
            });
        }

        const favorite = await Favorite.create({
            user: req.user.id,
            property: req.params.propertyId
        });

        res.status(201).json({
            success: true,
            data: favorite
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @desc    Remove property from favorites
// @route   DELETE /api/favorites/:propertyId
// @access  Private
router.delete('/:propertyId', protect, async (req, res) => {
    try {
        const favorite = await Favorite.findOneAndDelete({
            user: req.user.id,
            property: req.params.propertyId
        });

        if (!favorite) {
            return res.status(404).json({
                success: false,
                message: 'Favorite not found'
            });
        }

        res.json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @desc    Check if property is favorited
// @route   GET /api/favorites/check/:propertyId
// @access  Private
router.get('/check/:propertyId', protect, async (req, res) => {
    try {
        const favorite = await Favorite.findOne({
            user: req.user.id,
            property: req.params.propertyId
        });

        res.json({
            success: true,
            data: { isFavorited: !!favorite }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
