import React, { useState } from 'react';
import {
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Box,
    Alert,
    List,
    ListItem,
    ListItemText,
    Divider,
} from '@mui/material';
import { Banknote, User, Lock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';

const testUsers = [
    { username: 'HS@Bank', password: 'HS@Bank' },
    { username: 'testuser1', password: 'testuser1' },
    { username: 'testuser2', password: 'testuser2' },
];

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        password: '',
    });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            await login(formData.username, formData.password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials');
        }
    };

    const handleTestUserClick = (username, password) => {
        setFormData({ username, password });
    };

    return (
        <Container component="main" maxWidth="xs">
            <Box
                sx={{
                    marginTop: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                <Paper
                    elevation={3}
                    sx={{
                        padding: 4,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        width: '100%',
                        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.95) 100%)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Banknote size={40} color="#2563eb" />
                        <Typography component="h1" variant="h4" gutterBottom sx={{ 
                            background: 'linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            fontWeight: 700,
                            mb: 0,
                        }}>
                            HS Bank
                        </Typography>
                    </Box>
                    <Typography component="h2" variant="h5" gutterBottom>
                        Sign In
                    </Typography>

                    {error && (
                        <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Username"
                            value={formData.username}
                            onChange={(e) =>
                                setFormData({ ...formData, username: e.target.value })
                            }
                            autoFocus
                            InputProps={{
                                startAdornment: <User size={20} style={{ marginRight: '8px', color: '#6b7280' }} />,
                            }}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Password"
                            type="password"
                            value={formData.password}
                            onChange={(e) =>
                                setFormData({ ...formData, password: e.target.value })
                            }
                            InputProps={{
                                startAdornment: <Lock size={20} style={{ marginRight: '8px', color: '#6b7280' }} />,
                            }}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            endIcon={<ArrowRight size={20} />}
                            sx={{ 
                                mt: 3, 
                                mb: 2,
                                py: 1.5,
                                background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
                                },
                            }}
                        >
                            Sign In
                        </Button>
                    </Box>

                    <Divider sx={{ width: '100%', my: 2 }} />

                    <Typography variant="subtitle1" gutterBottom>
                        Test Accounts
                    </Typography>
                    <List sx={{ width: '100%' }}>
                        {testUsers.map((user) => (
                            <ListItem
                                key={user.username}
                                button
                                onClick={() => handleTestUserClick(user.username, user.password)}
                            >
                                <ListItemText
                                    primary={user.username}
                                    secondary="Click to fill credentials"
                                />
                            </ListItem>
                        ))}
                    </List>

                    <Button
                        fullWidth
                        variant="text"
                        onClick={() => navigate('/register')}
                        sx={{ mt: 2 }}
                    >
                        Don't have an account? Sign Up
                    </Button>
                </Paper>
            </Box>
        </Container>
    );
}

export default Login; 