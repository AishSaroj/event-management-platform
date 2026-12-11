
const mongoose = require('mongoose');

// REGISTRATION FORM FIELD SCHEMA
const formFieldSchema = new mongoose.Schema({
    label: {
        type: String,
        required: true,
        trim: true
    },

    fieldKey: {
        type: String,
        required: true,
        trim: true
    },

    fieldType: {
        type: String,
        enum: [
            'text',
            'email',
            'number',
            'phone',
            'textarea',
            'dropdown',
            'checkbox'
        ],
        required: true
    },

    placeholder: {
        type: String,
        default: ''
    },

    required: {
        type: Boolean,
        default: false
    },

    options: {
        type: [String],
        default: []
    },

    order: {
        type: Number,
        default: 0
    }
});

// REGISTRATION FORM SCHEMA
const registrationFormSchema = new mongoose.Schema({
    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true,
        unique: true
    },

    title: {
        type: String,
        default: 'Event Registration Form'
    },

    description: {
        type: String,
        default: ''
    },

    fields: {
        type: [formFieldSchema],
        default: []
    },

    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model(
    'RegistrationForm',
    registrationFormSchema
);
