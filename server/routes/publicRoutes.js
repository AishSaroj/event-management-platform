
const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');

const Event = require('../models/Event');
const RegistrationForm = require('../models/RegistrationForm');

const {
    registerAttendee
} = require('../controllers/registrationController');

// GET PUBLIC LANDING PAGE
router.get('/events/:id/landing-page', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            'landingPage.isPublished': true,
            status: 'Published'
        }).select(
            'eventName description eventDate startTime endTime venue address banner landingPage'
        );

        if (!event) {
            return res.status(404).json({
                message: 'Published event landing page not found.'
            });
        }

        const landingPage = event.landingPage.toObject();

        landingPage.sections = (landingPage.sections || [])
            .filter(section => section.isVisible === true)
            .sort((a, b) => a.order - b.order);

        return res.status(200).json({
            message: 'Public landing page fetched successfully.',
            event: {
                id: event._id,
                eventName: event.eventName,
                description: event.description,
                eventDate: event.eventDate,
                startTime: event.startTime,
                endTime: event.endTime,
                venue: event.venue,
                address: event.address,
                banner: event.banner
            },
            landingPage
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error fetching public landing page.',
            error: error.message
        });
    }
});

// GET PUBLIC REGISTRATION FORM AND TICKET CATEGORIES
router.get('/events/:id/registration-form', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        // CHECK PUBLISHED EVENT
        const event = await Event.findOne({
            _id: id,
            status: 'Published',
            'landingPage.isPublished': true
        }).select(
            'eventName description eventDate startTime endTime venue address ticketCategories'
        );

        if (!event) {
            return res.status(404).json({
                message: 'Published event not found.'
            });
        }

        // FETCH ACTIVE REGISTRATION FORM
        const form = await RegistrationForm.findOne({
            event: id,
            isActive: true
        });

        if (!form) {
            return res.status(404).json({
                message: 'Registration form is not available.'
            });
        }

        // FETCH AVAILABLE TICKET CATEGORIES
        const ticketCategories = (event.ticketCategories || [])
            .filter(ticket => ticket.isActive)
            .map(ticket => ({
                id: ticket._id,
                name: ticket.name,
                description: ticket.description,
                price: ticket.price,
                capacity: ticket.capacity,
                sold: ticket.sold,
                available: Math.max(
                    0,
                    ticket.capacity - ticket.sold
                ),
                isAvailable: ticket.capacity > ticket.sold
            }));

        // SORT REGISTRATION FIELDS
        const fields = form.fields
            .slice()
            .sort((a, b) => a.order - b.order)
            .map(field => ({
                label: field.label,
                fieldKey: field.fieldKey,
                fieldType: field.fieldType,
                placeholder: field.placeholder,
                required: field.required,
                options: field.options,
                order: field.order
            }));

        return res.status(200).json({
            message: 'Public registration form fetched successfully.',
            event: {
                id: event._id,
                eventName: event.eventName,
                description: event.description,
                eventDate: event.eventDate,
                startTime: event.startTime,
                endTime: event.endTime,
                venue: event.venue,
                address: event.address
            },
            ticketCategories,
            form: {
                title: form.title,
                description: form.description,
                fields
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error fetching public registration form.',
            error: error.message
        });
    }
});

// PUBLIC EVENT REGISTRATION
router.post('/events/:id/register', registerAttendee);

module.exports = router;
