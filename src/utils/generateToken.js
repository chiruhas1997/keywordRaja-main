const jwt = require('jsonwebtoken');

const generateToken = (id, isAdmin) => {
    const expiresIn = process.env.JWT_EXPIRES_IN && process.env.JWT_EXPIRES_IN.trim()
        ? process.env.JWT_EXPIRES_IN.trim()
        : '30d';

    return jwt.sign({ id, isAdmin }, process.env.JWT_SECRET, {
        expiresIn,
    });
};

module.exports = generateToken;
