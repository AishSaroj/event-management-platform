
const mongoose = require('mongoose');

const Event = require('../models/Event');
const RegistrationForm = require('../models/RegistrationForm');
const Registration = require('../models/Registration');
const transporter = require('../config/email');

// Prevent user-provided text from being interpreted as HTML
const escapeHtml = (value) => {
    return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
};

// Normalize field keys and labels
const normalizeKey = (value) => {
    return String(value || '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
};

const registerAttendee = async (req, res) => {
    let reservedTicket = null;

    try {
        const { id } = req.params;
        const { responses, ticketCategory } = req.body;

        // Validate event ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        // Validate responses object
        if (
            !responses ||
            typeof responses !== 'object' ||
            Array.isArray(responses)
        ) {
            return res.status(400).json({
                message: 'Please provide valid registration responses.'
            });
        }

        // Find published event
        const event = await Event.findOne({
            _id: id,
            status: 'Published',
            'landingPage.isPublished': true
        });

        if (!event) {
            return res.status(404).json({
                message: 'Published event not found.'
            });
        }

        // Find active registration form
        const form = await RegistrationForm.findOne({
            event: id,
            isActive: true
        });

        if (!form) {
            return res.status(404).json({
                message: 'Registration form is not available.'
            });
        }

        // Validate form fields
        for (const field of form.fields) {
            const value = responses[field.fieldKey];

            if (
                field.required &&
                (
                    value === undefined ||
                    value === null ||
                    String(value).trim() === ''
                )
            ) {
                return res.status(400).json({
                    message: `${field.label} is required.`
                });
            }

            if (
                value === undefined ||
                value === null ||
                value === ''
            ) {
                continue;
            }

            if (
                !['string', 'number', 'boolean'].includes(typeof value)
            ) {
                return res.status(400).json({
                    message: `Invalid value for ${field.label}.`
                });
            }

            // Email validation
            if (field.fieldType === 'email') {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (
                    typeof value !== 'string' ||
                    !emailRegex.test(value.trim())
                ) {
                    return res.status(400).json({
                        message: `Invalid email address for ${field.label}.`
                    });
                }
            }

            // Number validation
            if (field.fieldType === 'number') {
                if (
                    typeof value !== 'number' ||
                    !Number.isFinite(value)
                ) {
                    return res.status(400).json({
                        message: `${field.label} must be a valid number.`
                    });
                }
            }

            // Dropdown validation
            if (field.fieldType === 'dropdown') {
                if (
                    typeof value !== 'string' ||
                    !field.options.includes(value)
                ) {
                    return res.status(400).json({
                        message: `Invalid option selected for ${field.label}.`
                    });
                }
            }

            // Checkbox validation
            if (field.fieldType === 'checkbox') {
                if (typeof value !== 'boolean') {
                    return res.status(400).json({
                        message: `${field.label} must be true or false.`
                    });
                }
            }
        }

        // Identify attendee fields
        const nameField = form.fields.find((field) => {
            const key = normalizeKey(field.fieldKey);
            const label = normalizeKey(field.label);

            return (
                ['fullname', 'attendeename', 'name'].includes(key) ||
                ['fullname', 'attendeename'].includes(label)
            );
        });

        const emailField = form.fields.find((field) => {
            const key = normalizeKey(field.fieldKey);
            const label = normalizeKey(field.label);

            return (
                field.fieldType === 'email' ||
                key === 'email' ||
                label.includes('email')
            );
        });

        const phoneField = form.fields.find((field) => {
            const key = normalizeKey(field.fieldKey);
            const label = normalizeKey(field.label);

            return (
                field.fieldType === 'phone' ||
                key.includes('phone') ||
                key.includes('mobile') ||
                label.includes('phone') ||
                label.includes('mobile')
            );
        });

        // Support generated keys and legacy standard keys
        const attendeeName = nameField
            ? responses[nameField.fieldKey]
            : responses.fullName;

        const attendeeEmail = emailField
            ? responses[emailField.fieldKey]
            : responses.email;

        const attendeePhone = phoneField
            ? responses[phoneField.fieldKey]
            : responses.phone;

        // Ensure standard attendee fields exist
        if (!nameField && responses.fullName === undefined) {
            return res.status(400).json({
                message: 'Please add a Full Name field to the registration form.'
            });
        }

        if (!emailField && responses.email === undefined) {
            return res.status(400).json({
                message: 'Please add an Email field to the registration form.'
            });
        }

        if (!phoneField && responses.phone === undefined) {
            return res.status(400).json({
                message: 'Please add a Phone field to the registration form.'
            });
        }

        // Validate attendee name
        if (
            typeof attendeeName !== 'string' ||
            !attendeeName.trim()
        ) {
            return res.status(400).json({
                message: 'Full Name is required.'
            });
        }

        // Validate attendee email
        if (
            typeof attendeeEmail !== 'string' ||
            !attendeeEmail.trim()
        ) {
            return res.status(400).json({
                message: 'Email Address is required.'
            });
        }

        // Validate attendee phone
        if (
            typeof attendeePhone !== 'string' ||
            !attendeePhone.trim()
        ) {
            return res.status(400).json({
                message: 'Phone Number is required.'
            });
        }

        const normalizedEmail = attendeeEmail.trim().toLowerCase();

        // Check for duplicate registration
        const existingRegistration = await Registration.findOne({
            event: event._id,
            attendeeEmail: normalizedEmail
        });

        if (existingRegistration) {
            return res.status(409).json({
                message: 'You have already registered for this event.'
            });
        }

        // Ticket information
        let selectedTicket = null;
        let ticketName = '';
        let ticketPrice = 0;

        const availableCategories = event.ticketCategories || [];

        if (availableCategories.length > 0) {
            // Ticket selection is required when categories exist
            if (!ticketCategory) {
                return res.status(400).json({
                    message: 'Please select a ticket category.'
                });
            }

            if (!mongoose.isValidObjectId(ticketCategory)) {
                return res.status(400).json({
                    message: 'Invalid ticket category.'
                });
            }

            selectedTicket = availableCategories.find(
                ticket => ticket._id.toString() === ticketCategory
            );

            if (!selectedTicket) {
                return res.status(404).json({
                    message: 'Selected ticket category was not found.'
                });
            }

            if (!selectedTicket.isActive) {
                return res.status(400).json({
                    message: 'This ticket category is no longer available.'
                });
            }

            if (selectedTicket.sold >= selectedTicket.capacity) {
                return res.status(409).json({
                    message: 'This ticket category is sold out.'
                });
            }

            ticketName = selectedTicket.name;
            ticketPrice = selectedTicket.price;

            // Atomically reserve one ticket.
            // Matching the previous sold value prevents capacity
            // from being exceeded by simultaneous registrations.
            const reservation = await Event.updateOne(
                {
                    _id: event._id,
                    status: 'Published',
                    'landingPage.isPublished': true,
                    ticketCategories: {
                        $elemMatch: {
                            _id: selectedTicket._id,
                            isActive: true,
                            sold: selectedTicket.sold,
                            capacity: selectedTicket.capacity
                        }
                    }
                },
                {
                    $inc: {
                        'ticketCategories.$.sold': 1
                    }
                }
            );

            if (reservation.modifiedCount !== 1) {
                return res.status(409).json({
                    message: 'Ticket availability has changed. Please refresh and try again.'
                });
            }

            reservedTicket = selectedTicket._id;
        } else if (ticketCategory) {
            return res.status(400).json({
                message: 'No ticket categories are available for this event.'
            });
        }

        // Generate registration number
        const registrationNumber =
            `REG-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

        // Save registration
        let registration;

        try {
            registration = await Registration.create({
                event: event._id,
                organization: event.organization,
                attendeeName: attendeeName.trim(),
                attendeeEmail: normalizedEmail,
                attendeePhone: attendeePhone.trim(),
                ticketCategory: selectedTicket?._id,
                ticketName,
                ticketPrice,
                responses,
                registrationNumber
            });

            // Registration created successfully.
            // Keep the reserved ticket count.
            reservedTicket = null;

        } catch (registrationError) {
            // If saving registration fails, release the reserved ticket.
            if (reservedTicket) {
                await Event.updateOne(
                    {
                        _id: event._id,
                        ticketCategories: {
                            $elemMatch: {
                                _id: reservedTicket,
                                sold: { $gt: 0 }
                            }
                        }
                    },
                    {
                        $inc: {
                            'ticketCategories.$.sold': -1
                        }
                    }
                );

                reservedTicket = null;
            }

            throw registrationError;
        }

        // Prepare event details
        const safeName = escapeHtml(registration.attendeeName);
        const safeEventName = escapeHtml(event.eventName);
        const safeRegistrationNumber = escapeHtml(
            registration.registrationNumber
        );
        const safeStatus = escapeHtml(registration.status);
        const safeTicketName = escapeHtml(registration.ticketName);
        const safeTicketPrice = escapeHtml(registration.ticketPrice);

        const eventDate = event.eventDate
            ? new Date(event.eventDate).toLocaleDateString('en-IN')
            : 'To be announced';

        // Send confirmation email
        let emailSent = false;

        try {
            await transporter.sendMail({
                from: `"Event Platform" <${process.env.SMTP_EMAIL}>`,
                to: registration.attendeeEmail,
                subject: `Registration Confirmed - ${event.eventName}`,
                text: `
Hello ${registration.attendeeName},

Your registration was successful!

Event: ${event.eventName}
Event Date: ${eventDate}
Registration Number: ${registration.registrationNumber}
Ticket: ${ticketName || 'General Registration'}
Ticket Price: ₹${ticketPrice}
Status: ${registration.status}

Thank you for registering!

Regards,
Event Platform
                `,
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                        <h2 style="color: #7C3AED;">Registration Successful!</h2>

                        <p>Hello ${safeName},</p>

                        <p>Your registration has been successfully completed.</p>

                        <div style="background: #f8f5ff; padding: 20px; border-radius: 8px;">
                            <h3>${safeEventName}</h3>
                            <p><strong>Event Date:</strong> ${escapeHtml(eventDate)}</p>
                            <p><strong>Registration Number:</strong> ${safeRegistrationNumber}</p>
                            <p><strong>Ticket:</strong> ${safeTicketName || 'General Registration'}</p>
                            <p><strong>Ticket Price:</strong> ₹${safeTicketPrice}</p>
                            <p><strong>Status:</strong> ${safeStatus}</p>
                        </div>

                        <p>Please keep your registration number for future reference.</p>

                        <p>Thank you for registering!</p>

                        <p>Regards,<br>Event Platform</p>
                    </div>
                `
            });

            emailSent = true;

            console.log(
                `Confirmation email sent to ${registration.attendeeEmail}`
            );

        } catch (emailError) {
            console.error(
                'Confirmation email failed:',
                emailError.message
            );
        }

        // Send success response
        return res.status(201).json({
            message: 'Registration successful.',
            emailSent,
            registration: {
                registrationNumber: registration.registrationNumber,
                attendeeName: registration.attendeeName,
                attendeeEmail: registration.attendeeEmail,
                eventName: event.eventName,
                ticketName: registration.ticketName,
                ticketPrice: registration.ticketPrice,
                status: registration.status
            }
        });

    } catch (error) {
        console.error('Registration error:', error);

        // Safety rollback if an unexpected error happens
        // after a ticket was reserved but before registration was saved.
        if (reservedTicket) {
            try {
                await Event.updateOne(
                    {
                        _id: req.params.id,
                        ticketCategories: {
                            $elemMatch: {
                                _id: reservedTicket,
                                sold: { $gt: 0 }
                            }
                        }
                    },
                    {
                        $inc: {
                            'ticketCategories.$.sold': -1
                        }
                    }
                );
            } catch (rollbackError) {
                console.error(
                    'Ticket reservation rollback failed:',
                    rollbackError.message
                );
            }
        }

        return res.status(500).json({
            message: 'Error registering attendee.',
            error: error.message
        });
    }
};

module.exports = {
    registerAttendee
};
