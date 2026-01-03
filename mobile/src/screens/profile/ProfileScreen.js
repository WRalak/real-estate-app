import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen({ navigation }) {
    const { user, logout, isAgent, isLandlord } = useAuth();

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                onPress: async () => {
                    await logout();
                },
                style: 'destructive'
            }
        ]);
    };

    const MenuItem = ({ icon, title, subtitle, onPress, color = '#2563eb' }) => (
        <TouchableOpacity style={styles.menuItem} onPress={onPress}>
            <View style={[styles.menuIcon, { backgroundColor: `${color}10` }]}>
                <Ionicons name={icon} size={24} color={color} />
            </View>
            <View style={styles.menuText}>
                <Text style={styles.menuTitle}>{title}</Text>
                {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.profileInfo}>
                    <View style={styles.avatarContainer}>
                        <Ionicons name="person-circle" size={80} color="#2563eb" />
                        {user?.role !== 'user' && (
                            <View style={styles.roleBadgeIcon}>
                                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                            </View>
                        )}
                    </View>
                    <Text style={styles.userName}>{user?.fullName || 'User Name'}</Text>
                    <Text style={styles.userEmail}>{user?.email || 'email@example.com'}</Text>

                    <View style={styles.roleContainer}>
                        <View style={styles.roleBadge}>
                            <Text style={styles.roleText}>{user?.role?.toUpperCase() || 'USER'}</Text>
                        </View>
                    </View>
                </View>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <Text style={styles.sectionTitle}>Account Settings</Text>
                <MenuItem
                    icon="person-outline"
                    title="Edit Profile"
                    subtitle="Update your name and photo"
                    onPress={() => { }}
                />

                <MenuItem
                    icon="heart-outline"
                    title="My Favorites"
                    subtitle="Saved properties you loved"
                    onPress={() => navigation.navigate('Favorites')}
                    color="#ef4444"
                />

                {(isAgent || isLandlord) && (
                    <>
                        <Text style={styles.sectionTitle}>Management</Text>
                        <MenuItem
                            icon="business-outline"
                            title="My Properties"
                            subtitle="Manage your listings"
                            onPress={() => navigation.navigate('MyProperties')}
                        />
                        <MenuItem
                            icon="add-circle-outline"
                            title="List New Property"
                            subtitle="Post a property for sale or rent"
                            onPress={() => navigation.navigate('CreateProperty')}
                            color="#10b981"
                        />
                    </>
                )}

                {user?.role === 'user' && (
                    <>
                        <Text style={styles.sectionTitle}>For Professionals</Text>
                        <MenuItem
                            icon="briefcase-outline"
                            title="Become an Agent"
                            subtitle="Start listing professional properties"
                            onPress={() => navigation.navigate('AgentRequest')}
                        />
                    </>
                )}

                <Text style={styles.sectionTitle}>Support & More</Text>
                <MenuItem
                    icon="help-circle-outline"
                    title="Help Center"
                    onPress={() => { }}
                />
                <MenuItem
                    icon="shield-checkmark-outline"
                    title="App Privacy"
                    onPress={() => { }}
                />

                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={22} color="#ef4444" />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb'
    },
    header: {
        backgroundColor: '#fff',
        paddingTop: 60,
        paddingBottom: 30,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6'
    },
    profileInfo: {
        alignItems: 'center'
    },
    avatarContainer: {
        position: 'relative'
    },
    roleBadgeIcon: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        backgroundColor: '#fff',
        borderRadius: 10
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
        marginTop: 10
    },
    userEmail: {
        fontSize: 14,
        color: '#6b7280',
        marginTop: 4
    },
    roleContainer: {
        flexDirection: 'row',
        marginTop: 15
    },
    roleBadge: {
        backgroundColor: '#eff6ff',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#dbeafe'
    },
    roleText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#2563eb'
    },
    content: {
        flex: 1,
        padding: 20
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#9ca3af',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 15,
        marginTop: 10
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2
    },
    menuIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    menuText: {
        flex: 1,
        marginLeft: 16
    },
    menuTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937'
    },
    menuSubtitle: {
        fontSize: 12,
        color: '#6b7280',
        marginTop: 2
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fee2e2',
        padding: 16,
        borderRadius: 16,
        marginTop: 20,
        marginBottom: 20
    },
    logoutText: {
        color: '#ef4444',
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 10
    }
});
