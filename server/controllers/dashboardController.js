
const Event = require('../models/Event');
const Registration = require('../models/Registration');

// GET ORGANIZATION DASHBOARD
const getDashboardStats = async (req, res) => {
    try {
        const organizationId = req.organizationId;

        // Fetch organization events and registrations
        const [events, registrations] = await Promise.all([
            Event.find({
                organization: organizationId
            })
                .sort({ createdAt: -1 })
                .lean(),

            Registration.find({
                organization: organizationId
            })
                .sort({ createdAt: -1 })
                .populate('event', 'eventName')
                .lean()
        ]);

        // --------------------------------
        // 1. EVENT STATISTICS
        // --------------------------------

        const totalEvents = events.length;

        const publishedEvents = events.filter(
            event => event.status === 'Published'
        ).length;

        const draftEvents = events.filter(
            event => event.status === 'Draft'
        ).length;

        const cancelledEvents = events.filter(
            event => event.status === 'Cancelled'
        ).length;

        // --------------------------------
        // 2. REGISTRATION STATISTICS
        // --------------------------------

        const totalRegistrations = registrations.length;

        const confirmedList = registrations.filter(
            registration => registration.status === 'Confirmed'
        );

        const pendingRegistrations = registrations.filter(
            registration => registration.status === 'Pending'
        ).length;

        const cancelledRegistrations = registrations.filter(
            registration => registration.status === 'Cancelled'
        ).length;

        const confirmedRegistrations = confirmedList.length;

        const uniqueAttendees = new Set(
            registrations
                .map(registration => registration.attendeeEmail)
                .filter(Boolean)
                .map(email => email.toLowerCase())
        );

        // --------------------------------
        // 3. REVENUE STATISTICS
        // --------------------------------

        const totalRevenue = confirmedList.reduce(
            (total, registration) => {
                return total + (Number(registration.ticketPrice) || 0);
            },
            0
        );

        // --------------------------------
        // 4. TICKET INVENTORY
        // --------------------------------

        let totalCapacity = 0;
        let ticketsSold = 0;

        events.forEach(event => {
            (event.ticketCategories || []).forEach(category => {
                totalCapacity += Number(category.capacity) || 0;
                ticketsSold += Number(category.sold) || 0;
            });
        });

        const availableTickets = Math.max(
            totalCapacity - ticketsSold,
            0
        );

        // --------------------------------
        // 5. RECENT EVENTS
        // --------------------------------

        const recentEvents = events.slice(0, 5).map(event => ({
            _id: event._id,
            eventName: event.eventName,
            eventDate: event.eventDate,
            venue: event.venue,
            status: event.status,
            createdAt: event.createdAt
        }));

        // --------------------------------
        // 6. RECENT REGISTRATIONS
        // --------------------------------

        const recentRegistrations = registrations
            .slice(0, 5)
            .map(registration => ({
                _id: registration._id,
                event: registration.event,
                attendeeName: registration.attendeeName,
                attendeeEmail: registration.attendeeEmail,
                ticketName: registration.ticketName,
                ticketPrice: registration.ticketPrice,
                status: registration.status,
                registrationNumber: registration.registrationNumber,
                createdAt: registration.createdAt
            }));

        // --------------------------------
        // 7. EVENT-WISE STATISTICS
        // --------------------------------

        const eventWiseMap = {};

        registrations.forEach(registration => {
            const event = registration.event;

            if (!event) return;

            const eventId = String(event._id);

            if (!eventWiseMap[eventId]) {
                eventWiseMap[eventId] = {
                    eventId: event._id,
                    eventName: event.eventName,
                    totalRegistrations: 0,
                    confirmed: 0,
                    pending: 0,
                    cancelled: 0,
                    revenue: 0
                };
            }

            const stats = eventWiseMap[eventId];

            stats.totalRegistrations++;

            if (registration.status === 'Confirmed') {
                stats.confirmed++;

                stats.revenue +=
                    Number(registration.ticketPrice) || 0;
            }

            if (registration.status === 'Pending') {
                stats.pending++;
            }

            if (registration.status === 'Cancelled') {
                stats.cancelled++;
            }
        });

        const eventWiseStats = Object.values(eventWiseMap)
            .sort(
                (a, b) =>
                    b.totalRegistrations - a.totalRegistrations
            );

        // --------------------------------
        // 8. FINAL DASHBOARD RESPONSE
        // --------------------------------

        return res.status(200).json({
            message: 'Dashboard data fetched successfully.',

            statistics: {
                totalEvents,
                publishedEvents,
                draftEvents,
                cancelledEvents
            },

            registrationStatistics: {
                totalRegistrations,
                totalAttendees: uniqueAttendees.size,
                confirmedRegistrations,
                pendingRegistrations,
                cancelledRegistrations
            },

            ticketStatistics: {
                totalCapacity,
                ticketsSold,
                availableTickets
            },

            revenueStatistics: {
                totalRevenue
            },

            recentEvents,
            recentRegistrations,
            eventWiseStats
        });

    } catch (error) {
        console.error('Dashboard error:', error);

        return res.status(500).json({
            message: 'Error fetching dashboard data.',
            error: error.message
        });
    }
};

module.exports = {
    getDashboardStats
};
