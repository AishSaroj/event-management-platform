
const express = require('express');
const router = express.Router();

const {
    createEvent,
    getEvents,
    getEventById,
    updateEvent,
    deleteEvent,
    getLandingPage,
    updateLandingPage,
    addLandingPageSection,
    updateLandingPageSection,
    deleteLandingPageSection,
    previewLandingPage,
    publishLandingPage,
    unpublishLandingPage,

    // Ticket Categories
    getTicketCategories,
    addTicketCategory,
    updateTicketCategory,
    deleteTicketCategory
} = require('../controllers/eventController');

const protect = require('../middleware/authMiddleware');

router.use(protect);

// EVENT ROUTES
router.post('/', createEvent);
router.get('/', getEvents);
router.get('/:id', getEventById);
router.put('/:id', updateEvent);
router.delete('/:id', deleteEvent);

// LANDING PAGE ROUTES
router.get('/:id/landing-page', getLandingPage);
router.put('/:id/landing-page', updateLandingPage);

// LANDING PAGE SECTION ROUTES
router.post('/:id/landing-page/sections', addLandingPageSection);

router.put(
    '/:id/landing-page/sections/:sectionId',
    updateLandingPageSection
);

router.delete(
    '/:id/landing-page/sections/:sectionId',
    deleteLandingPageSection
);

// LANDING PAGE PREVIEW
router.get('/:id/landing-page/preview', previewLandingPage);

// PUBLISH LANDING PAGE
router.put('/:id/landing-page/publish', publishLandingPage);

// UNPUBLISH LANDING PAGE
router.put('/:id/landing-page/unpublish', unpublishLandingPage);

// TICKET CATEGORY ROUTES
router.get('/:id/tickets', getTicketCategories);
router.post('/:id/tickets', addTicketCategory);

router.put(
    '/:id/tickets/:ticketId',
    updateTicketCategory
);

router.delete(
    '/:id/tickets/:ticketId',
    deleteTicketCategory
);

module.exports = router;
