
const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    let token;

    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
        return res.status(401).json({
            message: 'Not authorized. No token provided.'
        });
    }

    try {
        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Store organization ID in request
        req.organizationId = decoded.id;

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Not authorized. Invalid or expired token.'
        });
    }
};

module.exports = protect;
