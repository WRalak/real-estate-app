import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    IconButton,
    Box,
    TextField,
    MenuItem
} from '@mui/material';
import { Delete } from '@mui/icons-material';
import { toast } from 'react-toastify';
import api from '../services/api';

export default function Users() {
    const [users, setUsers] = useState([]);
    const [roleFilter, setRoleFilter] = useState('');

    useEffect(() => {
        loadUsers();
    }, [roleFilter]);

    const loadUsers = async () => {
        try {
            const params = roleFilter ? { role: roleFilter } : {};
            const response = await api.get('/admin/users', { params });
            if (response.data.success) {
                setUsers(response.data.data);
            }
        } catch (error) {
            toast.error('Failed to load users');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/admin/users/${id}`);
                toast.success('User deleted successfully');
                loadUsers();
            } catch (error) {
                toast.error('Failed to delete user');
            }
        }
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">
                    Users Management
                </Typography>
                <TextField
                    select
                    label="Filter by Role"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    sx={{ minWidth: 150 }}
                    size="small"
                >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="user">User</MenuItem>
                    <MenuItem value="agent">Agent</MenuItem>
                    <MenuItem value="landlord">Landlord</MenuItem>
                </TextField>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Phone</TableCell>
                            <TableCell>Role</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Joined</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map((user) => (
                            <TableRow key={user._id}>
                                <TableCell>{user.fullName}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>{user.phone || '-'}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={user.role.toUpperCase()}
                                        size="small"
                                        color={user.role === 'admin' ? 'error' : 'default'}
                                    />
                                </TableCell>
                                <TableCell>
                                    {user.role === 'agent' && (
                                        <Chip
                                            label={user.isApproved ? 'Approved' : 'Pending'}
                                            size="small"
                                            color={user.isApproved ? 'success' : 'warning'}
                                        />
                                    )}
                                </TableCell>
                                <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                                <TableCell align="center">
                                    {user.role !== 'admin' && (
                                        <IconButton
                                            color="error"
                                            size="small"
                                            onClick={() => handleDelete(user._id)}
                                        >
                                            <Delete />
                                        </IconButton>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Container>
    );
}
