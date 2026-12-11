
const Organization = require('../models/Organization');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const transporter = require('../config/email');

// ORGANIZATION SIGNUP
const signup = async (req, res) => {
    try {
        const {
            organizationName,
            email,
            password,
            phone,
            website,
            logo,
            description
        } = req.body;

        if (!organizationName || !email || !password || !phone) {
            return res.status(400).json({
                message: 'Please provide all required fields.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingOrganization = await Organization.findOne({
            email: normalizedEmail
        });

        if (existingOrganization) {
            return res.status(409).json({
                message: 'Organization already exists.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const organization = await Organization.create({
            organizationName,
            email: normalizedEmail,
            password: hashedPassword,
            phone,
            website,
            logo,
            description
        });

        res.status(201).json({
            message: 'Organization registered successfully.',
            organization: {
                id: organization._id,
                organizationName: organization.organizationName,
                email: organization.email,
                phone: organization.phone,
                website: organization.website,
                logo: organization.logo,
                description: organization.description
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server error during signup.',
            error: error.message
        });
    }
};


// ORGANIZATION LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Please provide email and password.'
            });
        }

        const organization = await Organization.findOne({
            email: email.trim().toLowerCase()
        });

        if (!organization) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            organization.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        const token = jwt.sign(
            { id: organization._id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            message: 'Login successful.',
            token,
            organization: {
                id: organization._id,
                organizationName: organization.organizationName,
                email: organization.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server error during login.',
            error: error.message
        });
    }
};


// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Please provide your email address.'
            });
        }

        const organization = await Organization.findOne({
            email: email.trim().toLowerCase()
        });

        // Generic response prevents revealing whether an email exists.
        const genericMessage =
            'If an account exists with this email, a password reset link will be sent.';

        if (!organization) {
            return res.status(200).json({
                message: genericMessage
            });
        }

        // Generate secure random token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Store only the hashed token
        organization.resetPasswordToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        // Token expires after 15 minutes
        organization.resetPasswordExpires =
            Date.now() + 15 * 60 * 1000;

        await organization.save();

        const frontendUrl =
            process.env.CLIENT_URL || 'http://localhost:5173';

        const resetUrl =
            `${frontendUrl}/reset-password?token=${resetToken}`;

        try {
            await transporter.sendMail({
                from: process.env.SMTP_EMAIL,
                to: organization.email,
                subject: 'Eventify - Password Reset',
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 25px;">
                        <h2>Password Reset Request</h2>

                        <p>Hello ${organization.organizationName},</p>

                        <p>
                            We received a request to reset your Eventify
                            account password.
                        </p>

                        <a
                            href="${resetUrl}"
                            style="
                                display: inline-block;
                                padding: 12px 22px;
                                background: #7c3aed;
                                color: white;
                                text-decoration: none;
                                border-radius: 8px;
                            "
                        >
                            Reset Password
                        </a>

                        <p>
                            This link expires in 15 minutes.
                        </p>

                        <p>
                            If you did not request this, you can ignore
                            this email.
                        </p>

                        <p>Eventify Team</p>
                    </div>
                `
            });
        } catch (emailError) {
            // Invalidate token if email could not be sent
            organization.resetPasswordToken = null;
            organization.resetPasswordExpires = null;
            await organization.save();

            console.error('Password reset email error:', emailError);

            return res.status(500).json({
                message: 'Unable to send reset email. Please try again later.'
            });
        }

        res.status(200).json({
            message: genericMessage
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server error during password recovery.'
        });
    }
};


// RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                message: 'Token and new password are required.'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must be at least 6 characters.'
            });
        }

        // Hash the received token to compare with database value
        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const organization = await Organization.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!organization) {
            return res.status(400).json({
                message: 'Reset link is invalid or has expired.'
            });
        }

        // Hash and update new password
        organization.password = await bcrypt.hash(password, 10);

        // Invalidate token after successful reset
        organization.resetPasswordToken = null;
        organization.resetPasswordExpires = null;

        await organization.save();

        res.status(200).json({
            message: 'Password reset successfully. Please login.'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server error while resetting password.'
        });
    }
};


// GET ORGANIZATION PROFILE
const getProfile = async (req, res) => {
    try {
        const organization = await Organization.findById(req.user.id)
            .select('-password -resetPasswordToken -resetPasswordExpires');

        if (!organization) {
            return res.status(404).json({
                message: 'Organization not found.'
            });
        }

        res.status(200).json({
            message: 'Profile fetched successfully',
            organization
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server error while fetching profile.',
            error: error.message
        });
    }
};


module.exports = {
    signup,
    login,
    forgotPassword,
    resetPassword,
    getProfile
};
