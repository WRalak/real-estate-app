import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../../services/auth';
import { useAuth } from '../../context/AuthContext';

export default function AgentRequestScreen({ navigation }) {
    const [loading, setLoading] = useState(false);
    const { user } = useAuth();
    const [form, setForm] = useState({
        businessName: '',
        licenseNumber: '',
        notes: ''
    });

    const updateForm = (key, value) => {
        setForm(prev => ({ ...prev, [key]: value }));
    };

    const handlePayment = async () => {
        setLoading(true);
        try {
            const { paymentService } = require('../../services/auth');
            const result = await paymentService.createCheckoutSession();
            if (result.success && result.data.url) {
                const { Linking } = require('react-native');
                Linking.openURL(result.data.url);
                Alert.alert(
                    'Redirecting to Payment',
                    'We are opening your secure payment page. Once paid, your application will be reviewed.',
                    [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
            }
        } catch (error) {
            Alert.alert('Payment Error', 'Failed to initialize payment. You can try again from your profile.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!form.businessName || !form.licenseNumber) {
            Alert.alert('Missing Info', 'Please fill in your Business Name and License Number');
            return;
        }

        setLoading(true);
        try {
            // In a real app, we'd append files here. For this MVP, we'll send the data.
            const formData = new FormData();
            formData.append('businessName', form.businessName);
            formData.append('licenseNumber', form.licenseNumber);
            formData.append('notes', form.notes);

            const result = await authService.requestAgent(formData);
            if (result.success) {
                Alert.alert(
                    'Application Submitted',
                    'Step 1 Complete! Now, please pay the professional verification fee ($50) to proceed.',
                    [
                        { text: 'Pay Later', onPress: () => navigation.goBack(), style: 'cancel' },
                        { text: 'Pay Now', onPress: handlePayment }
                    ]
                );
            }
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to submit application');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={28} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Become an Agent</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.infoCard}>
                    <Ionicons name="shield-checkmark" size={48} color="#2563eb" />
                    <Text style={styles.infoTitle}>Verified Agent Benefits</Text>
                    <Text style={styles.infoText}>
                        • Post unlimited property listings{'\n'}
                        • Get a verified "Agent" badge{'\n'}
                        • Appear in professional agent searches{'\n'}
                        • Direct user engagement tracking
                    </Text>
                </View>

                <Text style={styles.label}>Business / Agency Name *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter your registered agency name"
                    value={form.businessName}
                    onChangeText={v => updateForm('businessName', v)}
                />

                <Text style={styles.label}>Real Estate License Number *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter your valid professional license"
                    value={form.licenseNumber}
                    onChangeText={v => updateForm('licenseNumber', v)}
                />

                <Text style={styles.label}>Additional Notes (Optional)</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Tell our admins more about your experience..."
                    multiline
                    numberOfLines={4}
                    value={form.notes}
                    onChangeText={v => updateForm('notes', v)}
                />

                <TouchableOpacity
                    style={[styles.submitBtn, loading && styles.disabledBtn]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.submitBtnText}>Submit Application</Text>
                    )}
                </TouchableOpacity>

                <Text style={styles.footerNote}>
                    By submitting, you agree to our Terms of Service for Professionals.
                    Applications are usually reviewed within 24-48 hours.
                </Text>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6'
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937'
    },
    content: {
        padding: 24
    },
    infoCard: {
        backgroundColor: '#eff6ff',
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        marginBottom: 30
    },
    infoTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2563eb',
        marginTop: 12,
        marginBottom: 8
    },
    infoText: {
        fontSize: 14,
        color: '#3b82f6',
        lineHeight: 22,
        textAlign: 'center'
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 10,
        marginTop: 15
    },
    input: {
        backgroundColor: '#f9fafb',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        padding: 16,
        fontSize: 16
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top'
    },
    submitBtn: {
        backgroundColor: '#2563eb',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 40
    },
    submitBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold'
    },
    disabledBtn: {
        backgroundColor: '#9ca3af'
    },
    footerNote: {
        fontSize: 12,
        color: '#9ca3af',
        textAlign: 'center',
        marginTop: 20,
        lineHeight: 18
    }
});
