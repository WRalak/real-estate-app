const User = require('../models/User');
const Property = require('../models/Property');
const Engagement = require('../models/Engagement');

// @desc    Get all agents
// @route   GET /api/agents
// @access  Public
exports.getAgents = async (req, res) => {
    try {
        const { search, page = 1, limit = 10 } = req.query;

        let query = { role: 'agent', isApproved: true };

        if (search) {
            query.$or = [
                { fullName: new RegExp(search, 'i') },
                { email: new RegExp(search, 'i') }
            ];
        }

        const agents = await User.find(query)
            .select('-password')
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await User.countDocuments(query);

        res.json({
            success: true,
            data: agents,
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

// @desc    Get agent details
// @route   GET /api/agents/:id
// @access  Public
exports.getAgent = async (req, res) => {
    try {
        const agent = await User.findOne({
            _id: req.params.id,
            role: 'agent',
            isApproved: true
        }).select('-password');

        if (!agent) {
            return res.status(404).json({
                success: false,
                message: 'Agent not found'
            });
        }

        res.json({
            success: true,
            data: agent
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get agent properties
// @route   GET /api/agents/:id/properties
// @access  Public
exports.getAgentProperties = async (req, res) => {
    try {
        const properties = await Property.find({
            owner: req.params.id,
            ownerType: 'agent',
            status: 'active'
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

// @desc    Engage with agent
// @route   POST /api/agents/engage
// @access  Private
exports.engageAgent = async (req, res) => {
    try {
        const { targetUserId, propertyId, message } = req.body;

        // Check if target user is agent or landlord
        const targetUser = await User.findById(targetUserId);
        if (!targetUser || !['agent', 'landlord'].includes(targetUser.role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid target user'
            });
        }

        const engagement = await Engagement.create({
            user: req.user.id,
            targetUser: targetUserId,
            property: propertyId || null,
            message
        });

        await engagement.populate('user', 'fullName email phone');
        await engagement.populate('targetUser', 'fullName email phone');
        if (propertyId) {
            await engagement.populate('property', 'title price');
        }

        // Notify target user via Email and SMS
        const sendEmail = require('../utils/mailService');
        const sendSMS = require('../utils/smsService');

        // Send Email
        await sendEmail({
            email: engagement.targetUser.email,
            subject: `New Inquiry on ${engagement.property ? engagement.property.title : 'Application'}`,
            message: `Hi ${engagement.targetUser.fullName}, you have a new inquiry from ${engagement.user.fullName}. \n\nMessage: ${message}`,
            html: `<h1>New Inquiry</h1><p>You have a new inquiry from <b>${engagement.user.fullName}</b>.</p><p><b>Message:</b> ${message}</p>`
        });

        // Send SMS
        if (engagement.targetUser.phone) {
            await sendSMS(
                engagement.targetUser.phone,
                `RealEstateApp: New inquiry from ${engagement.user.fullName} for ${engagement.property ? engagement.property.title : 'your profile'}.`
            );
        }

        res.status(201).json({
            success: true,
            data: engagement
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get user engagements
// @route   GET /api/agents/engagements
// @access  Private
exports.getEngagements = async (req, res) => {
    try {
        const engagements = await Engagement.find({
            $or: [
                { user: req.user.id },
                { targetUser: req.user.id }
            ]
        })
            .populate('user', 'fullName email phone')
            .populate('targetUser', 'fullName email phone')
            .populate('property', 'title price images')
            .sort('-createdAt');

        res.json({
            success: true,
            data: engagements
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
