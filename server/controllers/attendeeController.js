
const mongoose = require('mongoose');

const Event = require('../models/Event');
const Registration = require('../models/Registration');

// Find an event owned by the logged-in organization
const findOwnedEvent = async (eventId, organizationId) => {
    if (
        !mongoose.isValidObjectId(eventId) ||
        !mongoose.isValidObjectId(organizationId)
    ) {
        return null;
    }

    return Event.findOne({
        _id: eventId,
        organization: organizationId
    });
};

// Create an error with an HTTP status code
const createHttpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Adjust ticket inventory inside a MongoDB transaction.
// delta = 1  -> reserve one ticket
// delta = -1 -> release one ticket
const adjustTicketInventory = async (
    eventId,
    organizationId,
    ticketCategoryId,
    delta,
    session
) => {
    // Registrations without a ticket category do not affect inventory.
    if (!ticketCategoryId) {
        return;
    }

    const event = await Event.findOne({
        _id: eventId,
        organization: organizationId
    }).session(session);

    if (!event) {
        throw createHttpError('Event not found.', 404);
    }

    const ticket = event.ticketCategories.find(
        category =>
            category._id.toString() === ticketCategoryId.toString()
    );

    if (!ticket) {
        throw createHttpError(
            'Ticket category associated with this registration was not found.',
            409
        );
    }

    const currentSold = Number(ticket.sold || 0);
    const capacity = Number(ticket.capacity);

    if (delta === 1) {
        if (!ticket.isActive) {
            throw createHttpError(
                'This ticket category is inactive.',
                409
            );
        }

        if (currentSold >= capacity) {
            throw createHttpError(
                'No tickets are available in this category.',
                409
            );
        }
    }

    if (delta === -1 && currentSold <= 0) {
        throw createHttpError(
            'Ticket inventory is already zero. Please check the event inventory.',
            409
        );
    }

    // Match the observed inventory values to avoid overwriting
    // a concurrent ticket update.
    const inventoryUpdate = await Event.updateOne(
        {
            _id: eventId,
            organization: organizationId,
            ticketCategories: {
                $elemMatch: {
                    _id: ticket._id,
                    sold: currentSold,
                    capacity: ticket.capacity,
                    ...(delta === 1 ? { isActive: true } : {})
                }
            }
        },
        {
            $inc: {
                'ticketCategories.$.sold': delta
            }
        },
        { session }
    );

    if (inventoryUpdate.modifiedCount !== 1) {
        throw createHttpError(
            'Ticket inventory changed. Please try again.',
            409
        );
    }
};

// GET ALL ATTENDEES
const getEventAttendees = async (req, res) => {
    try {
        const { eventId } = req.params;
        const organizationId = req.organizationId;

        const event = await findOwnedEvent(eventId, organizationId);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const attendees = await Registration.find({
            event: eventId,
            organization: organizationId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            message: 'Attendees fetched successfully.',
            totalAttendees: attendees.length,
            attendees
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error fetching attendees.',
            error: error.message
        });
    }
};

// GET SINGLE ATTENDEE
const getAttendeeById = async (req, res) => {
    try {
        const { eventId, registrationId } = req.params;
        const organizationId = req.organizationId;

        const event = await findOwnedEvent(eventId, organizationId);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        if (!mongoose.isValidObjectId(registrationId)) {
            return res.status(400).json({
                message: 'Invalid registration ID.'
            });
        }

        const attendee = await Registration.findOne({
            _id: registrationId,
            event: eventId,
            organization: organizationId
        });

        if (!attendee) {
            return res.status(404).json({
                message: 'Attendee registration not found.'
            });
        }

        return res.status(200).json({
            message: 'Attendee details fetched successfully.',
            attendee
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error fetching attendee details.',
            error: error.message
        });
    }
};

