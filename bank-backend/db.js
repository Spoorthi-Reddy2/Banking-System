const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

// Initialize database connection
const db = new sqlite3.Database(path.join(__dirname, 'bank.db'), (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
        initDB();
    }
});

// Helper function to run SQL queries with promises
function runQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        if (sql.trim().toLowerCase().startsWith('select')) {
            db.all(sql, params, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        } else {
            db.run(sql, params, function(err) {
                if (err) reject(err);
                else resolve(this);
            });
        }
    });
}

function getQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

function allQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// Initialize database tables
async function initDB() {
    try {
        // Users table
        await runQuery(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Accounts table
        await runQuery(`
            CREATE TABLE IF NOT EXISTS accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                balance DECIMAL(10,2) DEFAULT 0.00,
                type TEXT DEFAULT 'checking',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        `);

        // Drop existing transactions table if it exists
        await runQuery('DROP TABLE IF EXISTS transactions');

        // Transactions table
        await runQuery(`
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                type TEXT NOT NULL,
                amount DECIMAL(10,2) NOT NULL,
                from_account_id INTEGER,
                to_account_id INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (from_account_id) REFERENCES accounts(id),
                FOREIGN KEY (to_account_id) REFERENCES accounts(id)
            )
        `);

        // Create indexes for better performance
        await runQuery(`CREATE INDEX IF NOT EXISTS idx_username ON users(username)`);
        await runQuery(`CREATE INDEX IF NOT EXISTS idx_user_id ON accounts(user_id)`);
        await runQuery(`CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id)`);
        await runQuery(`CREATE INDEX IF NOT EXISTS idx_transactions_accounts ON transactions(from_account_id, to_account_id)`);

        // Seed initial data
        await seedDB();
    } catch (error) {
        console.error('Error initializing database:', error);
    }
}

// Initialize database with sample data
async function seedDB() {
    try {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        // Check if admin exists
        const adminExists = await getQuery('SELECT id FROM users WHERE username = ?', ['admin']);
        
        if (!adminExists) {
            // Insert admin user
            const result = await runQuery(
                'INSERT INTO users (username, password) VALUES (?, ?)',
                ['admin', hashedPassword]
            );
            
            // Create account for admin
            await runQuery(
                'INSERT INTO accounts (user_id, balance, type) VALUES (?, ?, ?)',
                [result.lastID, 10000.00, 'checking']
            );
        }
    } catch (error) {
        console.error('Error seeding database:', error);
    }
}

// Export database functions
module.exports = {
    runQuery,
    getQuery,
    allQuery,
    db
}; 