import React, { useState, useEffect } from 'react';
import {
    Grid,
    Paper,
    Typography,
    Button,
    Box,
    Card,
    CardContent,
    IconButton,
    LinearProgress,
    useTheme,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
} from '@mui/material';
import {
    AccountBalance as AccountBalanceIcon,
    Add as AddIcon,
    Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useAuth } from '../utils/AuthContext';
import { accounts } from '../services/api';
import Layout from '../components/Layout';

function Accounts() {
    const theme = useTheme();
    const { user } = useAuth();
    const [userAccounts, setUserAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [createAccountDialog, setCreateAccountDialog] = useState(false);
    const [newAccountType, setNewAccountType] = useState('checking');

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        try {
            setLoading(true);
            const response = await accounts.getAll();
            setUserAccounts(response.data);
        } catch (err) {
            setError('Error fetching accounts');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAccount = async () => {
        try {
            setError('');
            setSuccess('');
            await accounts.create({ type: newAccountType });
            setSuccess('Account created successfully');
            setCreateAccountDialog(false);
            fetchAccounts();
        } catch (err) {
            setError(err.response?.data?.message || 'Error creating account');
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    if (loading) {
        return (
            <Layout>
                <LinearProgress />
            </Layout>
        );
    }

    return (
        <Layout>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" gutterBottom>
                    Your Accounts
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                    Manage your banking accounts
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}
            {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    {success}
                </Alert>
            )}

            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setCreateAccountDialog(true)}
                >
                    Create New Account
                </Button>
                <IconButton onClick={fetchAccounts} color="primary">
                    <RefreshIcon />
                </IconButton>
            </Box>

            <Grid container spacing={3}>
                {userAccounts.map((account) => (
                    <Grid item xs={12} md={6} lg={4} key={account.id}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                    <Typography variant="h6" color="primary">
                                        {account.type.charAt(0).toUpperCase() + account.type.slice(1)} Account
                                    </Typography>
                                    <AccountBalanceIcon color="primary" />
                                </Box>
                                <Typography variant="h4" gutterBottom>
                                    {formatCurrency(account.balance)}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Account ID: {account.id}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Created: {new Date(account.created_at).toLocaleDateString()}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Create Account Dialog */}
            <Dialog
                open={createAccountDialog}
                onClose={() => setCreateAccountDialog(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Create New Account</DialogTitle>
                <DialogContent>
                    <TextField
                        select
                        fullWidth
                        label="Account Type"
                        value={newAccountType}
                        onChange={(e) => setNewAccountType(e.target.value)}
                        margin="normal"
                        SelectProps={{
                            native: true,
                        }}
                    >
                        <option value="checking">Checking Account</option>
                        <option value="savings">Savings Account</option>
                    </TextField>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setCreateAccountDialog(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleCreateAccount} variant="contained">
                        Create Account
                    </Button>
                </DialogActions>
            </Dialog>
        </Layout>
    );
}

export default Accounts; 