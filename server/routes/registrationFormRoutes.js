
const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    createRegistrationForm,
    getRegistrationForm,
    updateRegistrationForm,
    addFormField,
    updateFormField,
    deleteFormField
} = require('../controllers/registrationFormController');

// All registration form routes require authentication
router.use(protect);

// CREATE REGISTRATION FORM
router.post(
    '/events/:id/registration-form',
    createRegistrationForm
);

// GET REGISTRATION FORM
router.get(
    '/events/:id/registration-form',
    getRegistrationForm
);

// UPDATE REGISTRATION FORM
router.put(
    '/events/:id/registration-form',
    updateRegistrationForm
);

// ADD FORM FIELD
router.post(
    '/events/:id/registration-form/fields',
    addFormField
);

// UPDATE FORM FIELD
router.put(
    '/events/:id/registration-form/fields/:fieldId',
    updateFormField
);

// DELETE FORM FIELD
router.delete(
    '/events/:id/registration-form/fields/:fieldId',
    deleteFormField
);

module.exports = router;
