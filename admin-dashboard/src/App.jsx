import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box, AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AgentRequests from './pages/AgentRequests';
import Users from './pages/Users';
import Properties from './pages/Properties';

const theme = createTheme({
    palette: {
        primary: {
            main: '#2563eb',
        },
    },
});

function Navigation() {
    const { logout } = useAuth();

    return (
        <AppBar position="static">
            <Toolbar>
                <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                    Real Estate Admin
                </Typography>
                <Button color="inherit" href="/">Dashboard</Button>
                <Button color="inherit" href="/agent-requests">Agent Requests</Button>
                <Button color="inherit" href="/users">Users</Button>
                <Button color="inherit" href="/properties">Properties</Button>
                <Button color="inherit" onClick={logout}>Logout</Button>
            </Toolbar>
        </AppBar>
    );
}

function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) return <div>Loading...</div>;
    if (!isAuthenticated) return <Navigate to="/login" />;

    return (
        <>
            <Navigation />
            {children}
        </>
    );
}

function AppContent() {
    const { isAuthenticated } = useAuth();

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={
                    isAuthenticated ? <Navigate to="/" /> : <Login />
                } />
                <Route path="/" element={
                    <ProtectedRoute><Dashboard /></ProtectedRoute>
                } />
                <Route path="/agent-requests" element={
                    <ProtectedRoute><AgentRequests /></ProtectedRoute>
                } />
                <Route path="/users" element={
                    <ProtectedRoute><Users /></ProtectedRoute>
                } />
                <Route path="/properties" element={
                    <ProtectedRoute><Properties /></ProtectedRoute>
                } />
            </Routes>
        </BrowserRouter>
    );
}

export default function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <AuthProvider>
                <AppContent />
                <ToastContainer position="bottom-right" />
            </AuthProvider>
        </ThemeProvider>
    );
}
