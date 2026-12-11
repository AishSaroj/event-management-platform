
const Event = require('../models/Event');
const mongoose = require('mongoose');

// CREATE EVENT
const createEvent = async (req, res) => {
    try {
        const {
            eventName,
            description,
            eventDate,
            startTime,
            endTime,
            venue,
            address,
            banner,
            status
        } = req.body;

        if (
            !eventName ||
            !description ||
            !eventDate ||
            !startTime ||
            !endTime ||
            !venue
        ) {
            return res.status(400).json({
                message: 'Please provide all required event fields.'
            });
        }

        const event = await Event.create({
            eventName,
            description,
            eventDate,
            startTime,
            endTime,
            venue,
            address,
            banner,
            status,
            organization: req.organizationId
        });

        res.status(201).json({
            message: 'Event created successfully.',
            event
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error creating event.',
            error: error.message
        });
    }
};


// GET ALL EVENTS OF LOGGED-IN ORGANIZATION
const getEvents = async (req, res) => {
    try {
        const events = await Event.find({
            organization: req.organizationId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: 'Events fetched successfully.',
            count: events.length,
            events
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching events.',
            error: error.message
        });
    }
};


// GET SINGLE EVENT
const getEventById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        res.status(200).json({
            message: 'Event fetched successfully.',
            event
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching event.',
            error: error.message
        });
    }
};


// UPDATE EVENT
const updateEvent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const allowedFields = [
            'eventName',
            'description',
            'eventDate',
            'startTime',
            'endTime',
            'venue',
            'address',
            'banner',
            'status'
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: 'Please provide at least one field to update.'
            });
        }

        const event = await Event.findOneAndUpdate(
            {
                _id: id,
                organization: req.organizationId
            },
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        res.status(200).json({
            message: 'Event updated successfully.',
            event
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error updating event.',
            error: error.message
        });
    }
};


// DELETE EVENT
const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const event = await Event.findOneAndDelete({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        res.status(200).json({
            message: 'Event deleted successfully.'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error deleting event.',
            error: error.message
        });
    }
};


// GET EVENT LANDING PAGE
const getLandingPage = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        res.status(200).json({
            message: 'Landing page fetched successfully.',
            eventId: event._id,
            eventName: event.eventName,
            landingPage: event.landingPage
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching landing page.',
            error: error.message
        });
    }
};


// UPDATE EVENT LANDING PAGE
const updateLandingPage = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const {
            template,
            heading,
            subheading,
            heroImage,
            highlights,
            theme
        } = req.body;

        // Validate template
        if (
            template !== undefined &&
            !['modern', 'classic', 'minimal'].includes(template)
        ) {
            return res.status(400).json({
                message: 'Invalid landing page template.'
            });
        }

        // Update landing page fields
        if (template !== undefined) {
            event.landingPage.template = template;
        }

        if (heading !== undefined) {
            event.landingPage.heading = heading;
        }

        if (subheading !== undefined) {
            event.landingPage.subheading = subheading;
        }

        if (heroImage !== undefined) {
            event.landingPage.heroImage = heroImage;
        }

        if (highlights !== undefined) {
            if (!Array.isArray(highlights)) {
                return res.status(400).json({
                    message: 'Highlights must be an array.'
                });
            }

            event.landingPage.highlights = highlights;
        }

        // Update theme without removing existing theme values
        if (theme !== undefined) {
            if (
                typeof theme !== 'object' ||
                theme === null ||
                Array.isArray(theme)
            ) {
                return res.status(400).json({
                    message: 'Theme must be an object.'
                });
            }

            const allowedThemeFields = [
                'primaryColor',
                'secondaryColor',
                'backgroundColor',
                'fontFamily'
            ];

            allowedThemeFields.forEach((field) => {
                if (theme[field] !== undefined) {
                    event.landingPage.theme[field] = theme[field];
                }
            });
        }

        await event.save();

        res.status(200).json({
            message: 'Landing page updated successfully.',
            eventId: event._id,
            eventName: event.eventName,
            landingPage: event.landingPage
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error updating landing page.',
            error: error.message
        });
    }
};



