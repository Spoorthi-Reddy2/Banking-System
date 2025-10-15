const express = require('express');
const router = express.Router();
const { runQuery } = require('../db');
const auth = require('../middleware/auth');

// Get all accounts for the authenticated user
router.get('/', auth, async (req, res) => {
    try {
        const accounts = await runQuery(
            'SELECT * FROM accounts WHERE user_id = ?',
            [req.user.id]
        );
        res.json(accounts);
    } catch (error) {
        console.error('Error fetching accounts:', error);
        res.status(500).json({ message: 'Error fetching accounts' });
    }
});

// Create a new account
router.post('/', auth, async (req, res) => {
    const { type } = req.body;
    
    if (!type || !['checking', 'savings'].includes(type)) {
        return res.status(400).json({ message: 'Invalid account type' });
    }

    try {
        const result = await runQuery(
            'INSERT INTO accounts (user_id, type, balance) VALUES (?, ?, ?)',
            [req.user.id, type, 0]
        );
        
        const newAccount = await runQuery(
            'SELECT * FROM accounts WHERE id = ?',
            [result.lastID]
        );
        
        res.status(201).json(newAccount[0]);
    } catch (error) {
        console.error('Error creating account:', error);
        res.status(500).json({ message: 'Error creating account' });
    }
});

// Get account by ID
router.get('/:id', auth, async (req, res) => {
    try {
        const accounts = await runQuery(
            'SELECT * FROM accounts WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );
        
        if (accounts.length === 0) {
            return res.status(404).json({ message: 'Account not found' });
        }
        
        res.json(accounts[0]);
    } catch (error) {
        console.error('Error fetching account:', error);
        res.status(500).json({ message: 'Error fetching account' });
    }
});

module.exports = router; 