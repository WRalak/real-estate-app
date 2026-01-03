const mongoose = require('mongoose');

const engagementSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    targetUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    property: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
        default: null
    },
    message: {
        type: String,
        required: [true, 'Message is required'],
        maxlength: [1000, 'Message cannot exceed 1000 characters']
    },
    status: {
        type: String,
        enum: ['pending', 'responded', 'closed'],
        default: 'pending'
    }
}, {
    timestamps: true
});

// Index for efficient queries
engagementSchema.index({ user: 1, createdAt: -1 });
engagementSchema.index({ targetUser: 1, status: 1 });

module.exports = mongoose.model('Engagement', engagementSchema);
