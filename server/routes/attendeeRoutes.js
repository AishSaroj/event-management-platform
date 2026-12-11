
const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    getEventAttendees,
    getAttendeeById,
    updateAttendeeStatus,
    deleteAttendee
} = require('../controllers/attendeeController');

// All attendee routes require authentication
router.use(protect);

// GET all attendees for an event
router.get(
    '/events/:eventId/attendees',
    getEventAttendees
);

// GET individual attendee details
router.get(
    '/events/:eventId/attendees/:registrationId',
    getAttendeeById
);

// UPDATE attendee registration status
router.put(
    '/events/:eventId/attendees/:registrationId/status',
    updateAttendeeStatus
);

// DELETE attendee registration
router.delete(
    '/events/:eventId/attendees/:registrationId',
    deleteAttendee
);

module.exports = router;
