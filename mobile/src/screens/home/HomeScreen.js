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
    ScrollView,
    Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { propertyService } from '../../services/auth';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
    const [properties, setProperties] = useState([]);
    const [nearbyProperties, setNearbyProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [location, setLocation] = useState(null);

    useEffect(() => {
        loadData();
        requestLocationPermission();
    }, []);

    const requestLocationPermission = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                const loc = await Location.getCurrentPositionAsync({});
                setLocation(loc.coords);
                loadNearbyProperties(loc.coords.latitude, loc.coords.longitude);
            }
        } catch (error) {
            console.error('Location error:', error);
        }
    };

    const loadData = async () => {
        try {
            const response = await propertyService.getProperties({ limit: 20, sort: '-createdAt' });
            setProperties(response.data || []);
        } catch (error) {
            console.error('Error loading properties:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const loadNearbyProperties = async (lat, lon) => {
        try {
            const response = await propertyService.getNearbyProperties(lat, lon, 5000);
            setNearbyProperties(response.data || []);
        } catch (error) {
            console.error('Error loading nearby properties:', error);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
        if (location) {
            loadNearbyProperties(location.latitude, location.longitude);
        }
    };

    const renderProperty = ({ item, horizontal = false }) => (
        <TouchableOpacity
            style={horizontal ? styles.horizontalCard : styles.propertyCard}
            onPress={() => navigation.navigate('PropertyDetail', { id: item._id })}
        >
            <Image
                source={{
                    uri: item.images?.[0] || 'https://via.placeholder.com/300x200?text=No+Image'
                }}
                style={horizontal ? styles.horizontalImage : styles.propertyImage}
            />
            <View style={styles.propertyBadge}>
                <Text style={styles.badgeText}>{item.propertyType.toUpperCase()}</Text>
            </View>
            <View style={horizontal ? styles.horizontalInfo : styles.propertyInfo}>
                <Text style={styles.propertyTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.propertyPrice}>${item.price.toLocaleString()}</Text>
                <View style={styles.propertyDetails}>
                    <View style={styles.detailItem}>
                        <Ionicons name="bed-outline" size={16} color="#6b7280" />
                        <Text style={styles.detailText}>{item.bedrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="water-outline" size={16} color="#6b7280" />
                        <Text style={styles.detailText}>{item.bathrooms}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="expand-outline" size={16} color="#6b7280" />
                        <Text style={styles.detailText}>{item.area}</Text>
                    </View>
                </View>
                <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={14} color="#6b7280" />
                    <Text style={styles.locationText} numberOfLines={1}>{item.location?.city}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    const ListHeader = () => (
        <View>
            {/* Header */}
            <View style={styles.headerSection}>
                <View>
                    <Text style={styles.greeting}>Find Your</Text>
                    <Text style={styles.headerTitle}>Dream Home 🏡</Text>
                </View>
                <TouchableOpacity
                    style={styles.searchIcon}
                    onPress={() => navigation.navigate('Search')}
                >
                    <Ionicons name="search" size={24} color="#2563eb" />
                </TouchableOpacity>
            </View>

            {/* Quick Stats */}
            <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                    <Ionicons name="home" size={24} color="#2563eb" />
                    <Text style={styles.statNumber}>{properties.length}+</Text>
                    <Text style={styles.statLabel}>Properties</Text>
                </View>
                <View style={styles.statCard}>
                    <Ionicons name="people" size={24} color="#10b981" />
                    <Text style={styles.statNumber}>50+</Text>
                    <Text style={styles.statLabel}>Agents</Text>
                </View>
                <View style={styles.statCard}>
                    <Ionicons name="location" size={24} color="#f59e0b" />
                    <Text style={styles.statNumber}>15+</Text>
                    <Text style={styles.statLabel}>Cities</Text>
                </View>
            </View>

            {/* Quick Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
                <TouchableOpacity style={styles.filterChip}>
                    <Ionicons name="home-outline" size={18} color="#2563eb" />
                    <Text style={styles.filterText}>All</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.filterChip}>
                    <Ionicons name="pricetag-outline" size={18} color="#2563eb" />
                    <Text style={styles.filterText}>For Sale</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.filterChip}>
                    <Ionicons name="key-outline" size={18} color="#2563eb" />
                    <Text style={styles.filterText}>For Rent</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.filterChip}>
                    <Ionicons name="business-outline" size={18} color="#2563eb" />
                    <Text style={styles.filterText}>Commercial</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Nearby Properties */}
            {nearbyProperties.length > 0 && (
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Near You 📍</Text>
                        <Text style={styles.sectionSubtitle}>{nearbyProperties.length} properties within 5km</Text>
                    </View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.horizontalScroll}
                    >
                        {nearbyProperties.slice(0, 5).map((item) => (
                            <View key={item._id}>
                                {renderProperty({ item, horizontal: true })}
                            </View>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* Latest Properties Section */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Latest Properties ✨</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Search')}>
                    <Text style={styles.seeAll}>See All</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#2563eb" />
                <Text style={styles.loadingText}>Loading amazing properties...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={properties}
                renderItem={renderProperty}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListHeaderComponent={ListHeader}
                ListEmptyComponent={
                    <View style={styles.centered}>
                        <Ionicons name="home-outline" size={64} color="#d1d5db" />
                        <Text style={styles.emptyText}>No properties found</Text>
                        <TouchableOpacity
                            style={styles.refreshButton}
                            onPress={loadData}
                        >
                            <Text style={styles.refreshButtonText}>Refresh</Text>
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
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#6b7280'
    },
    headerSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
        backgroundColor: '#fff'
    },
    greeting: {
        fontSize: 16,
        color: '#6b7280'
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1f2937'
    },
    searchIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#eff6ff',
        justifyContent: 'center',
        alignItems: 'center'
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        padding: 16,
        backgroundColor: '#fff'
    },
    statCard: {
        alignItems: 'center',
        backgroundColor: '#f9fafb',
        padding: 16,
        borderRadius: 12,
        flex: 1,
        marginHorizontal: 4
    },
    statNumber: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
        marginTop: 8
    },
    statLabel: {
        fontSize: 12,
        color: '#6b7280',
        marginTop: 4
    },
    filtersScroll: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        marginBottom: 8
    },
    filterChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#eff6ff',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 8
    },
    filterText: {
        marginLeft: 6,
        fontSize: 14,
        fontWeight: '600',
        color: '#2563eb'
    },
    sectionContainer: {
        marginBottom: 8
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#fff'
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937'
    },
    sectionSubtitle: {
        fontSize: 13,
        color: '#6b7280',
        marginTop: 2
    },
    seeAll: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2563eb'
    },
    horizontalScroll: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        backgroundColor: '#fff'
    },
    horizontalCard: {
        width: width * 0.7,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginRight: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3
    },
    horizontalImage: {
        width: '100%',
        height: 160,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16
    },
    horizontalInfo: {
        padding: 12
    },
    list: {
        padding: 16,
        paddingTop: 0
    },
    propertyCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
        overflow: 'hidden'
    },
    propertyImage: {
        width: '100%',
        height: 220
    },
    propertyBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: 'rgba(37, 99, 235, 0.9)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8
    },
    badgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold'
    },
    propertyInfo: {
        padding: 16
    },
    propertyTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 8
    },
    propertyPrice: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2563eb',
        marginBottom: 12
    },
    propertyDetails: {
        flexDirection: 'row',
        marginBottom: 12
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 16
    },
    detailText: {
        marginLeft: 4,
        fontSize: 14,
        color: '#4b5563',
        fontWeight: '500'
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    locationText: {
        marginLeft: 4,
        fontSize: 14,
        color: '#6b7280'
    },
    emptyText: {
        fontSize: 16,
        color: '#6b7280',
        marginTop: 16,
        marginBottom: 20
    },
    refreshButton: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8
    },
    refreshButtonText: {
        color: '#fff',
        fontWeight: '600'
    }
});
