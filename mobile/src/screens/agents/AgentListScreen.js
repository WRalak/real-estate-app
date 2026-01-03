import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    TextInput,
    Image,
    RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { agentService } from '../../services/auth';

export default function AgentListScreen({ navigation }) {
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadAgents();
    }, []);

    const loadAgents = async () => {
        try {
            const response = await agentService.getAgents({ limit: 50 });
            setAgents(response.data || []);
        } catch (error) {
            console.error('Error loading agents:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            loadAgents();
            return;
        }

        setLoading(true);
        try {
            const response = await agentService.getAgents({ search: searchQuery });
            setAgents(response.data || []);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        setSearchQuery('');
        loadAgents();
    };

    const renderAgent = ({ item }) => (
        <TouchableOpacity
            style={styles.agentCard}
            onPress={() => navigation.navigate('AgentDetail', { id: item._id })}
        >
            <View style={styles.agentHeader}>
                <View style={styles.avatarContainer}>
                    {item.avatar ? (
                        <Image source={{ uri: item.avatar }} style={styles.avatar} />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Ionicons name="person" size={32} color="#fff" />
                        </View>
                    )}
                </View>
                <View style={styles.agentInfo}>
                    <Text style={styles.agentName}>{item.fullName}</Text>
                    <View style={styles.roleBadge}>
                        <Ionicons name="briefcase" size={12} color="#2563eb" />
                        <Text style={styles.roleText}>Verified Agent</Text>
                    </View>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#9ca3af" />
            </View>

            <View style={styles.agentDetails}>
                {item.email && (
                    <View style={styles.detailRow}>
                        <Ionicons name="mail-outline" size={16} color="#6b7280" />
                        <Text style={styles.detailText}>{item.email}</Text>
                    </View>
                )}
                {item.phone && (
                    <View style={styles.detailRow}>
                        <Ionicons name="call-outline" size={16} color="#6b7280" />
                        <Text style={styles.detailText}>{item.phone}</Text>
                    </View>
                )}
            </View>

            <TouchableOpacity
                style={styles.viewButton}
                onPress={() => navigation.navigate('AgentDetail', { id: item._id })}
            >
                <Text style={styles.viewButtonText}>View Profile & Properties</Text>
                <Ionicons name="arrow-forward" size={16} color="#2563eb" />
            </TouchableOpacity>
        </TouchableOpacity>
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
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color="#6b7280" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search agents by name or email..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={handleSearch}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => {
                            setSearchQuery('');
                            loadAgents();
                        }}>
                            <Ionicons name="close-circle" size={20} color="#9ca3af" />
                        </TouchableOpacity>
                    )}
                </View>
                <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
                    <Text style={styles.searchButtonText}>Search</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={agents}
                renderItem={renderAgent}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="people-outline" size={64} color="#d1d5db" />
                        <Text style={styles.emptyTitle}>No Agents Found</Text>
                        <Text style={styles.emptyText}>
                            {searchQuery ? 'Try adjusting your search' : 'No verified agents available yet'}
                        </Text>
                    </View>
                }
                ListHeaderComponent={
                    agents.length > 0 ? (
                        <View style={styles.headerContainer}>
                            <Text style={styles.headerText}>
                                {agents.length} Verified {agents.length === 1 ? 'Agent' : 'Agents'}
                            </Text>
                            <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                        </View>
                    ) : null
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
    searchContainer: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb'
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f3f4f6',
        borderRadius: 8,
        paddingHorizontal: 12,
        marginRight: 8
    },
    searchInput: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 8,
        fontSize: 15
    },
    searchButton: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 20,
        borderRadius: 8,
        justifyContent: 'center'
    },
    searchButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14
    },
    list: {
        padding: 16
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        paddingHorizontal: 4
    },
    headerText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginRight: 8
    },
    agentCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3
    },
    agentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12
    },
    avatarContainer: {
        marginRight: 12
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28
    },
    avatarPlaceholder: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#2563eb',
        justifyContent: 'center',
        alignItems: 'center'
    },
    agentInfo: {
        flex: 1
    },
    agentName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 4
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#dbeafe',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: 'flex-start'
    },
    roleText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#2563eb',
        marginLeft: 4
    },
    agentDetails: {
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
        paddingTop: 12,
        marginBottom: 12
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8
    },
    detailText: {
        marginLeft: 8,
        fontSize: 14,
        color: '#6b7280'
    },
    viewButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#eff6ff',
        padding: 12,
        borderRadius: 8
    },
    viewButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2563eb',
        marginRight: 6
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
        marginTop: 16,
        marginBottom: 8
    },
    emptyText: {
        fontSize: 14,
        color: '#6b7280',
        textAlign: 'center'
    }
});
