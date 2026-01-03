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
    IconButton
} from '@mui/material';
import { Delete } from '@mui/icons-material';
import { toast } from 'react-toastify';
import api from '../services/api';

export default function Properties() {
    const [properties, setProperties] = useState([]);

    useEffect(() => {
        loadProperties();
    }, []);

    const loadProperties = async () => {
        try {
            const response = await api.get('/admin/properties');
            if (response.data.success) {
                setProperties(response.data.data);
            }
        } catch (error) {
            toast.error('Failed to load properties');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this property?')) {
            try {
                await api.delete(`/admin/properties/${id}`);
                toast.success('Property deleted successfully');
                loadProperties();
            } catch (error) {
                toast.error('Failed to delete property');
            }
        }
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom fontWeight="bold">
                Properties Management
            </Typography>

            <TableContainer component={Paper} sx={{ mt: 3 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Title</TableCell>
                            <TableCell>Owner</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Price</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Location</TableCell>
                            <TableCell>Created</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {properties.map((property) => (
                            <TableRow key={property._id}>
                                <TableCell>{property.title}</TableCell>
                                <TableCell>{property.owner?.fullName}</TableCell>
                                <TableCell>
                                    <Chip label={property.propertyType.toUpperCase()} size="small" />
                                </TableCell>
                                <TableCell>${property.price.toLocaleString()}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={property.status.toUpperCase()}
                                        color={property.status === 'active' ? 'success' : 'default'}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>{property.location?.city}</TableCell>
                                <TableCell>{new Date(property.createdAt).toLocaleDateString()}</TableCell>
                                <TableCell align="center">
                                    <IconButton
                                        color="error"
                                        size="small"
                                        onClick={() => handleDelete(property._id)}
                                    >
                                        <Delete />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Container>
    );
}
