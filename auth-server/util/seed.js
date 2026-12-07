// auth-server/util/seed.js
// Run from auth-server/ with:  node util/seed.js
// Replaces every user with three test students whose passwords are bcrypt hashes.
require('dotenv').config()
const bcrypt = require('bcrypt')
const pool = require('./database')

async function seed() {
    const hash = async pw => bcrypt.hash(pw, 10)

    // Deleting users also deletes their completions (ON DELETE CASCADE)
    await pool.query('DELETE FROM users')
    // Start ids at 1 again so student1 is id 1, student2 is id 2, ...
    await pool.query('ALTER TABLE users AUTO_INCREMENT = 1')

    await pool.query(
        'INSERT INTO users (username, password_hash) VALUES ?',
        [[
            ['student1', await hash('password123')],
            ['student2', await hash('password123')],
            ['student3', await hash('password123')]
        ]]
    )

    // student1 starts with CSC1700 and CSC2200 completed, like the M2 seed data.
    // student2 and student3 start with nothing, so the three histories differ.
    const [rows] = await pool.query('SELECT id FROM users WHERE username = ?', ['student1'])
    await pool.query(
        'INSERT INTO completions (user_id, course_id) VALUES ?',
        [[[rows[0].id, 1], [rows[0].id, 3]]]
    )

    console.log('Users seeded.')
    process.exit(0)
}

seed().catch(err => {
    console.error('Seeding failed:', err.message)
    process.exit(1)
})
