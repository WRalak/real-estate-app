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
    Button,
    Chip,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField
} from '@mui/material';
import { CheckCircle, Cancel } from '@mui/icons-material';
import { toast } from 'react-toastify';
import api from '../services/api';

export default function AgentRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [rejectDialog, setRejectDialog] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        loadRequests();
    }, []);

    const loadRequests = async () => {
        try {
            const response = await api.get('/admin/agent-requests');
            if (response.data.success) {
                setRequests(response.data.data);
            }
        } catch (error) {
            toast.error('Failed to load agent requests');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            const response = await api.put(`/admin/agent-requests/${id}/approve`);
            if (response.data.success) {
                toast.success('Agent request approved successfully');
                loadRequests();
            }
        } catch (error) {
            toast.error('Failed to approve request');
        }
    };

    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            toast.error('Please provide a reason for rejection');
            return;
        }

        try {
            const response = await api.put(`/admin/agent-requests/${selectedRequest}/reject`, {
                reason: rejectionReason
            });
            if (response.data.success) {
                toast.success('Agent request rejected');
                setRejectDialog(false);
                setRejectionReason('');
                loadRequests();
            }
        } catch (error) {
            toast.error('Failed to reject request');
        }
    };

    const openRejectDialog = (id) => {
        setSelectedRequest(id);
        setRejectDialog(true);
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom fontWeight="bold">
                Agent Approval Requests
            </Typography>

            <TableContainer component={Paper} sx={{ mt: 3 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>User Name</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Business Name</TableCell>
                            <TableCell>License Number</TableCell>
                            <TableCell>Phone</TableCell>
                            <TableCell>Payment</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {requests.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} align="center">
                                    <Typography color="text.secondary">No pending requests</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            requests.map((request) => (
                                <TableRow key={request._id}>
                                    <TableCell>{request.userId?.fullName}</TableCell>
                                    <TableCell>{request.userId?.email}</TableCell>
                                    <TableCell>{request.businessName}</TableCell>
                                    <TableCell>{request.licenseNumber}</TableCell>
                                    <TableCell>{request.userId?.phone || 'N/A'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={request.paymentStatus?.toUpperCase() || 'UNPAID'}
                                            color={request.paymentStatus === 'paid' ? 'success' : 'default'}
                                            variant={request.paymentStatus === 'paid' ? 'filled' : 'outlined'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={request.status.toUpperCase()}
                                            color={
                                                request.status === 'approved' ? 'success' :
                                                    request.status === 'rejected' ? 'error' : 'warning'
                                            }
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {new Date(request.createdAt).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell align="center">
                                        {request.status === 'pending' && (
                                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                                                <Button
                                                    variant="contained"
                                                    color="success"
                                                    size="small"
                                                    startIcon={<CheckCircle />}
                                                    onClick={() => handleApprove(request._id)}
                                                >
                                                    Approve
                                                </Button>
                                                <Button
                                                    variant="contained"
                                                    color="error"
                                                    size="small"
                                                    startIcon={<Cancel />}
                                                    onClick={() => openRejectDialog(request._id)}
                                                >
                                                    Reject
                                                </Button>
                                            </Box>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={rejectDialog} onClose={() => setRejectDialog(false)}>
                <DialogTitle>Reject Agent Request</DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        multiline
                        rows={4}
                        label="Reason for Rejection"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        sx={{ mt: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRejectDialog(false)}>Cancel</Button>
                    <Button onClick={handleReject} variant="contained" color="error">
                        Reject
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