// UPDATE ATTENDEE STATUS
const updateAttendeeStatus = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { eventId, registrationId } = req.params;
        const { status } = req.body;
        const organizationId = req.organizationId;

        const allowedStatuses = [
            'Confirmed',
            'Cancelled',
            'Pending'
        ];

        if (
            !mongoose.isValidObjectId(eventId) ||
            !mongoose.isValidObjectId(organizationId)
        ) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        if (!mongoose.isValidObjectId(registrationId)) {
            return res.status(400).json({
                message: 'Invalid registration ID.'
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid registration status.'
            });
        }

        let updatedAttendee;

        await session.withTransaction(async () => {
            const event = await Event.findOne({
                _id: eventId,
                organization: organizationId
            }).session(session);

            if (!event) {
                throw createHttpError('Event not found.', 404);
            }

            const attendee = await Registration.findOne({
                _id: registrationId,
                event: eventId,
                organization: organizationId
            }).session(session);

            if (!attendee) {
                throw createHttpError(
                    'Attendee registration not found.',
                    404
                );
            }

            const oldStatus = attendee.status;

            // Only changes crossing the Confirmed boundary
            // should change ticket inventory.
            if (oldStatus !== status) {
                if (
                    oldStatus === 'Confirmed' &&
                    status !== 'Confirmed'
                ) {
                    await adjustTicketInventory(
                        eventId,
                        organizationId,
                        attendee.ticketCategory,
                        -1,
                        session
                    );
                }

                if (
                    oldStatus !== 'Confirmed' &&
                    status === 'Confirmed'
                ) {
                    await adjustTicketInventory(
                        eventId,
                        organizationId,
                        attendee.ticketCategory,
                        1,
                        session
                    );
                }

                const updateResult = await Registration.updateOne(
                    {
                        _id: registrationId,
                        event: eventId,
                        organization: organizationId,
                        status: oldStatus
                    },
                    {
                        $set: { status }
                    },
                    {
                        session,
                        runValidators: true
                    }
                );

                if (updateResult.modifiedCount !== 1) {
                    throw createHttpError(
                        'Registration status could not be updated. Please try again.',
                        409
                    );
                }
            }

            updatedAttendee = await Registration.findOne({
                _id: registrationId,
                event: eventId,
                organization: organizationId
            }).session(session);
        });

        return res.status(200).json({
            message: 'Registration status updated successfully.',
            attendee: updatedAttendee
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            message: 'Error updating registration status.',
            error: error.message
        });

    } finally {
        await session.endSession();
    }
};

// DELETE ATTENDEE
const deleteAttendee = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { eventId, registrationId } = req.params;
        const organizationId = req.organizationId;

        if (
            !mongoose.isValidObjectId(eventId) ||
            !mongoose.isValidObjectId(organizationId)
        ) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        if (!mongoose.isValidObjectId(registrationId)) {
            return res.status(400).json({
                message: 'Invalid registration ID.'
            });
        }

        await session.withTransaction(async () => {
            const event = await Event.findOne({
                _id: eventId,
                organization: organizationId
            }).session(session);

            if (!event) {
                throw createHttpError('Event not found.', 404);
            }

            const attendee = await Registration.findOne({
                _id: registrationId,
                event: eventId,
                organization: organizationId
            }).session(session);

            if (!attendee) {
                throw createHttpError(
                    'Attendee registration not found.',
                    404
                );
            }

            // Release a ticket only if this registration was Confirmed.
            if (attendee.status === 'Confirmed') {
                await adjustTicketInventory(
                    eventId,
                    organizationId,
                    attendee.ticketCategory,
                    -1,
                    session
                );
            }

            const deleteResult = await Registration.deleteOne({
                _id: registrationId,
                event: eventId,
                organization: organizationId
            }).session(session);

            if (deleteResult.deletedCount !== 1) {
                throw createHttpError(
                    'Attendee registration could not be deleted.',
                    409
                );
            }
        });

        return res.status(200).json({
            message: 'Attendee registration deleted successfully.'
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            message: 'Error deleting attendee registration.',
            error: error.message
        });

    } finally {
        await session.endSession();
    }
};

module.exports = {
    getEventAttendees,
    getAttendeeById,
    updateAttendeeStatus,
    deleteAttendee
};
