const express = require('express');
const router = express.Router();
const { runQuery } = require('../db');
const auth = require('../middleware/auth');

// Get transaction history for the authenticated user
router.get('/history', auth, async (req, res) => {
    try {
        const transactions = await runQuery(
            `SELECT 
                t.*,
                a1.type as from_account_type,
                a2.type as to_account_type,
                u1.username as from_username,
                u2.username as to_username
            FROM transactions t
            LEFT JOIN accounts a1 ON t.from_account_id = a1.id
            LEFT JOIN accounts a2 ON t.to_account_id = a2.id
            LEFT JOIN users u1 ON a1.user_id = u1.id
            LEFT JOIN users u2 ON a2.user_id = u2.id
            WHERE t.user_id = ?
            ORDER BY t.created_at DESC`,
            [req.user.id]
        );
        res.json(transactions);
    } catch (error) {
        console.error('Error fetching transactions:', error);
        res.status(500).json({ message: 'Error fetching transactions' });
    }
});

// Create a deposit transaction
router.post('/deposit', auth, async (req, res) => {
    const { accountId, amount } = req.body;

    if (!accountId || !amount || amount <= 0) {
        return res.status(400).json({ message: 'Invalid deposit details' });
    }

    try {
        // Start transaction
        await runQuery('BEGIN TRANSACTION');

        // Create transaction record
        const result = await runQuery(
            'INSERT INTO transactions (user_id, type, amount, to_account_id) VALUES (?, ?, ?, ?)',
            [req.user.id, 'deposit', amount, accountId]
        );

        // Update account balance
        await runQuery(
            'UPDATE accounts SET balance = balance + ? WHERE id = ? AND user_id = ?',
            [amount, accountId, req.user.id]
        );

        await runQuery('COMMIT');
        res.status(201).json({ message: 'Deposit successful' });
    } catch (error) {
        await runQuery('ROLLBACK');
        console.error('Error processing deposit:', error);
        res.status(500).json({ message: 'Error processing deposit' });
    }
});

// Create a transfer transaction
router.post('/transfer', auth, async (req, res) => {
    try {
        const { fromAccountId, toUsername, amount } = req.body;

        if (!fromAccountId || !toUsername || !amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid transfer details' });
        }

        // Get the recipient's account
        const recipientAccount = await runQuery(
            `SELECT a.*, u.id as user_id FROM accounts a 
             JOIN users u ON a.user_id = u.id 
             WHERE u.username = ? AND a.id != ? 
             LIMIT 1`,
            [toUsername, fromAccountId]
        );

        if (!recipientAccount || recipientAccount.length === 0) {
            return res.status(400).json({ message: 'Recipient account not found' });
        }

        const toAccountId = recipientAccount[0].id;
        const recipientUserId = recipientAccount[0].user_id;

        // Check if sender has sufficient balance
        const senderAccount = await runQuery(
            'SELECT * FROM accounts WHERE id = ? AND user_id = ?',
            [fromAccountId, req.user.id]
        );

        if (!senderAccount || senderAccount.length === 0) {
            return res.status(400).json({ message: 'Sender account not found' });
        }

        if (senderAccount[0].balance < amount) {
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        // Start transaction
        await runQuery('BEGIN TRANSACTION');

        try {
            // Update sender's balance
            await runQuery(
                'UPDATE accounts SET balance = balance - ? WHERE id = ? AND user_id = ?',
                [amount, fromAccountId, req.user.id]
            );

            // Update recipient's balance
            await runQuery(
                'UPDATE accounts SET balance = balance + ? WHERE id = ?',
                [amount, toAccountId]
            );

            // Log the transaction for sender
            await runQuery(
                `INSERT INTO transactions (user_id, type, amount, from_account_id, to_account_id) 
                 VALUES (?, 'transfer', ?, ?, ?)`,
                [req.user.id, amount, fromAccountId, toAccountId]
            );

            // Log the transaction for recipient
            await runQuery(
                `INSERT INTO transactions (user_id, type, amount, from_account_id, to_account_id) 
                 VALUES (?, 'transfer', ?, ?, ?)`,
                [recipientUserId, amount, fromAccountId, toAccountId]
            );

            await runQuery('COMMIT');
            res.json({ message: 'Transfer successful' });
        } catch (error) {
            await runQuery('ROLLBACK');
            throw error;
        }
    } catch (error) {
        console.error('Transfer error:', error);
        res.status(500).json({ message: 'Error processing transfer' });
    }
});

module.exports = router; 