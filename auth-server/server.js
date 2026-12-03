// auth-server/server.js
// Handles registration and login and issues JWTs. It knows nothing about courses.
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const pool = require('./util/database')

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'}))
app.use(express.json())

// POST /register
app.post('/register', async (req, res) => {
    const {userName, password} = req.body || {}
    if (!userName || !password || typeof userName !== 'string' || typeof password !== 'string') {
        return res.status(400).json({error: 'userName and password are required'})
    }
    if (userName.trim().length > 50) {
        return res.status(400).json({error: 'userName must be 50 characters or fewer'})
    }

    try {
        // bcrypt.hash runs BEFORE the INSERT: plain text is never stored
        const hash = await bcrypt.hash(password, 10)
        await pool.query(
            'INSERT INTO users (username, password_hash) VALUES (?, ?)',
            [userName.trim(), hash]
        )
        res.status(201).json({message: 'User created'})
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({error: 'Username already taken'})
        }
        res.status(500).json({error: err.message})
    }
})

// POST /login
app.post('/login', async (req, res) => {
    const {userName, password} = req.body || {}
    if (!userName || !password || typeof userName !== 'string' || typeof password !== 'string') {
        return res.status(400).json({error: 'userName and password are required'})
    }

    try {
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE username = ?', [userName]
        )
        // Same message for an unknown user and a wrong password, so the API
        // does not reveal which usernames exist.
        if (rows.length === 0) {
            return res.status(401).json({error: 'Invalid username or password'})
        }

        const user = rows[0]
        const match = await bcrypt.compare(password, user.password_hash)
        if (!match) {
            return res.status(401).json({error: 'Invalid username or password'})
        }

        const accessToken = jwt.sign(
            {id: user.id, name: user.username},
            process.env.ACCESS_TOKEN_SECRET,
            {expiresIn: '1h'}
        )
        res.json({accessToken})
    } catch (err) {
        res.status(500).json({error: err.message})
    }
})

app.listen(PORT, () => {
    console.log(`AuthServer running at http://localhost:${PORT}`)
})
