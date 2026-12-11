
const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema(
    {
        organizationName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        // Password reset fields
        resetPasswordToken: {
            type: String,
            default: null
        },

        resetPasswordExpires: {
            type: Date,
            default: null
        },

        phone: {
            type: String,
            required: true
        },

        website: {
            type: String,
            default: ''
        },

        logo: {
            type: String,
            default: ''
        },

        description: {
            type: String,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

const Organization = mongoose.model(
    'Organization',
    organizationSchema
);

module.exports = Organization;
