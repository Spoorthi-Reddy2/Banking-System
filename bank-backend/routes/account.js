const express = require('express');
const router = express.Router();
const { runQuery, getQuery, allQuery } = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

// Get user's accounts
router.get('/', authMiddleware, async (req, res) => {
    try {
        const accounts = await allQuery(`
            SELECT id, balance, type, created_at 
            FROM accounts 
            WHERE user_id = ?
        `, [req.user.id]);

        res.json(accounts);
    } catch (error) {
        console.error('Error fetching accounts:', error);
        res.status(500).json({ message: 'Error fetching accounts' });
    }
});

// Get account balance
router.get('/:accountId/balance', authMiddleware, async (req, res) => {
    try {
        const account = await getQuery(`
            SELECT balance 
            FROM accounts 
            WHERE id = ? AND user_id = ?
        `, [req.params.accountId, req.user.id]);

        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }

        res.json({ balance: account.balance });
    } catch (error) {
        console.error('Error fetching balance:', error);
        res.status(500).json({ message: 'Error fetching balance' });
    }
});

// Create new account
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { type } = req.body;
        
        const result = await runQuery(`
            INSERT INTO accounts (user_id, balance, type) 
            VALUES (?, ?, ?)
        `, [req.user.id, 0.00, type || 'checking']);

        res.status(201).json({ 
            message: 'Account created successfully',
            accountId: result.lastID 
        });
    } catch (error) {
        console.error('Error creating account:', error);
        res.status(500).json({ message: 'Error creating account' });
    }
});

module.exports = router; 