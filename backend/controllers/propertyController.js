const Property = require('../models/Property');

// @desc    Get all properties
// @route   GET /api/properties
// @access  Public
exports.getProperties = async (req, res) => {
    try {
        const {
            propertyType,
            category,
            minPrice,
            maxPrice,
            city,
            bedrooms,
            search,
            page = 1,
            limit = 10,
            sort = '-createdAt'
        } = req.query;

        // Build query
        let query = { status: 'active' };

        if (propertyType) query.propertyType = propertyType;
        if (category) query.category = category;
        if (city) query['location.city'] = new RegExp(city, 'i');
        if (bedrooms) query.bedrooms = { $gte: parseInt(bedrooms) };

        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = parseFloat(minPrice);
            if (maxPrice) query.price.$lte = parseFloat(maxPrice);
        }

        if (search) {
            query.$or = [
                { title: new RegExp(search, 'i') },
                { description: new RegExp(search, 'i') },
                { 'location.address': new RegExp(search, 'i') }
            ];
        }

        // Execute query with pagination
        const properties = await Property.find(query)
            .populate('owner', 'fullName email phone avatar')
            .sort(sort)
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Property.countDocuments(query);

        res.json({
            success: true,
            data: properties,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(count / limit),
                totalItems: count
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
exports.getProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id)
            .populate('owner', 'fullName email phone avatar role');

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        res.json({
            success: true,
            data: property
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create property
// @route   POST /api/properties
// @access  Private (Agent/Landlord)
exports.createProperty = async (req, res) => {
    try {
        // Check if user is agent or landlord
        if (!['agent', 'landlord'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Only agents and landlords can create properties'
            });
        }

        // Check if agent is approved
        if (req.user.role === 'agent' && !req.user.isApproved) {
            return res.status(403).json({
                success: false,
                message: 'Your agent account must be approved first'
            });
        }

        // Add owner to request body
        req.body.owner = req.user.id;
        req.body.ownerType = req.user.role;

        // Add images if uploaded
        if (req.files) {
            req.body.images = req.files.map(file => file.path);
        }

        const property = await Property.create(req.body);

        res.status(201).json({
            success: true,
            data: property
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private (Owner)
exports.updateProperty = async (req, res) => {
    try {
        let property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        // Check ownership
        if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this property'
            });
        }

        // Add new images if uploaded
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => file.path);
            req.body.images = [...(property.images || []), ...newImages];
        }

        property = await Property.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.json({
            success: true,
            data: property
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (Owner)
exports.deleteProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        // Check ownership
        if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this property'
            });
        }

        await property.deleteOne();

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
};

// @desc    Get nearby properties
// @route   GET /api/properties/nearby
// @access  Public
exports.getNearbyProperties = async (req, res) => {
    try {
        const { latitude, longitude, maxDistance = 10000 } = req.query; // maxDistance in meters

        if (!latitude || !longitude) {
            return res.status(400).json({
                success: false,
                message: 'Please provide latitude and longitude'
            });
        }

        const properties = await Property.find({
            status: 'active',
            'location.coordinates': {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [parseFloat(longitude), parseFloat(latitude)]
                    },
                    $maxDistance: parseInt(maxDistance)
                }
            }
        }).populate('owner', 'fullName email phone avatar');

        res.json({
            success: true,
            data: properties
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
