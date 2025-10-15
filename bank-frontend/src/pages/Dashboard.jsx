import React, { useState, useEffect } from 'react';
import {
    Grid,
    Paper,
    Typography,
    Button,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
    Card,
    CardContent,
    IconButton,
    Chip,
    LinearProgress,
    useTheme,
} from '@mui/material';
import {
    AccountBalance as AccountBalanceIcon,
    Add as AddIcon,
    Refresh as RefreshIcon,
    TrendingUp as TrendingUpIcon,
    SwapHoriz as TransferIcon,
    AttachMoney as MoneyIcon,
    AccountBalanceWallet as WalletIcon,
    Security as SecurityIcon,
} from '@mui/icons-material';
import { 
    DollarSign, 
    ArrowUpCircle, 
    ArrowRightLeft, 
    CreditCard,
    TrendingUp,
    Shield,
    Plus,
    RefreshCw
} from 'lucide-react';
import { useAuth } from '../utils/AuthContext';
import { accounts, transactions } from '../services/api';
import Layout from '../components/Layout';

function Dashboard() {
    const theme = useTheme();
    const { user } = useAuth();
    const [userAccounts, setUserAccounts] = useState([]);
    const [selectedAccount, setSelectedAccount] = useState(null);
    const [transactionDialog, setTransactionDialog] = useState({
        open: false,
        type: '',
    });
    const [transactionData, setTransactionData] = useState({
        amount: '',
        toUsername: '',
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        try {
            setLoading(true);
            const response = await accounts.getAll();
            setUserAccounts(response.data);
            if (response.data.length > 0) {
                setSelectedAccount(response.data[0]);
            }
        } catch (err) {
            setError('Error fetching accounts');
        } finally {
            setLoading(false);
        }
    };

    const handleTransaction = async () => {
        setError('');
        setSuccess('');

        try {
            const amount = parseFloat(transactionData.amount);
            if (isNaN(amount) || amount <= 0) {
                throw new Error('Invalid amount');
            }

            switch (transactionDialog.type) {
                case 'deposit':
                    await transactions.deposit({
                        accountId: selectedAccount.id,
                        amount,
                    });
                    break;
                case 'transfer':
                    if (!transactionData.toUsername) {
                        throw new Error('Recipient username is required');
                    }
                    if (!selectedAccount) {
                        throw new Error('Please select an account to transfer from');
                    }
                    await transactions.transfer({
                        fromAccountId: selectedAccount.id,
                        toUsername: transactionData.toUsername,
                        amount,
                    });
                    break;
                default:
                    throw new Error('Invalid transaction type');
            }

            setSuccess('Transaction completed successfully');
            setTransactionDialog({ open: false, type: '' });
            setTransactionData({ amount: '', toUsername: '' });
            fetchAccounts();
        } catch (err) {
            setError(err.response?.data?.message || err.message);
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
                <Typography variant="h4" gutterBottom sx={{ 
                    background: 'linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: 700,
                }}>
                    Welcome to HS Bank
                </Typography>
                <Typography variant="subtitle1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
                    Manage your accounts and transactions securely with our modern banking platform
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {/* Account Summary */}
                <Grid item xs={12}>
                    <Paper
                        sx={{
                            p: 4,
                            background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #06b6d4 100%)',
                            color: 'white',
                            position: 'relative',
                            overflow: 'hidden',
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                top: 0,
                                right: 0,
                                width: '200px',
                                height: '200px',
                                background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
                                borderRadius: '50%',
                                transform: 'translate(50%, -50%)',
                            },
                        }}
                    >
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} md={6}>
                                <Typography variant="h6" gutterBottom>
                                    Total Balance
                                </Typography>
                                <Typography variant="h3">
                                    {formatCurrency(
                                        userAccounts.reduce((sum, acc) => sum + acc.balance, 0)
                                    )}
                                </Typography>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                                    <Button
                                        variant="contained"
                                        color="secondary"
                                        startIcon={<ArrowUpCircle size={20} />}
                                        onClick={() => setTransactionDialog({ open: true, type: 'deposit' })}
                                        sx={{
                                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                                            },
                                        }}
                                    >
                                        Deposit
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color="secondary"
                                        startIcon={<ArrowRightLeft size={20} />}
                                        onClick={() => setTransactionDialog({ open: true, type: 'transfer' })}
                                        sx={{
                                            background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                                            },
                                        }}
                                    >
                                        Transfer
                                    </Button>
                                </Box>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>

                {/* Accounts */}
                <Grid item xs={12}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Typography variant="h5" gutterBottom>
                            Your Accounts
                        </Typography>
                        <Button
                            variant="outlined"
                            startIcon={<Plus size={20} />}
                            onClick={() => {/* TODO: Add create account functionality */}}
                            sx={{ 
                                borderRadius: 2,
                                borderWidth: '2px',
                                '&:hover': {
                                    borderWidth: '2px',
                                    backgroundColor: 'rgba(37, 99, 235, 0.08)',
                                },
                            }}
                        >
                            Add Account
                        </Button>
                    </Box>
                    <Grid container spacing={3}>
                        {userAccounts.map((account) => (
                            <Grid item xs={12} md={6} lg={4} key={account.id}>
                                <Card
                                    sx={{
                                        cursor: 'pointer',
                                        border: selectedAccount?.id === account.id ? 2 : 0,
                                        borderColor: 'primary.main',
                                        background: selectedAccount?.id === account.id 
                                            ? 'linear-gradient(135deg, rgba(37, 99, 235, 0.05) 0%, rgba(6, 182, 212, 0.05) 100%)'
                                            : 'white',
                                        position: 'relative',
                                        overflow: 'hidden',
                                    }}
                                    onClick={() => setSelectedAccount(account)}
                                >
                                    <CardContent>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                            <Box>
                                                <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
                                                    {account.type.charAt(0).toUpperCase() + account.type.slice(1)} Account
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Account #{account.id.toString().padStart(8, '0')}
                                                </Typography>
                                            </Box>
                                            <CreditCard color="#2563eb" size={32} />
                                        </Box>
                                        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
                                            {formatCurrency(account.balance)}
                                        </Typography>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="body2" color="text.secondary">
                                                Available Balance
                                            </Typography>
                                            <Chip 
                                                label={account.type.toUpperCase()} 
                                                size="small" 
                                                color="primary" 
                                                variant="outlined"
                                            />
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Grid>

                {/* Quick Actions */}
                <Grid item xs={12}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h5" gutterBottom>
                            Quick Actions
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={4}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    startIcon={<ArrowUpCircle size={24} />}
                                    onClick={() => setTransactionDialog({ open: true, type: 'deposit' })}
                                    sx={{ 
                                        py: 2.5,
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                                        },
                                    }}
                                >
                                    <DollarSign size={20} style={{ marginRight: '8px' }} />
                                    Deposit
                                </Button>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    startIcon={<ArrowRightLeft size={24} />}
                                    onClick={() => setTransactionDialog({ open: true, type: 'transfer' })}
                                    sx={{ 
                                        py: 2.5,
                                        background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                                        },
                                    }}
                                >
                                    <ArrowRightLeft size={20} style={{ marginRight: '8px' }} />
                                    Transfer
                                </Button>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>
            </Grid>

            {/* Transaction Dialog */}
            <Dialog
                open={transactionDialog.open}
                onClose={() => setTransactionDialog({ open: false, type: '' })}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>
                    {transactionDialog.type === 'deposit' && 'Deposit Money'}
                    {transactionDialog.type === 'transfer' && 'Transfer Money'}
                </DialogTitle>
                <DialogContent>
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
                    <TextField
                        margin="dense"
                        label="Amount"
                        type="number"
                        fullWidth
                        value={transactionData.amount}
                        onChange={(e) =>
                            setTransactionData({ ...transactionData, amount: e.target.value })
                        }
                        InputProps={{
                            startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>,
                        }}
                    />
                    {transactionDialog.type === 'transfer' && (
                        <>
                            <TextField
                                margin="dense"
                                label="Recipient Username"
                                fullWidth
                                value={transactionData.toUsername}
                                onChange={(e) =>
                                    setTransactionData({ ...transactionData, toUsername: e.target.value })
                                }
                            />
                            <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                                Available test users: testuser1, testuser2
                            </Typography>
                        </>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setTransactionDialog({ open: false, type: '' })}
                    >
                        Cancel
                    </Button>
                    <Button onClick={handleTransaction} variant="contained">
                        Confirm
                    </Button>
                </DialogActions>
            </Dialog>
        </Layout>
    );
}

export default Dashboard; 