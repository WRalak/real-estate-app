// Role-based authorization middleware
exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this route'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `User role '${req.user.role}' is not authorized to access this route`
            });
        }

        next();
    };
};

// Check if agent is approved
exports.requireApprovedAgent = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }

    if (req.user.role === 'agent' && !req.user.isApproved) {
        return res.status(403).json({
            success: false,
            message: 'Your agent account is not yet approved'
        });
    }

    next();
};

// Check if user owns the resource
exports.checkOwnership = (model) => {
    return async (req, res, next) => {
        try {
            const resource = await model.findById(req.params.id);

            if (!resource) {
                return res.status(404).json({
                    success: false,
                    message: 'Resource not found'
                });
            }

            // Admin can access any resource
            if (req.user.role === 'admin') {
                return next();
            }

            // Check if user owns the resource
            if (resource.owner && resource.owner.toString() !== req.user.id && resource.userId && resource.userId.toString() !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: 'Not authorized to access this resource'
                });
            }

            next();
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }
    };
};
