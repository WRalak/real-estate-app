import React, { useState, useEffect } from 'react';
import {
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    Box
} from '@mui/material';
import {
    People,
    Business,
    PersonAdd,
    Apartment
} from '@mui/icons-material';
import api from '../services/api';

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalAgents: 0,
        totalLandlords: 0,
        totalProperties: 0,
        activeProperties: 0,
        pendingAgentRequests: 0
    });

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const response = await api.get('/admin/stats');
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    };

    const StatCard = ({ title, value, icon: Icon, color }) => (
        <Card>
            <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                        <Typography color="text.secondary" gutterBottom variant="overline">
                            {title}
                        </Typography>
                        <Typography variant="h3" fontWeight="bold">
                            {value}
                        </Typography>
                    </Box>
                    <Box sx={{
                        backgroundColor: `${color}.lighter`,
                        p: 2,
                        borderRadius: 2
                    }}>
                        <Icon sx={{ fontSize: 40, color: `${color}.main` }} />
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom fontWeight="bold">
                Dashboard Overview
            </Typography>

            <Grid container spacing={3} sx={{ mt: 2 }}>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard
                        title="Total Users"
                        value={stats.totalUsers}
                        icon={People}
                        color="primary"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard
                        title="Total Agents"
                        value={stats.totalAgents}
                        icon={PersonAdd}
                        color="success"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard
                        title="Landlords"
                        value={stats.totalLandlords}
                        icon={Business}
                        color="info"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard
                        title="Total Properties"
                        value={stats.totalProperties}
                        icon={Apartment}
                        color="warning"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard
                        title="Active Properties"
                        value={stats.activeProperties}
                        icon={Apartment}
                        color="success"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard
                        title="Pending Requests"
                        value={stats.pendingAgentRequests}
                        icon={PersonAdd}
                        color="error"
                    />
                </Grid>
            </Grid>
        </Container>
    );
}
