import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import AgentRequestScreen from '../screens/auth/AgentRequestScreen';

// Main Screens
import HomeScreen from '../screens/home/HomeScreen';
import SearchScreen from '../screens/home/SearchScreen';
import PropertyListScreen from '../screens/properties/PropertyListScreen';
import PropertyDetailScreen from '../screens/properties/PropertyDetailScreen';
import CreatePropertyScreen from '../screens/properties/CreatePropertyScreen';
import AgentListScreen from '../screens/agents/AgentListScreen';
import AgentDetailScreen from '../screens/agents/AgentDetailScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import MyPropertiesScreen from '../screens/profile/MyPropertiesScreen';
import FavoritesScreen from '../screens/profile/FavoritesScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
);

const HomeStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="HomeMain" component={HomeScreen} />
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="PropertyDetail" component={PropertyDetailScreen} />
        <Stack.Screen name="AgentDetail" component={AgentDetailScreen} />
    </Stack.Navigator>
);

const FavoritesStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="FavoritesMain" component={FavoritesScreen} />
        <Stack.Screen name="PropertyDetail" component={PropertyDetailScreen} />
    </Stack.Navigator>
);

const AgentsStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="AgentList" component={AgentListScreen} />
        <Stack.Screen name="AgentDetail" component={AgentDetailScreen} />
        <Stack.Screen name="PropertyDetail" component={PropertyDetailScreen} />
    </Stack.Navigator>
);

const ProfileStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ProfileMain" component={ProfileScreen} />
        <Stack.Screen name="MyProperties" component={MyPropertiesScreen} />
        <Stack.Screen name="CreateProperty" component={CreatePropertyScreen} />
        <Stack.Screen name="AgentRequest" component={AgentRequestScreen} />
        <Stack.Screen name="PropertyDetail" component={PropertyDetailScreen} />
        <Stack.Screen name="Favorites" component={FavoritesScreen} />
    </Stack.Navigator>
);

const MainTabs = () => (
    <Tab.Navigator
        screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
                let iconName;
                if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
                else if (route.name === 'Favorites') iconName = focused ? 'heart' : 'heart-outline';
                else if (route.name === 'Agents') iconName = focused ? 'people' : 'people-outline';
                else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
                return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#2563eb',
            tabBarInactiveTintColor: 'gray',
            headerShown: false,
            tabBarStyle: {
                paddingBottom: 10,
                height: 60
            }
        })}
    >
        <Tab.Screen name="Home" component={HomeStack} />
        <Tab.Screen name="Favorites" component={FavoritesStack} />
        <Tab.Screen name="Agents" component={AgentsStack} />
        <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
);

export default function AppNavigator() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return null; // Or a loading screen
    }

    return (
        <NavigationContainer>
            {isAuthenticated ? <MainTabs /> : <AuthStack />}
        </NavigationContainer>
    );
}