// ADD LANDING PAGE SECTION
const addLandingPageSection = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const {
            sectionType,
            title,
            content,
            order,
            isVisible
        } = req.body;

        const allowedTypes = [
            'about',
            'schedule',
            'speakers',
            'sponsors',
            'venue',
            'faqs',
            'contact',
            'highlights'
        ];

        if (!sectionType || !allowedTypes.includes(sectionType)) {
            return res.status(400).json({
                message: 'Please provide a valid section type.'
            });
        }

        if (!title) {
            return res.status(400).json({
                message: 'Section title is required.'
            });
        }

        const newSection = {
            sectionType,
            title,
            content,
            order: order ?? event.landingPage.sections.length,
            isVisible: isVisible ?? true
        };

        event.landingPage.sections.push(newSection);

        await event.save();

        const addedSection =
            event.landingPage.sections[
            event.landingPage.sections.length - 1
            ];

        res.status(201).json({
            message: 'Landing page section added successfully.',
            section: addedSection
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error adding landing page section.',
            error: error.message
        });
    }
};




// UPDATE LANDING PAGE SECTION
const updateLandingPageSection = async (req, res) => {
    try {
        const { id, sectionId } = req.params;

        if (
            !mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(sectionId)
        ) {
            return res.status(400).json({
                message: 'Invalid event ID or section ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const section = event.landingPage.sections.id(sectionId);

        if (!section) {
            return res.status(404).json({
                message: 'Landing page section not found.'
            });
        }

        const { sectionType, title, content, order, isVisible } = req.body;

        const allowedTypes = [
            'about',
            'schedule',
            'speakers',
            'sponsors',
            'venue',
            'faqs',
            'contact',
            'highlights'
        ];

        if (
            sectionType !== undefined &&
            !allowedTypes.includes(sectionType)
        ) {
            return res.status(400).json({
                message: 'Invalid section type.'
            });
        }

        if (sectionType !== undefined) section.sectionType = sectionType;
        if (title !== undefined) section.title = title;
        if (content !== undefined) section.content = content;
        if (order !== undefined) section.order = order;
        if (isVisible !== undefined) section.isVisible = isVisible;

        await event.save();

        res.status(200).json({
            message: 'Landing page section updated successfully.',
            section
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error updating landing page section.',
            error: error.message
        });
    }
};




const deleteLandingPageSection = async (req, res) => {
    try {
        const { id, sectionId } = req.params;

        // Validate IDs
        if (
            !mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(sectionId)
        ) {
            return res.status(400).json({
                message: 'Invalid event ID or section ID.'
            });
        }

        // Find event belonging to logged-in organization
        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        // Find section
        const section = event.landingPage.sections.id(sectionId);

        if (!section) {
            return res.status(404).json({
                message: 'Landing page section not found.'
            });
        }

        // Delete section
        section.deleteOne();

        // Save changes
        await event.save();

        res.status(200).json({
            message: 'Landing page section deleted successfully.'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error deleting landing page section.',
            error: error.message
        });
    }
};



const previewLandingPage = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate event ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        // Find event belonging to logged-in organization
        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        if (!event.landingPage) {
            return res.status(404).json({
                message: 'Landing page not found.'
            });
        }

        // Convert Mongoose document to plain object
        const landingPage = event.landingPage.toObject();

        // Include only visible sections
        landingPage.sections = landingPage.sections.filter(
            section => section.isVisible === true
        );

        res.status(200).json({
            message: 'Landing page preview fetched successfully.',
            event: {
                id: event._id,
                eventName: event.eventName
            },
            landingPage
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error generating landing page preview.',
            error: error.message
        });
    }
};



const publishLandingPage = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        event.landingPage.isPublished = true;
        event.landingPage.publishedAt = new Date();

        await event.save();

        res.status(200).json({
            message: 'Landing page published successfully.',
            eventId: event._id,
            isPublished: event.landingPage.isPublished,
            publishedAt: event.landingPage.publishedAt
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error publishing landing page.',
            error: error.message
        });
    }
};


const unpublishLandingPage = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        event.landingPage.isPublished = false;
        event.landingPage.publishedAt = null;

        await event.save();

        res.status(200).json({
            message: 'Landing page unpublished successfully.',
            eventId: event._id,
            isPublished: event.landingPage.isPublished,
            publishedAt: event.landingPage.publishedAt
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error unpublishing landing page.',
            error: error.message
        });
    }
};


// GET TICKET CATEGORIES
const getTicketCategories = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const tickets = event.ticketCategories.map(ticket => ({
            ...ticket.toObject(),
            available: ticket.capacity - ticket.sold
        }));

        res.status(200).json({
            message: 'Ticket categories fetched successfully.',
            tickets
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching ticket categories.',
            error: error.message
        });
    }
};


