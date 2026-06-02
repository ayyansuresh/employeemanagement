const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const authUserModel = require('../../models/authuser.model');
const verifyToken = require('../../lib/verifyToken');
const { logError } = require('../../utils/utils');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || process.env.SESSION_SECRET || 'employee-management-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
const HASH_ITERATIONS = 120000;
const HASH_KEY_LENGTH = 64;
const HASH_DIGEST = 'sha512';

function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
    const derivedKey = crypto.pbkdf2Sync(String(password), salt, HASH_ITERATIONS, HASH_KEY_LENGTH, HASH_DIGEST).toString('hex');
    return `${salt}:${derivedKey}`;
}

function verifyPassword(password, storedPassword) {
    if (!storedPassword) {
        return false;
    }

    if (!storedPassword.includes(':')) {
        return storedPassword === password;
    }

    const [salt, storedHash] = storedPassword.split(':');

    if (!salt || !storedHash) {
        return false;
    }

    const derivedHash = crypto.pbkdf2Sync(String(password), salt, HASH_ITERATIONS, HASH_KEY_LENGTH, HASH_DIGEST).toString('hex');
    const storedBuffer = Buffer.from(storedHash, 'hex');
    const derivedBuffer = Buffer.from(derivedHash, 'hex');

    if (storedBuffer.length !== derivedBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(storedBuffer, derivedBuffer);
}

router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'name, email, and password are required' });
        }

        const normalizedEmail = normalizeEmail(email);
        const existingUser = await authUserModel.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.status(409).json({ success: false, message: 'User already exists' });
        }

        const createdUser = await authUserModel.create({
            name: String(name).trim(),
            email: normalizedEmail,
            password: hashPassword(password),
        });

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                id: createdUser._id,
                name: createdUser.name,
                email: createdUser.email,
            },
        });
    } catch (error) {
        await logError('auth/register', error.message, null);
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const identifier = normalizeEmail(email);

        if (!identifier || !password) {
            return res.status(400).json({ success: false, message: 'email and password are required' });
        }

        const user = await authUserModel.findOne({ email: identifier });

        if (!user || !verifyPassword(password, user.password)) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            {
                userId: user._id.toString(),
                name: user.name,
                email: user.email,
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        await logError('auth/login', error.message, null);
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/me', verifyToken, async (req, res) => {
    try {
        const user = await authUserModel.findById(req.user.userId).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        return res.status(200).json({ success: true, data: user });
    } catch (error) {
        await logError('auth/me', error.message, null);
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/logout', verifyToken, async (req, res) => {
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;