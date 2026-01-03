const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AgentRequest = require('../models/AgentRequest');
const config = require('../config/config');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, config.jwtSecret, {
        expiresIn: config.jwtExpire
    });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { email, password, fullName, phone, role } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Validate role
        const allowedRoles = ['user', 'landlord'];
        if (role && !allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role. Use "user" or "landlord"'
            });
        }

        // Create user
        const user = await User.create({
            email,
            password,
            fullName,
            phone,
            role: role || 'user'
        });

        // Generate token
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            data: {
                id: user._id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                isApproved: user.isApproved,
                token
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate email & password
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Check for user
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if password matches
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate token
        const token = generateToken(user._id);

        res.json({
            success: true,
            data: {
                id: user._id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                isApproved: user.isApproved,
                token
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Request agent approval
// @route   POST /api/auth/request-agent
// @access  Private
exports.requestAgent = async (req, res) => {
    try {
        const { businessName, licenseNumber } = req.body;

        // Check if user already has a request
        const existingRequest = await AgentRequest.findOne({ userId: req.user.id });
        if (existingRequest) {
            return res.status(400).json({
                success: false,
                message: 'You already have a pending agent request'
            });
        }

        // Create agent request
        const agentRequest = await AgentRequest.create({
            userId: req.user.id,
            businessName,
            licenseNumber,
            documents: req.files ? req.files.map(file => file.path) : []
        });

        // Update user
        await User.findByIdAndUpdate(req.user.id, {
            agentRequestId: agentRequest._id
        });

        res.status(201).json({
            success: true,
            data: agentRequest
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
