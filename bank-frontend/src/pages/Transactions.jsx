import React, { useState, useEffect } from 'react';
import {
    Grid,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Chip,
    Box,
    Alert,
    LinearProgress,
    Card,
    CardContent,
    IconButton,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
    useTheme,
} from '@mui/material';
import {
    TrendingUp as TrendingUpIcon,
    SwapHoriz as TransferIcon,
    Refresh as RefreshIcon,
} from '@mui/icons-material';
import { 
    ArrowUpCircle, 
    ArrowRightLeft, 
    RefreshCw,
    Filter,
    X,
    TrendingUp,
    ArrowRightLeft as TransferIconLucide
} from 'lucide-react';
import { transactions } from '../services/api';
import Layout from '../components/Layout';

function Transactions() {
    const theme = useTheme();
    const [transactionHistory, setTransactionHistory] = useState([]);
    const [filteredTransactions, setFilteredTransactions] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState({
        totalDeposits: 0,
        totalTransfers: 0,
    });
    const [filters, setFilters] = useState({
        type: '',
        dateFrom: '',
        dateTo: '',
        amountMin: '',
        amountMax: '',
    });

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await transactions.getHistory();
            setTransactionHistory(response.data);
            setFilteredTransactions(response.data);
            
            // Calculate summary
            const summary = response.data.reduce((acc, transaction) => {
                if (transaction.type === 'deposit') {
                    acc.totalDeposits += parseFloat(transaction.amount);
                } else if (transaction.type === 'transfer') {
                    acc.totalTransfers += parseFloat(transaction.amount);
                }
                return acc;
            }, { totalDeposits: 0, totalTransfers: 0 });
            
            setSummary(summary);
        } catch (err) {
            setError('Error fetching transaction history');
            console.error('Error:', err);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...transactionHistory];

        if (filters.type) {
            filtered = filtered.filter(t => t.type === filters.type);
        }

        if (filters.dateFrom) {
            filtered = filtered.filter(t => new Date(t.created_at) >= new Date(filters.dateFrom));
        }

        if (filters.dateTo) {
            filtered = filtered.filter(t => new Date(t.created_at) <= new Date(filters.dateTo));
        }

        if (filters.amountMin) {
            filtered = filtered.filter(t => parseFloat(t.amount) >= parseFloat(filters.amountMin));
        }

        if (filters.amountMax) {
            filtered = filtered.filter(t => parseFloat(t.amount) <= parseFloat(filters.amountMax));
        }

        setFilteredTransactions(filtered);
        setPage(0);
    };

    const clearFilters = () => {
        setFilters({
            type: '',
            dateFrom: '',
            dateTo: '',
            amountMin: '',
            amountMax: '',
        });
        setFilteredTransactions(transactionHistory);
        setPage(0);
    };

    useEffect(() => {
        applyFilters();
    }, [filters, transactionHistory]);

    useEffect(() => {
        fetchTransactions();
    }, []);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const getTransactionTypeColor = (type) => {
        switch (type) {
            case 'deposit':
                return 'success';
            case 'transfer':
                return 'info';
            default:
                return 'default';
        }
    };

    const getTransactionIcon = (type) => {
        switch (type) {
            case 'deposit':
                return <ArrowUpCircle size={16} />;
            case 'transfer':
                return <ArrowRightLeft size={16} />;
            default:
                return null;
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString();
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
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" gutterBottom>
                        Transaction History
                    </Typography>
                    <Typography variant="subtitle1" color="text.secondary">
                        View and track all your banking transactions
                    </Typography>
                </Box>
                <IconButton 
                    onClick={fetchTransactions} 
                    color="primary" 
                    size="large"
                    sx={{
                        background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                        color: 'white',
                        '&:hover': {
                            background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
                            transform: 'translateY(-2px)',
                        },
                    }}
                >
                    <RefreshCw size={24} />
                </IconButton>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {/* Filters */}
            <Paper sx={{ p: 3, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Filter size={20} color="#2563eb" />
                    <Typography variant="h6" gutterBottom sx={{ mb: 0 }}>
                        Filter Transactions
                    </Typography>
                </Box>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6} md={2}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Type</InputLabel>
                            <Select
                                value={filters.type}
                                label="Type"
                                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                            >
                                <MenuItem value="">All Types</MenuItem>
                                <MenuItem value="deposit">Deposit</MenuItem>
                                <MenuItem value="transfer">Transfer</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <TextField
                            fullWidth
                            size="small"
                            label="From Date"
                            type="date"
                            value={filters.dateFrom}
                            onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <TextField
                            fullWidth
                            size="small"
                            label="To Date"
                            type="date"
                            value={filters.dateTo}
                            onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Min Amount"
                            type="number"
                            value={filters.amountMin}
                            onChange={(e) => setFilters({ ...filters, amountMin: e.target.value })}
                            InputProps={{
                                startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>,
                            }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Max Amount"
                            type="number"
                            value={filters.amountMax}
                            onChange={(e) => setFilters({ ...filters, amountMax: e.target.value })}
                            InputProps={{
                                startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>,
                            }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<X size={20} />}
                            onClick={clearFilters}
                            sx={{ 
                                height: '40px',
                                borderWidth: '2px',
                                '&:hover': {
                                    borderWidth: '2px',
                                    backgroundColor: 'rgba(239, 68, 68, 0.08)',
                                },
                            }}
                        >
                            Clear Filters
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {/* Summary Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <ArrowUpCircle color="#10b981" size={24} style={{ marginRight: '8px' }} />
                                <Typography variant="h6">Total Deposits</Typography>
                            </Box>
                            <Typography variant="h4" color="success.main">
                                {formatCurrency(summary.totalDeposits)}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <ArrowRightLeft color="#8b5cf6" size={24} style={{ marginRight: '8px' }} />
                                <Typography variant="h6">Total Transfers</Typography>
                            </Box>
                            <Typography variant="h4" color="info.main">
                                {formatCurrency(summary.totalTransfers)}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Transaction Table */}
            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Type</TableCell>
                                <TableCell>Amount</TableCell>
                                <TableCell>From</TableCell>
                                <TableCell>To</TableCell>
                                <TableCell>Date</TableCell>
                                <TableCell>Account Type</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredTransactions
                                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                .map((transaction) => (
                                    <TableRow key={transaction.id}>
                                        <TableCell>
                                            <Chip
                                                icon={getTransactionIcon(transaction.type)}
                                                label={transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                                                color={getTransactionTypeColor(transaction.type)}
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography
                                            color={
                                                transaction.type === 'deposit'
                                                    ? 'success.main'
                                                    : 'info.main'
                                            }
                                            >
                                                {formatCurrency(transaction.amount)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            {transaction.from_username || '-'}
                                            {transaction.from_account_type && (
                                                <Typography variant="caption" display="block" color="text.secondary">
                                                    {transaction.from_account_type}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {transaction.to_username || '-'}
                                            {transaction.to_account_type && (
                                                <Typography variant="caption" display="block" color="text.secondary">
                                                    {transaction.to_account_type}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell>{formatDate(transaction.created_at)}</TableCell>
                                        <TableCell>
                                            {transaction.type === 'deposit' && transaction.to_account_type}
                                            {transaction.type === 'transfer' && (
                                                <>
                                                    {transaction.from_account_type} → {transaction.to_account_type}
                                                </>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={filteredTransactions.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </Paper>
        </Layout>
    );
}

export default Transactions; 