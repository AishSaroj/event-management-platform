
const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({

    // Event for which the attendee registered
    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },

    // Organization hosting the event
    organization: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organization',
        required: true
    },

    // Attendee information
    attendeeName: {
        type: String,
        required: true,
        trim: true
    },

    attendeeEmail: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },

    attendeePhone: {
        type: String,
        required: true,
        trim: true
    },

    // Selected ticket category
    ticketCategory: {
        type: mongoose.Schema.Types.ObjectId,
        required: false
    },

    // Ticket information snapshot at registration time
    ticketName: {
        type: String,
        trim: true,
        default: ''
    },

    ticketPrice: {
        type: Number,
        min: 0,
        default: 0
    },

    // Additional answers from custom registration fields
    responses: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },

    // Registration status
    status: {
        type: String,
        enum: ['Confirmed', 'Cancelled', 'Pending'],
        default: 'Confirmed'
    },

    // Unique registration reference
    registrationNumber: {
        type: String,
        required: true,
        unique: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Registration', registrationSchema);
