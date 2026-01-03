import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    FlatList,
    Image
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { propertyService } from '../../services/auth';

export default function SearchScreen({ navigation }) {
    const [filters, setFilters] = useState({
        search: '',
        propertyType: '',
        category: '',
        minPrice: '',
        maxPrice: '',
        bedrooms: '',
        city: ''
    });
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleSearch = async () => {
        setLoading(true);
        setSearched(true);
        try {
            const params = {};
            if (filters.search) params.search = filters.search;
            if (filters.propertyType) params.propertyType = filters.propertyType;
            if (filters.category) params.category = filters.category;
            if (filters.minPrice) params.minPrice = filters.minPrice;
            if (filters.maxPrice) params.maxPrice = filters.maxPrice;
            if (filters.bedrooms) params.bedrooms = filters.bedrooms;
            if (filters.city) params.city = filters.city;

            const response = await propertyService.getProperties(params);
            setProperties(response.data || []);
        } catch (error) {
            console.error('Search error:', error);
            setProperties([]);
        } finally {
            setLoading(false);
        }
    };

    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const clearFilters = () => {
        setFilters({
            search: '',
            propertyType: '',
            category: '',
            minPrice: '',
            maxPrice: '',
            bedrooms: '',
            city: ''
        });
        setProperties([]);
        setSearched(false);
    };

    const renderProperty = ({ item }) => (
        <TouchableOpacity
            style={styles.propertyCard}
            onPress={() => navigation.navigate('PropertyDetail', { id: item._id })}
        >
            <Image
                source={{ uri: item.images?.[0] || 'https://via.placeholder.com/300x150' }}
                style={styles.propertyImage}
            />
            <View style={styles.propertyInfo}>
                <Text style={styles.propertyTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.propertyPrice}>${item.price.toLocaleString()}</Text>
                <View style={styles.propertyMeta}>
                    <View style={styles.metaItem}>
                        <Ionicons name="bed-outline" size={14} color="#6b7280" />
                        <Text style={styles.metaText}>{item.bedrooms}</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Ionicons name="water-outline" size={14} color="#6b7280" />
                        <Text style={styles.metaText}>{item.bathrooms}</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Ionicons name="expand-outline" size={14} color="#6b7280" />
                        <Text style={styles.metaText}>{item.area} sqft</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <ScrollView style={styles.filtersContainer}>
                <Text style={styles.title}>Advanced Search</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Search by keyword..."
                    value={filters.search}
                    onChangeText={(value) => updateFilter('search', value)}
                />

                <TextInput
                    style={styles.input}
                    placeholder="City"
                    value={filters.city}
                    onChangeText={(value) => updateFilter('city', value)}
                />

                <View style={styles.row}>
                    <TextInput
                        style={[styles.input, styles.halfInput]}
                        placeholder="Min Price"
                        keyboardType="numeric"
                        value={filters.minPrice}
                        onChangeText={(value) => updateFilter('minPrice', value)}
                    />
                    <TextInput
                        style={[styles.input, styles.halfInput]}
                        placeholder="Max Price"
                        keyboardType="numeric"
                        value={filters.maxPrice}
                        onChangeText={(value) => updateFilter('maxPrice', value)}
                    />
                </View>

                <View style={styles.pickerContainer}>
                    <Text style={styles.label}>Property Type</Text>
                    <Picker
                        selectedValue={filters.propertyType}
                        onValueChange={(value) => updateFilter('propertyType', value)}
                        style={styles.picker}
                    >
                        <Picker.Item label="All Types" value="" />
                        <Picker.Item label="For Sale" value="sale" />
                        <Picker.Item label="For Rent" value="rent" />
                    </Picker>
                </View>

                <View style={styles.pickerContainer}>
                    <Text style={styles.label}>Category</Text>
                    <Picker
                        selectedValue={filters.category}
                        onValueChange={(value) => updateFilter('category', value)}
                        style={styles.picker}
                    >
                        <Picker.Item label="All Categories" value="" />
                        <Picker.Item label="House" value="house" />
                        <Picker.Item label="Apartment" value="apartment" />
                        <Picker.Item label="Land" value="land" />
                        <Picker.Item label="Commercial" value="commercial" />
                    </Picker>
                </View>

                <View style={styles.pickerContainer}>
                    <Text style={styles.label}>Minimum Bedrooms</Text>
                    <Picker
                        selectedValue={filters.bedrooms}
                        onValueChange={(value) => updateFilter('bedrooms', value)}
                        style={styles.picker}
                    >
                        <Picker.Item label="Any" value="" />
                        <Picker.Item label="1+" value="1" />
                        <Picker.Item label="2+" value="2" />
                        <Picker.Item label="3+" value="3" />
                        <Picker.Item label="4+" value="4" />
                        <Picker.Item label="5+" value="5" />
                    </Picker>
                </View>

                <View style={styles.buttonRow}>
                    <TouchableOpacity
                        style={[styles.button, styles.clearButton]}
                        onPress={clearFilters}
                    >
                        <Ionicons name="close-circle" size={20} color="#ef4444" />
                        <Text style={styles.clearButtonText}>Clear</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, styles.searchButton]}
                        onPress={handleSearch}
                        disabled={loading}
                    >
                        <Ionicons name="search" size={20} color="#fff" />
                        <Text style={styles.searchButtonText}>
                            {loading ? 'Searching...' : 'Search'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {searched && (
                <View style={styles.resultsContainer}>
                    <Text style={styles.resultsTitle}>
                        {properties.length} {properties.length === 1 ? 'Property' : 'Properties'} Found
                    </Text>
                    {loading ? (
                        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 20 }} />
                    ) : (
                        <FlatList
                            data={properties}
                            renderItem={renderProperty}
                            keyExtractor={(item) => item._id}
                            ListEmptyComponent={
                                <View style={styles.emptyContainer}>
                                    <Ionicons name="search-outline" size={64} color="#d1d5db" />
                                    <Text style={styles.emptyText}>No properties match your criteria</Text>
                                </View>
                            }
                        />
                    )}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    filtersContainer: {
        padding: 20,
        maxHeight: '50%'
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 20
    },
    input: {
        backgroundColor: '#f3f4f6',
        borderRadius: 8,
        padding: 14,
        marginBottom: 12,
        fontSize: 16
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    halfInput: {
        width: '48%'
    },
    pickerContainer: {
        marginBottom: 12
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 6
    },
    picker: {
        backgroundColor: '#f3f4f6',
        borderRadius: 8
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
        borderRadius: 8,
        width: '48%'
    },
    clearButton: {
        backgroundColor: '#fee2e2',
        borderWidth: 1,
        borderColor: '#ef4444'
    },
    clearButtonText: {
        color: '#ef4444',
        fontWeight: '600',
        marginLeft: 6
    },
    searchButton: {
        backgroundColor: '#2563eb'
    },
    searchButtonText: {
        color: '#fff',
        fontWeight: '600',
        marginLeft: 6
    },
    resultsContainer: {
        flex: 1,
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        paddingTop: 16
    },
    resultsTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1f2937',
        paddingHorizontal: 20,
        marginBottom: 12
    },
    propertyCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginBottom: 12,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3
    },
    propertyImage: {
        width: 120,
        height: 100,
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
        flexDirection: 'row'
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 12
    },
    metaText: {
        marginLeft: 2,
        fontSize: 12,
        color: '#6b7280'
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        color: '#6b7280'
    }
});
