// server/util/authenticateToken.js
// Verifies the JWT in the Authorization header ("Bearer <token>").
// On success req.user = { id, name, iat, exp } and the route runs.
const jwt = require('jsonwebtoken')

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization
    const token = authHeader && authHeader.split(' ')[1]
    if (!token) {
        return res.status(401).json({error: 'No token provided'})
    }

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, {algorithms: ['HS256']}, (err, user) => {
        if (err) {
            return res.status(403).json({error: 'Invalid or expired token'})
        }
        req.user = user
        next()
    })
}

module.exports = authenticateToken
