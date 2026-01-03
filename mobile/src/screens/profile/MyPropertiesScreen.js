import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    RefreshControl,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { propertyService } from '../../services/auth';

export default function MyPropertiesScreen({ navigation }) {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadMyProperties();
    }, []);

    const loadMyProperties = async () => {
        try {
            const response = await propertyService.getMyProperties();
            setProperties(response.data || []);
        } catch (error) {
            console.error('Error loading my properties:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleDelete = (id) => {
        Alert.alert(
            'Delete Property',
            'Are you sure you want to remove this listing? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await propertyService.deleteProperty(id);
                            loadMyProperties();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete property');
                        }
                    }
                }
            ]
        );
    };

    const renderMyProperty = ({ item }) => (
        <View style={styles.card}>
            <Image
                source={{ uri: item.images?.[0] || 'https://via.placeholder.com/150' }}
                style={styles.image}
            />
            <View style={styles.info}>
                <View style={styles.statusRow}>
                    <View style={[styles.statusBadge, {
                        backgroundColor: item.status === 'active' ? '#dcfce7' : '#fee2e2'
                    }]}>
                        <Text style={[styles.statusText, {
                            color: item.status === 'active' ? '#166534' : '#991b1b'
                        }]}>
                            {item.status.toUpperCase()}
                        </Text>
                    </View>
                    <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>

                <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.price}>${item.price.toLocaleString()}</Text>

                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => navigation.navigate('PropertyDetail', { id: item._id })}
                    >
                        <Ionicons name="eye-outline" size={20} color="#2563eb" />
                        <Text style={styles.actionText}>View</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => { }} // Could add edit here
                    >
                        <Ionicons name="create-outline" size={20} color="#4b5563" />
                        <Text style={[styles.actionText, { color: '#4b5563' }]}>Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => handleDelete(item._id)}
                    >
                        <Ionicons name="trash-outline" size={20} color="#ef4444" />
                        <Text style={[styles.actionText, { color: '#ef4444' }]}>Delete</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    if (loading && !refreshing) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={28} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Listings</Text>
                <TouchableOpacity onPress={() => navigation.navigate('CreateProperty')}>
                    <Ionicons name="add-circle" size={32} color="#2563eb" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={properties}
                renderItem={renderMyProperty}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="business-outline" size={64} color="#d1d5db" />
                        <Text style={styles.emptyText}>You haven't listed any properties yet</Text>
                        <TouchableOpacity
                            style={styles.addBtn}
                            onPress={() => navigation.navigate('CreateProperty')}
                        >
                            <Text style={styles.addBtnText}>List Your First Property</Text>
                        </TouchableOpacity>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb'
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6'
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937'
    },
    list: {
        padding: 16
    },
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 16,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3
    },
    image: {
        width: 110,
        height: 110,
        borderRadius: 16
    },
    info: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'center'
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold'
    },
    date: {
        fontSize: 12,
        color: '#9ca3af'
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937'
    },
    price: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2563eb',
        marginTop: 4,
        marginBottom: 10
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
        paddingTop: 10
    },
    actionBtn: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    actionText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#2563eb',
        marginLeft: 4
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100
    },
    emptyText: {
        fontSize: 16,
        color: '#6b7280',
        marginTop: 16,
        marginBottom: 24,
        textAlign: 'center'
    },
    addBtn: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12
    },
    addBtnText: {
        color: '#fff',
        fontWeight: 'bold'
    }
});
