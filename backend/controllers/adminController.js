const User = require('../models/User');
const AgentRequest = require('../models/AgentRequest');
const Property = require('../models/Property');

// @desc    Get all agent requests
// @route   GET /api/admin/agent-requests
// @access  Private/Admin
exports.getAgentRequests = async (req, res) => {
    try {
        const { status = 'pending' } = req.query;

        const requests = await AgentRequest.find({ status })
            .populate('userId', 'fullName email phone')
            .populate('reviewedBy', 'fullName email')
            .sort('-createdAt');

        res.json({
            success: true,
            data: requests
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Approve agent request
// @route   PUT /api/admin/agent-requests/:id/approve
// @access  Private/Admin
exports.approveAgentRequest = async (req, res) => {
    try {
        const request = await AgentRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Agent request not found'
            });
        }

        if (request.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'This request has already been reviewed'
            });
        }

        // Update request
        request.status = 'approved';
        request.reviewedBy = req.user.id;
        request.reviewedAt = Date.now();
        await request.save();

        // Update user role and approval status
        await User.findByIdAndUpdate(request.userId, {
            role: 'agent',
            isApproved: true
        });

        res.json({
            success: true,
            data: request
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Reject agent request
// @route   PUT /api/admin/agent-requests/:id/reject
// @access  Private/Admin
exports.rejectAgentRequest = async (req, res) => {
    try {
        const { reason } = req.body;

        const request = await AgentRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Agent request not found'
            });
        }

        if (request.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'This request has already been reviewed'
            });
        }

        // Update request
        request.status = 'rejected';
        request.reviewedBy = req.user.id;
        request.reviewedAt = Date.now();
        request.rejectionReason = reason;
        await request.save();

        res.json({
            success: true,
            data: request
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
    try {
        const { role, page = 1, limit = 20 } = req.query;

        let query = {};
        if (role) query.role = role;

        const users = await User.find(query)
            .select('-password')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort('-createdAt');

        const count = await User.countDocuments(query);

        res.json({
            success: true,
            data: users,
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

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Don't allow deleting admin users
        if (user.role === 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Cannot delete admin users'
            });
        }

        // Delete user's properties
        await Property.deleteMany({ owner: req.params.id });

        // Delete agent request if exists
        if (user.agentRequestId) {
            await AgentRequest.findByIdAndDelete(user.agentRequestId);
        }

        await user.deleteOne();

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

// @desc    Get all properties (including pending)
// @route   GET /api/admin/properties
// @access  Private/Admin
exports.getAllProperties = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        let query = {};
        if (status) query.status = status;

        const properties = await Property.find(query)
            .populate('owner', 'fullName email role')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort('-createdAt');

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

// @desc    Delete property
// @route   DELETE /api/admin/properties/:id
// @access  Private/Admin
exports.deleteProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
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

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalAgents = await User.countDocuments({ role: 'agent', isApproved: true });
        const totalLandlords = await User.countDocuments({ role: 'landlord' });
        const totalProperties = await Property.countDocuments();
        const activeProperties = await Property.countDocuments({ status: 'active' });
        const pendingAgentRequests = await AgentRequest.countDocuments({ status: 'pending' });

        res.json({
            success: true,
            data: {
                totalUsers,
                totalAgents,
                totalLandlords,
                totalProperties,
                activeProperties,
                pendingAgentRequests
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
