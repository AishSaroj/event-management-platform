
const mongoose = require('mongoose');

const Event = require('../models/Event');
const RegistrationForm = require('../models/RegistrationForm');

const allowedFieldTypes = [
    'text',
    'email',
    'number',
    'phone',
    'textarea',
    'dropdown',
    'checkbox'
];

// CHECK EVENT OWNERSHIP
const findOwnedEvent = async (eventId, organizationId) => {
    if (!mongoose.isValidObjectId(eventId)) return null;

    return Event.findOne({
        _id: eventId,
        organization: organizationId
    });
};

// VALIDATE FORM FIELD
const validateField = (field) => {
    if (!field.label || !field.fieldKey || !field.fieldType) {
        return 'Label, field key and field type are required.';
    }

    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(field.fieldKey)) {
        return 'Invalid field key.';
    }

    if (!allowedFieldTypes.includes(field.fieldType)) {
        return 'Invalid field type.';
    }

    if (
        field.fieldType === 'dropdown' &&
        (!Array.isArray(field.options) || field.options.length === 0)
    ) {
        return 'Dropdown fields must have at least one option.';
    }

    if (
        field.options !== undefined &&
        !Array.isArray(field.options)
    ) {
        return 'Options must be an array.';
    }

    return null;
};

// CREATE REGISTRATION FORM
const createRegistrationForm = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description } = req.body;

        const event = await findOwnedEvent(id, req.organizationId);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const existingForm = await RegistrationForm.findOne({
            event: id
        });

        if (existingForm) {
            return res.status(409).json({
                message: 'Registration form already exists for this event.',
                form: existingForm
            });
        }

        const form = await RegistrationForm.create({
            event: id,
            title: title || 'Event Registration Form',
            description: description || '',
            fields: [],
            isActive: true
        });

        return res.status(201).json({
            message: 'Registration form created successfully.',
            form
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error creating registration form.',
            error: error.message
        });
    }
};

// GET REGISTRATION FORM (ORGANIZATION)
const getRegistrationForm = async (req, res) => {
    try {
        const { id } = req.params;

        const event = await findOwnedEvent(id, req.organizationId);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const form = await RegistrationForm.findOne({
            event: id
        });

        if (!form) {
            return res.status(404).json({
                message: 'Registration form not found.'
            });
        }

        return res.status(200).json({
            message: 'Registration form fetched successfully.',
            form
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error fetching registration form.',
            error: error.message
        });
    }
};

// UPDATE REGISTRATION FORM
const updateRegistrationForm = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, isActive } = req.body;

        const event = await findOwnedEvent(id, req.organizationId);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const form = await RegistrationForm.findOne({
            event: id
        });

        if (!form) {
            return res.status(404).json({
                message: 'Registration form not found.'
            });
        }

        if (title !== undefined) form.title = title;
        if (description !== undefined) form.description = description;
        if (isActive !== undefined) form.isActive = isActive;

        await form.save();

        return res.status(200).json({
            message: 'Registration form updated successfully.',
            form
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error updating registration form.',
            error: error.message
        });
    }
};

// ADD FORM FIELD
const addFormField = async (req, res) => {
    try {
        const { id } = req.params;

        const event = await findOwnedEvent(id, req.organizationId);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const form = await RegistrationForm.findOne({
            event: id
        });

        if (!form) {
            return res.status(404).json({
                message: 'Registration form not found.'
            });
        }

        const errorMessage = validateField(req.body);

        if (errorMessage) {
            return res.status(400).json({
                message: errorMessage
            });
        }

        const duplicateField = form.fields.find(
            field => field.fieldKey === req.body.fieldKey
        );

        if (duplicateField) {
            return res.status(409).json({
                message: 'A field with this field key already exists.'
            });
        }

        form.fields.push({
            ...req.body,
            order: req.body.order ?? form.fields.length
        });

        await form.save();

        return res.status(201).json({
            message: 'Registration form field added successfully.',
            form
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error adding registration form field.',
            error: error.message
        });
    }
};

// UPDATE FORM FIELD
const updateFormField = async (req, res) => {
    try {
        const { id, fieldId } = req.params;

        if (!mongoose.isValidObjectId(fieldId)) {
            return res.status(400).json({
                message: 'Invalid field ID.'
            });
        }

        const event = await findOwnedEvent(id, req.organizationId);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const form = await RegistrationForm.findOne({
            event: id
        });

        if (!form) {
            return res.status(404).json({
                message: 'Registration form not found.'
            });
        }

        const field = form.fields.id(fieldId);

        if (!field) {
            return res.status(404).json({
                message: 'Form field not found.'
            });
        }

        const updatedField = {
            label: req.body.label ?? field.label,
            fieldKey: req.body.fieldKey ?? field.fieldKey,
            fieldType: req.body.fieldType ?? field.fieldType,
            options: req.body.options ?? field.options
        };

        const errorMessage = validateField(updatedField);

        if (errorMessage) {
            return res.status(400).json({
                message: errorMessage
            });
        }

        const duplicateField = form.fields.find(
            item =>
                item._id.toString() !== fieldId &&
                item.fieldKey === updatedField.fieldKey
        );

        if (duplicateField) {
            return res.status(409).json({
                message: 'A field with this field key already exists.'
            });
        }

        const allowedFields = [
            'label',
            'fieldKey',
            'fieldType',
            'placeholder',
            'required',
            'options',
            'order'
        ];

        allowedFields.forEach(key => {
            if (req.body[key] !== undefined) {
                field[key] = req.body[key];
            }
        });

        await form.save();

        return res.status(200).json({
            message: 'Registration form field updated successfully.',
            field
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error updating registration form field.',
            error: error.message
        });
    }
};

// DELETE FORM FIELD
const deleteFormField = async (req, res) => {
    try {
        const { id, fieldId } = req.params;

        if (!mongoose.isValidObjectId(fieldId)) {
            return res.status(400).json({
                message: 'Invalid field ID.'
            });
        }

        const event = await findOwnedEvent(id, req.organizationId);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        const form = await RegistrationForm.findOne({
            event: id
        });

        if (!form) {
            return res.status(404).json({
                message: 'Registration form not found.'
            });
        }

        const field = form.fields.id(fieldId);

        if (!field) {
            return res.status(404).json({
                message: 'Form field not found.'
            });
        }

        field.deleteOne();

        await form.save();

        return res.status(200).json({
            message: 'Registration form field deleted successfully.'
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error deleting registration form field.',
            error: error.message
        });
    }
};

// GET PUBLIC REGISTRATION FORM
const getPublicRegistrationForm = async (req, res) => {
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
        }).select('eventName eventDate location');

        if (!event) {
            return res.status(404).json({
                message: 'Published event not found.'
            });
        }

        // FIND ACTIVE REGISTRATION FORM
        const form = await RegistrationForm.findOne({
            event: id,
            isActive: true
        });

        if (!form) {
            return res.status(404).json({
                message: 'Registration form is not available.'
            });
        }

        const sortedFields = [...form.fields]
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
            event,
            form: {
                title: form.title,
                description: form.description,
                fields: sortedFields
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Failed to fetch public registration form.',
            error: error.message
        });
    }
};

module.exports = {
    createRegistrationForm,
    getRegistrationForm,
    updateRegistrationForm,
    addFormField,
    updateFormField,
    deleteFormField,
    getPublicRegistrationForm
};
