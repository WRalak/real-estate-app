import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Image,
    FlatList,
    Linking
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { agentService } from '../../services/auth';
import { useAuth } from '../../context/AuthContext';

export default function AgentDetailScreen({ route, navigation }) {
    const { id } = route.params;
    const [agent, setAgent] = useState(null);
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('about');
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        loadAgentData();
    }, [id]);

    const loadAgentData = async () => {
        try {
            const [agentResponse, propertiesResponse] = await Promise.all([
                agentService.getAgent(id),
                agentService.getAgentProperties(id)
            ]);

            setAgent(agentResponse.data);
            setProperties(propertiesResponse.data || []);
        } catch (error) {
            console.error('Error loading agent:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCall = () => {
        if (agent?.phone) {
            Linking.openURL(`tel:${agent.phone}`);
        }
    };

    const handleEmail = () => {
        if (agent?.email) {
            Linking.openURL(`mailto:${agent.email}`);
        }
    };

    const handleContact = async () => {
        if (!isAuthenticated) {
            alert('Please login to contact the agent');
            return;
        }

        try {
            await agentService.engageAgent({
                targetUserId: agent._id,
                message: `I'd like to inquire about your properties`
            });
            alert('Message sent successfully! The agent will contact you soon.');
        } catch (error) {
            alert('Failed to send message');
        }
    };

    const renderProperty = ({ item }) => (
        <TouchableOpacity
            style={styles.propertyCard}
            onPress={() => navigation.navigate('PropertyDetail', { id: item._id })}
        >
            <Image
                source={{ uri: item.images?.[0] || 'https://via.placeholder.com/200x150' }}
                style={styles.propertyImage}
            />
            <View style={styles.propertyInfo}>
                <Text style={styles.propertyTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.propertyPrice}>${item.price.toLocaleString()}</Text>
                <View style={styles.propertyMeta}>
                    <Ionicons name="bed-outline" size={14} color="#6b7280" />
                    <Text style={styles.metaText}>{item.bedrooms} beds</Text>
                    <Ionicons name="water-outline" size={14} color="#6b7280" style={{ marginLeft: 12 }} />
                    <Text style={styles.metaText}>{item.bathrooms} baths</Text>
                </View>
                <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={12} color="#6b7280" />
                    <Text style={styles.locationText} numberOfLines={1}>{item.location?.city}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    if (!agent) {
        return (
            <View style={styles.centered}>
                <Text>Agent not found</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        {agent.avatar ? (
                            <Image source={{ uri: agent.avatar }} style={styles.avatar} />
                        ) : (
                            <View style={styles.avatarPlaceholder}>
                                <Ionicons name="person" size={48} color="#fff" />
                            </View>
                        )}
                        <View style={styles.verifiedBadge}>
                            <Ionicons name="checkmark-circle" size={24} color="#10b981" />
                        </View>
                    </View>

                    <Text style={styles.name}>{agent.fullName}</Text>

                    <View style={styles.roleBadge}>
                        <Ionicons name="briefcase" size={16} color="#2563eb" />
                        <Text style={styles.roleText}>Verified Real Estate Agent</Text>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{properties.length}</Text>
                            <Text style={styles.statLabel}>Properties</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>★ 4.8</Text>
                            <Text style={styles.statLabel}>Rating</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>150+</Text>
                            <Text style={styles.statLabel}>Deals</Text>
                        </View>
                    </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                    <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
                        <Ionicons name="call" size={20} color="#2563eb" />
                        <Text style={styles.actionButtonText}>Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={handleEmail}>
                        <Ionicons name="mail" size={20} color="#2563eb" />
                        <Text style={styles.actionButtonText}>Email</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={handleContact}>
                        <Ionicons name="chatbubble" size={20} color="#2563eb" />
                        <Text style={styles.actionButtonText}>Message</Text>
                    </TouchableOpacity>
                </View>

                {/* Tabs */}
                <View style={styles.tabs}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'about' && styles.activeTab]}
                        onPress={() => setActiveTab('about')}
                    >
                        <Text style={[styles.tabText, activeTab === 'about' && styles.activeTabText]}>
                            About
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'properties' && styles.activeTab]}
                        onPress={() => setActiveTab('properties')}
                    >
                        <Text style={[styles.tabText, activeTab === 'properties' && styles.activeTabText]}>
                            Properties ({properties.length})
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Content */}
                {activeTab === 'about' ? (
                    <View style={styles.content}>
                        <View style={styles.infoCard}>
                            <Text style={styles.sectionTitle}>Contact Information</Text>

                            {agent.email && (
                                <View style={styles.infoRow}>
                                    <Ionicons name="mail-outline" size={20} color="#6b7280" />
                                    <Text style={styles.infoText}>{agent.email}</Text>
                                </View>
                            )}

                            {agent.phone && (
                                <View style={styles.infoRow}>
                                    <Ionicons name="call-outline" size={20} color="#6b7280" />
                                    <Text style={styles.infoText}>{agent.phone}</Text>
                                </View>
                            )}

                            <View style={styles.infoRow}>
                                <Ionicons name="time-outline" size={20} color="#6b7280" />
                                <Text style={styles.infoText}>Joined {new Date(agent.createdAt).toLocaleDateString()}</Text>
                            </View>
                        </View>

                        <View style={styles.infoCard}>
                            <Text style={styles.sectionTitle}>About Me</Text>
                            <Text style={styles.bioText}>
                                Hi, I'm {agent.fullName}, a verified real estate professional with years of experience
                                helping clients find their dream properties. I specialize in residential and commercial
                                real estate across the region. Let me help you find the perfect property!
                            </Text>
                        </View>

                        <View style={styles.infoCard}>
                            <Text style={styles.sectionTitle}>Specializations</Text>
                            <View style={styles.tagContainer}>
                                <View style={styles.tag}>
                                    <Text style={styles.tagText}>🏠 Residential</Text>
                                </View>
                                <View style={styles.tag}>
                                    <Text style={styles.tagText}>🏢 Commercial</Text>
                                </View>
                                <View style={styles.tag}>
                                    <Text style={styles.tagText}>🌳 Land</Text>
                                </View>
                                <View style={styles.tag}>
                                    <Text style={styles.tagText}>💰 Investment</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                ) : (
                    <View style={styles.content}>
                        {properties.length > 0 ? (
                            <FlatList
                                data={properties}
                                renderItem={renderProperty}
                                keyExtractor={(item) => item._id}
                                scrollEnabled={false}
                                ListHeaderComponent={
                                    <Text style={styles.propertiesHeader}>
                                        All Properties by {agent.fullName}
                                    </Text>
                                }
                            />
                        ) : (
                            <View style={styles.emptyProperties}>
                                <Ionicons name="business-outline" size={64} color="#d1d5db" />
                                <Text style={styles.emptyText}>No properties listed yet</Text>
                            </View>
                        )}
                    </View>
                )}
            </ScrollView>

            {/* Contact Bar */}
            <View style={styles.contactBar}>
                <TouchableOpacity
                    style={styles.contactBarButton}
                    onPress={handleContact}
                >
                    <Ionicons name="chatbubbles" size={24} color="#fff" />
                    <Text style={styles.contactBarText}>Contact Agent</Text>
                </TouchableOpacity>
            </View>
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
        backgroundColor: '#fff',
        alignItems: 'center',
        padding: 24,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb'
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50
    },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#2563eb',
        justifyContent: 'center',
        alignItems: 'center'
    },
    verifiedBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 2
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 8
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#dbeafe',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginBottom: 20
    },
    roleText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#2563eb',
        marginLeft: 6
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        justifyContent: 'space-around'
    },
    statItem: {
        alignItems: 'center'
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 4
    },
    statLabel: {
        fontSize: 13,
        color: '#6b7280'
    },
    statDivider: {
        width: 1,
        height: 40,
        backgroundColor: '#e5e7eb'
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb'
    },
    actionButton: {
        alignItems: 'center'
    },
    actionButtonText: {
        marginTop: 4,
        fontSize: 13,
        color: '#2563eb',
        fontWeight: '600'
    },
    tabs: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb'
    },
    tab: {
        flex: 1,
        paddingVertical: 16,
        alignItems: 'center'
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: '#2563eb'
    },
    tabText: {
        fontSize: 15,
        color: '#6b7280',
        fontWeight: '500'
    },
    activeTabText: {
        color: '#2563eb',
        fontWeight: '600'
    },
    content: {
        padding: 16,
        paddingBottom: 80
    },
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 16
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12
    },
    infoText: {
        marginLeft: 12,
        fontSize: 15,
        color: '#374151'
    },
    bioText: {
        fontSize: 15,
        color: '#4b5563',
        lineHeight: 24
    },
    tagContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },
    tag: {
        backgroundColor: '#f3f4f6',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8
    },
    tagText: {
        fontSize: 14,
        color: '#374151'
    },
    propertiesHeader: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 16
    },
    propertyCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2
    },
    propertyImage: {
        width: 120,
        height: 110,
        borderTopLeftRadius: 12,
        borderBottomLeftRadius: 12
    },
    propertyInfo: {
        flex: 1,
        padding: 12
    },
    propertyTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 4
    },
    propertyPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2563eb',
        marginBottom: 8
    },
    propertyMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4
    },
    metaText: {
        marginLeft: 4,
        fontSize: 12,
        color: '#6b7280'
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    locationText: {
        marginLeft: 4,
        fontSize: 12,
        color: '#6b7280',
        flex: 1
    },
    emptyProperties: {
        alignItems: 'center',
        padding: 40
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        color: '#6b7280'
    },
    contactBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb'
    },
    contactBarButton: {
        backgroundColor: '#2563eb',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12
    },
    contactBarText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8
    }
});
