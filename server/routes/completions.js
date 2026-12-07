// server/routes/completions.js
const express = require('express')
const pool = require('../util/database')
const {getCoursesWithPrereqs, replaceCompletions} = require('../util/courseData')
const authenticateToken = require('../util/authenticateToken')

const router = express.Router()

// Every completed course must have all of its prerequisites in the array too.
// An id that is not a real course makes the set invalid.
const isValidCompletionSet = (courses, completed) => {
    return completed.every(id => {
        const course = courses.find(c => c.id === id)
        return course && course.prerequisites.every(p => completed.includes(p))
    })
}

// Reads one user's completed course ids
async function readCompletions(userId) {
    const [rows] = await pool.query(
        'SELECT course_id FROM completions WHERE user_id = ? ORDER BY course_id',
        [userId]
    )
    return rows.map(r => r.course_id)
}

// GET /api/completions
router.get('/completions', authenticateToken, async (req, res) => {
    try {
        res.json(await readCompletions(req.user.id))
    } catch (err) {
        res.status(500).json({error: err.message})
    }
})

// PUT /api/completions
router.put('/completions', authenticateToken, async (req, res) => {
    const userId = req.user.id // from the verified token, never from the request body
    const body = req.body
    if (!Array.isArray(body) || !body.every(Number.isInteger)) {
        return res.status(400).json({error: 'Body must be an array of course ids'})
    }

    // Duplicates would break the (user_id, course_id) primary key
    const completed = [...new Set(body)]

    try {
        const courses = await getCoursesWithPrereqs(pool)
        if (!isValidCompletionSet(courses, completed)) {
            return res.status(400).json({
                error: 'Invalid completion list: a course is missing a prerequisite or does not exist'
            })
        }

        await replaceCompletions(pool, userId, completed)
        res.json(await readCompletions(userId))
    } catch (err) {
        res.status(500).json({error: err.message})
    }
})

module.exports = router