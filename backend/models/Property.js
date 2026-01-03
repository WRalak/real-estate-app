const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: [0, 'Price must be a positive number']
    },
    propertyType: {
        type: String,
        enum: ['sale', 'rent'],
        required: [true, 'Property type is required']
    },
    category: {
        type: String,
        enum: ['house', 'apartment', 'land', 'commercial'],
        required: [true, 'Category is required']
    },
    bedrooms: {
        type: Number,
        min: [0, 'Bedrooms must be a positive number'],
        default: 0
    },
    bathrooms: {
        type: Number,
        min: [0, 'Bathrooms must be a positive number'],
        default: 0
    },
    area: {
        type: Number,
        min: [0, 'Area must be a positive number'],
        required: [true, 'Area is required']
    },
    images: [{
        type: String
    }],
    location: {
        address: {
            type: String,
            required: [true, 'Address is required']
        },
        city: {
            type: String,
            required: [true, 'City is required']
        },
        coordinates: {
            latitude: {
                type: Number,
                required: [true, 'Latitude is required'],
                min: -90,
                max: 90
            },
            longitude: {
                type: Number,
                required: [true, 'Longitude is required'],
                min: -180,
                max: 180
            }
        }
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    ownerType: {
        type: String,
        enum: ['agent', 'landlord'],
        required: [true, 'Owner type is required']
    },
    status: {
        type: String,
        enum: ['active', 'pending', 'sold', 'rented'],
        default: 'active'
    }
}, {
    timestamps: true
});

// Create geospatial index for location-based queries
propertySchema.index({ 'location.coordinates': '2dsphere' });

// Index for common queries
propertySchema.index({ status: 1, propertyType: 1, price: 1 });
propertySchema.index({ owner: 1 });

module.exports = mongoose.model('Property', propertySchema);
