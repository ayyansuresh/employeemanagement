const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || process.env.SESSION_SECRET || 'employee-management-secret';

function verifyToken(req, res, next) {
    const authorizationHeader = req.headers && req.headers.authorization;

    if (!authorizationHeader) {
        return res.status(401).json({ success: false, message: 'Authorization header is required' });
    }

    const [scheme, token] = authorizationHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ success: false, message: 'Bearer token is required' });
    }

    jwt.verify(token, JWT_SECRET, (err, authData) => {
        if (err) {
            return res.status(403).json({ success: false, message: 'Token verification failed' });
        }

        req.user = authData;
        req.token = token;
        next();
    });
}

module.exports = verifyToken;