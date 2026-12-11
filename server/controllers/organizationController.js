
const Organization = require('../models/Organization');

// Get logged-in organization's profile
exports.getProfile = async (req, res) => {
    try {
        const organization = await Organization.findById(
            req.organizationId
        ).select('-password');

        if (!organization) {
            return res.status(404).json({
                message: 'Organization not found'
            });
        }

        res.status(200).json({
            message: 'Profile fetched successfully',
            organization
        });

    } catch (error) {
        console.error('Profile Error:', error);

        res.status(500).json({
            message: 'Server error while fetching profile'
        });
    }
};

// Update logged-in organization's profile
exports.updateProfile = async (req, res) => {
    try {
        const {
            organizationName,
            email,
            phone,
            website,
            logo,
            description
        } = req.body;

        const organization = await Organization.findById(
            req.organizationId
        );

        if (!organization) {
            return res.status(404).json({
                message: 'Organization not found'
            });
        }

        if (organizationName !== undefined) {
            organization.organizationName = organizationName;
        }

        if (email !== undefined) {
            organization.email = email;
        }

        if (phone !== undefined) {
            organization.phone = phone;
        }

        if (website !== undefined) {
            organization.website = website;
        }

        if (logo !== undefined) {
            organization.logo = logo;
        }

        if (description !== undefined) {
            organization.description = description;
        }

        await organization.save();

        const updatedOrganization = organization.toObject();
        delete updatedOrganization.password;

        res.status(200).json({
            message: 'Profile updated successfully',
            organization: updatedOrganization
        });

    } catch (error) {
        console.error('Update Profile Error:', error);

        if (error.code === 11000) {
            return res.status(400).json({
                message: 'This email is already registered'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: 'Server error while updating profile'
        });
    }
};
