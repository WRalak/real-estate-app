import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    Dimensions,
    Linking,
    Alert
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { propertyService, agentService, favoriteService } from '../../services/auth';
import { useAuth } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

export default function PropertyDetailScreen({ route, navigation }) {
    const { id } = route.params;
    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isFavorited, setIsFavorited] = useState(false);
    const [favoriteLoading, setFavoriteLoading] = useState(false);
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        loadProperty();
        if (isAuthenticated) {
            checkFavoriteStatus();
        }
    }, [id]);

    const loadProperty = async () => {
        try {
            const response = await propertyService.getProperty(id);
            setProperty(response.data);
        } catch (error) {
            console.error('Error loading property:', error);
            Alert.alert('Error', 'Could not load property details');
        } finally {
            setLoading(false);
        }
    };

    const checkFavoriteStatus = async () => {
        try {
            const response = await favoriteService.checkFavorite(id);
            setIsFavorited(response.data.isFavorited);
        } catch (error) {
            console.error('Error checking favorite:', error);
        }
    };

    const toggleFavorite = async () => {
        if (!isAuthenticated) {
            Alert.alert('Login Required', 'Please login to save favorites', [
                { text: 'Cancel' },
                { text: 'Login', onPress: () => navigation.navigate('Login') }
            ]);
            return;
        }

        setFavoriteLoading(true);
        try {
            if (isFavorited) {
                await favoriteService.removeFavorite(id);
                setIsFavorited(false);
            } else {
                await favoriteService.addFavorite(id);
                setIsFavorited(true);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to update favorites');
        } finally {
            setFavoriteLoading(false);
        }
    };

    const handleContact = async () => {
        if (!isAuthenticated) {
            Alert.alert('Login Required', 'Please login to contact the owner');
            return;
        }

        try {
            await agentService.engageAgent({
                targetUserId: property.owner._id,
                propertyId: property._id,
                message: `I'm interested in ${property.title}`
            });
            Alert.alert('Success', 'Message sent successfully!');
        } catch (error) {
            Alert.alert('Error', 'Failed to send message');
        }
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    if (!property) {
        return (
            <View style={styles.centered}>
                <Ionicons name="alert-circle-outline" size={64} color="#d1d5db" />
                <Text style={styles.emptyText}>Property not found</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Images Section */}
                <View style={styles.imageContainer}>
                    <ScrollView
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        style={styles.imageScroll}
                    >
                        {property.images?.length > 0 ? (
                            property.images.map((img, index) => (
                                <Image key={index} source={{ uri: img }} style={styles.image} />
                            ))
                        ) : (
                            <Image
                                source={{ uri: 'https://via.placeholder.com/400x300?text=No+Image' }}
                                style={styles.image}
                            />
                        )}
                    </ScrollView>

                    {/* Floating Heart Button */}
                    <TouchableOpacity
                        style={styles.favoriteButton}
                        onPress={toggleFavorite}
                        disabled={favoriteLoading}
                    >
                        <Ionicons
                            name={isFavorited ? 'heart' : 'heart-outline'}
                            size={28}
                            color={isFavorited ? '#ef4444' : '#fff'}
                        />
                    </TouchableOpacity>

                    {/* Back Button */}
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Info Section */}
                <View style={styles.content}>
                    <View style={styles.priceRow}>
                        <Text style={styles.price}>${property.price.toLocaleString()}</Text>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{property.propertyType.toUpperCase()}</Text>
                        </View>
                    </View>

                    <Text style={styles.title}>{property.title}</Text>

                    <View style={styles.locationRow}>
                        <Ionicons name="location" size={18} color="#6b7280" />
                        <Text style={styles.location}>
                            {property.location.address}, {property.location.city}
                        </Text>
                    </View>

                    <View style={styles.detailsRow}>
                        <View style={styles.detailBox}>
                            <Ionicons name="bed" size={24} color="#2563eb" />
                            <Text style={styles.detailLabel}>{property.bedrooms} Beds</Text>
                        </View>
                        <View style={styles.detailBox}>
                            <Ionicons name="water" size={24} color="#2563eb" />
                            <Text style={styles.detailLabel}>{property.bathrooms} Baths</Text>
                        </View>
                        <View style={styles.detailBox}>
                            <Ionicons name="expand" size={24} color="#2563eb" />
                            <Text style={styles.detailLabel}>{property.area} sqft</Text>
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Description</Text>
                        <Text style={styles.description}>{property.description}</Text>
                    </View>

                    {/* Map Integration */}
                    {property.location.coordinates && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Map View</Text>
                            <View style={styles.mapContainer}>
                                <MapView
                                    style={styles.map}
                                    initialRegion={{
                                        latitude: property.location.coordinates.latitude,
                                        longitude: property.location.coordinates.longitude,
                                        latitudeDelta: 0.01,
                                        longitudeDelta: 0.01
                                    }}
                                    scrollEnabled={false}
                                    zoomEnabled={false}
                                >
                                    <Marker
                                        coordinate={{
                                            latitude: property.location.coordinates.latitude,
                                            longitude: property.location.coordinates.longitude
                                        }}
                                        title={property.title}
                                    />
                                </MapView>
                                <TouchableOpacity
                                    style={styles.mapOverlay}
                                    onPress={() => {
                                        const url = `https://www.google.com/maps/search/?api=1&query=${property.location.coordinates.latitude},${property.location.coordinates.longitude}`;
                                        Linking.openURL(url);
                                    }}
                                >
                                    <Text style={styles.mapOverlayText}>Open in Maps</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                    {/* Owner Card */}
                    {property.owner && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Agent / Owner</Text>
                            <TouchableOpacity
                                style={styles.ownerCard}
                                onPress={() => navigation.navigate('AgentDetail', { id: property.owner._id })}
                            >
                                <View style={styles.ownerInfo}>
                                    <View style={styles.ownerAvatar}>
                                        <Ionicons name="person" size={24} color="#fff" />
                                    </View>
                                    <View style={styles.ownerText}>
                                        <Text style={styles.ownerName}>{property.owner.fullName}</Text>
                                        <Text style={styles.ownerRole}>Verified {property.ownerType}</Text>
                                    </View>
                                </View>
                                <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Bottom Contact Bar */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.contactButton}
                    onPress={handleContact}
                >
                    <Ionicons name="chatbubble-ellipses" size={22} color="#fff" />
                    <Text style={styles.contactButtonText}>Send Inquiry</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    imageContainer: {
        position: 'relative'
    },
    imageScroll: {
        height: 350
    },
    image: {
        width,
        height: 350
    },
    favoriteButton: {
        position: 'absolute',
        top: 50,
        right: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center'
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center'
    },
    content: {
        padding: 20,
        paddingBottom: 100
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12
    },
    price: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#2563eb'
    },
    badge: {
        backgroundColor: '#dbeafe',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20
    },
    badgeText: {
        color: '#2563eb',
        fontWeight: 'bold',
        fontSize: 12
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 10
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24
    },
    location: {
        marginLeft: 6,
        fontSize: 15,
        color: '#6b7280',
        lineHeight: 20
    },
    detailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        backgroundColor: '#f3f4f6',
        paddingVertical: 20,
        borderRadius: 16,
        marginBottom: 24
    },
    detailBox: {
        alignItems: 'center',
        flex: 1
    },
    detailLabel: {
        marginTop: 10,
        fontSize: 14,
        color: '#374151',
        fontWeight: '600'
    },
    section: {
        marginBottom: 30
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 16
    },
    description: {
        fontSize: 16,
        color: '#4b5563',
        lineHeight: 26
    },
    mapContainer: {
        height: 220,
        borderRadius: 16,
        overflow: 'hidden',
        position: 'relative'
    },
    map: {
        width: '100%',
        height: '100%'
    },
    mapOverlay: {
        position: 'absolute',
        bottom: 12,
        right: 12,
        backgroundColor: '#fff',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        elevation: 3
    },
    mapOverlayText: {
        color: '#2563eb',
        fontWeight: '600',
        fontSize: 12
    },
    ownerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#f9fafb',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e5e7eb'
    },
    ownerInfo: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    ownerAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#2563eb',
        justifyContent: 'center',
        alignItems: 'center'
    },
    ownerText: {
        marginLeft: 15
    },
    ownerName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937'
    },
    ownerRole: {
        fontSize: 14,
        color: '#6b7280',
        marginTop: 2
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        paddingBottom: 35
    },
    contactButton: {
        backgroundColor: '#2563eb',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 12,
        shadowColor: '#2563eb',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5
    },
    contactButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10
    },
    emptyText: {
        marginTop: 15,
        fontSize: 18,
        color: '#6b7280'
    }
});