// ADD TICKET CATEGORY
const addTicketCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, capacity } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            price === undefined ||
            capacity === undefined
        ) {
            return res.status(400).json({
                message: 'Name, price and capacity are required.'
            });
        }

        if (
            !Number.isFinite(price) ||
            price < 0 ||
            !Number.isInteger(capacity) ||
            capacity < 1
        ) {
            return res.status(400).json({
                message: 'Price must be non-negative and capacity must be a positive integer.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const duplicate = event.ticketCategories.some(
            ticket =>
                ticket.name.toLowerCase() === name.trim().toLowerCase()
        );

        if (duplicate) {
            return res.status(400).json({
                message: 'A ticket category with this name already exists.'
            });
        }

        event.ticketCategories.push({
            name: name.trim(),
            description: description || '',
            price,
            capacity,
            sold: 0,
            isActive: true
        });

        await event.save();

        const ticket =
            event.ticketCategories[event.ticketCategories.length - 1];

        res.status(201).json({
            message: 'Ticket category added successfully.',
            ticket: {
                ...ticket.toObject(),
                available: ticket.capacity - ticket.sold
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error adding ticket category.',
            error: error.message
        });
    }
};


// UPDATE TICKET CATEGORY
const updateTicketCategory = async (req, res) => {
    try {
        const { id, ticketId } = req.params;
        const { name, description, price, capacity, isActive } = req.body;

        if (
            !mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(ticketId)
        ) {
            return res.status(400).json({
                message: 'Invalid event ID or ticket ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const ticket = event.ticketCategories.id(ticketId);

        if (!ticket) {
            return res.status(404).json({
                message: 'Ticket category not found.'
            });
        }

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                return res.status(400).json({
                    message: 'Ticket name cannot be empty.'
                });
            }

            const duplicate = event.ticketCategories.some(
                item =>
                    item._id.toString() !== ticketId &&
                    item.name.toLowerCase() === name.trim().toLowerCase()
            );

            if (duplicate) {
                return res.status(400).json({
                    message: 'Another ticket category already uses this name.'
                });
            }

            ticket.name = name.trim();
        }

        if (description !== undefined) {
            ticket.description = description;
        }

        if (price !== undefined) {
            if (!Number.isFinite(price) || price < 0) {
                return res.status(400).json({
                    message: 'Price must be a non-negative number.'
                });
            }

            ticket.price = price;
        }

        if (capacity !== undefined) {
            if (
                !Number.isInteger(capacity) ||
                capacity < 1
            ) {
                return res.status(400).json({
                    message: 'Capacity must be a positive integer.'
                });
            }

            if (capacity < ticket.sold) {
                return res.status(400).json({
                    message: `Capacity cannot be less than ${ticket.sold} tickets already sold.`
                });
            }

            ticket.capacity = capacity;
        }

        if (isActive !== undefined) {
            if (typeof isActive !== 'boolean') {
                return res.status(400).json({
                    message: 'isActive must be true or false.'
                });
            }

            ticket.isActive = isActive;
        }

        await event.save();

        res.status(200).json({
            message: 'Ticket category updated successfully.',
            ticket: {
                ...ticket.toObject(),
                available: ticket.capacity - ticket.sold
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error updating ticket category.',
            error: error.message
        });
    }
};


// DELETE TICKET CATEGORY
const deleteTicketCategory = async (req, res) => {
    try {
        const { id, ticketId } = req.params;

        if (
            !mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(ticketId)
        ) {
            return res.status(400).json({
                message: 'Invalid event ID or ticket ID.'
            });
        }

        const event = await Event.findOne({
            _id: id,
            organization: req.organizationId
        });

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const ticket = event.ticketCategories.id(ticketId);

        if (!ticket) {
            return res.status(404).json({
                message: 'Ticket category not found.'
            });
        }

        if (ticket.sold > 0) {
            return res.status(400).json({
                message: 'This category has sold tickets. Deactivate it instead of deleting it.'
            });
        }

        ticket.deleteOne();

        await event.save();

        res.status(200).json({
            message: 'Ticket category deleted successfully.'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error deleting ticket category.',
            error: error.message
        });
    }
};



// EXPORT CONTROLLERS
module.exports = {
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
    getTicketCategories,
    addTicketCategory,
    updateTicketCategory,
    deleteTicketCategory
};
