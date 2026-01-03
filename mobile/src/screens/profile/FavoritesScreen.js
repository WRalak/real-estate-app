import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { favoriteService } from '../../services/auth';
import { useAuth } from '../../context/AuthContext';

export default function FavoritesScreen({ navigation }) {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        if (isAuthenticated) {
            loadFavorites();
        } else {
            setLoading(false);
        }
    }, [isAuthenticated]);

    const loadFavorites = async () => {
        try {
            const response = await favoriteService.getFavorites();
            setFavorites(response.data || []);
        } catch (error) {
            console.error('Error loading favorites:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadFavorites();
    };

    const renderFavorite = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('PropertyDetail', { id: item._id })}
        >
            <Image
                source={{ uri: item.images?.[0] || 'https://via.placeholder.com/150' }}
                style={styles.image}
            />
            <View style={styles.info}>
                <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.price}>${item.price.toLocaleString()}</Text>
                <View style={styles.location}>
                    <Ionicons name="location-outline" size={14} color="#6b7280" />
                    <Text style={styles.locationText} numberOfLines={1}>{item.location?.city}</Text>
                </View>
                <View style={styles.details}>
                    <View style={styles.detailItem}>
                        <Ionicons name="bed-outline" size={14} color="#6b7280" />
                        <Text style={styles.detailText}>{item.bedrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="water-outline" size={14} color="#6b7280" />
                        <Text style={styles.detailText}>{item.bathrooms}</Text>
                    </View>
                </View>
            </View>
            <TouchableOpacity
                style={styles.removeBtn}
                onPress={async () => {
                    await favoriteService.removeFavorite(item._id);
                    loadFavorites();
                }}
            >
                <Ionicons name="heart" size={24} color="#ef4444" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    if (!isAuthenticated) {
        return (
            <View style={styles.centered}>
                <Ionicons name="heart-outline" size={80} color="#d1d5db" />
                <Text style={styles.title}>Your Favorites</Text>
                <Text style={styles.subtitle}>Please login to see your saved properties</Text>
                <TouchableOpacity
                    style={styles.loginBtn}
                    onPress={() => navigation.navigate('Login')}
                >
                    <Text style={styles.loginBtnText}>Login Now</Text>
                </TouchableOpacity>
            </View>
        );
    }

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
                <Text style={styles.headerTitle}>My Favorites ❤️</Text>
                <Text style={styles.headerSubtitle}>{favorites.length} saved properties</Text>
            </View>

            <FlatList
                data={favorites}
                renderItem={renderFavorite}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="heart-dislike-outline" size={64} color="#d1d5db" />
                        <Text style={styles.emptyText}>You haven't saved any properties yet</Text>
                        <TouchableOpacity
                            style={styles.browseBtn}
                            onPress={() => navigation.navigate('Home')}
                        >
                            <Text style={styles.browseBtnText}>Explore Properties</Text>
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
        alignItems: 'center',
        padding: 40
    },
    header: {
        padding: 24,
        paddingTop: 60,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb'
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1f2937'
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#6b7280',
        marginTop: 4
    },
    list: {
        padding: 16
    },
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
        padding: 12
    },
    image: {
        width: 100,
        height: 100,
        borderRadius: 12
    },
    info: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'center'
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
        marginTop: 4
    },
    location: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6
    },
    locationText: {
        fontSize: 13,
        color: '#6b7280',
        marginLeft: 4
    },
    details: {
        flexDirection: 'row',
        marginTop: 8
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 15
    },
    detailText: {
        fontSize: 12,
        color: '#6b7280',
        marginLeft: 4
    },
    removeBtn: {
        padding: 8
    },
    subtitle: {
        fontSize: 16,
        color: '#6b7280',
        textAlign: 'center',
        marginTop: 10,
        marginBottom: 30
    },
    loginBtn: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 12
    },
    loginBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16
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
    browseBtn: {
        borderWidth: 1,
        borderColor: '#2563eb',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 10
    },
    browseBtnText: {
        color: '#2563eb',
        fontWeight: 'bold'
    }
});
