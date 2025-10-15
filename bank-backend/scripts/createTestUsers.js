const bcrypt = require('bcryptjs');
const { runQuery, getQuery } = require('../db');

const testUsers = [
    { username: 'HS@Bank', password: 'HS@Bank' },
    { username: 'testuser1', password: 'testuser1' },
    { username: 'testuser2', password: 'testuser2' }
];

async function createTestUsers() {
    try {
        console.log('Connected to SQLite database');
        
        for (const user of testUsers) {
            // Check if user already exists
            const existingUser = await getQuery('SELECT id FROM users WHERE username = ?', [user.username]);
            
            if (!existingUser) {
                // Hash password
                const hashedPassword = await bcrypt.hash(user.password, 10);
                
                // Insert user
                const result = await runQuery(
                    'INSERT INTO users (username, password) VALUES (?, ?)',
                    [user.username, hashedPassword]
                );
                
                // Create default checking account with 10000 balance
                await runQuery(
                    'INSERT INTO accounts (user_id, balance, type) VALUES (?, ?, ?)',
                    [result.lastID, 10000.00, 'checking']
                );
                
                console.log(`Created user: ${user.username}`);
            } else {
                console.log(`User already exists: ${user.username}`);
            }
        }
        
        console.log('Test users created successfully');
    } catch (error) {
        console.error('Error creating test users:', error);
    }
}

createTestUsers(); 