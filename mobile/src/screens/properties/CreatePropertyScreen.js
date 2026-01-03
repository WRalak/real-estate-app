import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Image
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { propertyService } from '../../services/auth';

export default function CreatePropertyScreen({ navigation }) {
    const [loading, setLoading] = useState(false);
    const [images, setImages] = useState([]);
    const [form, setForm] = useState({
        title: '',
        description: '',
        price: '',
        propertyType: 'sale',
        category: 'house',
        bedrooms: '1',
        bathrooms: '1',
        area: '',
        address: '',
        city: '',
        latitude: '',
        longitude: ''
    });

    const updateForm = (key, value) => {
        setForm(prev => ({ ...prev, [key]: value }));
    };

    const pickImages = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'We need access to your gallery to upload images');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            quality: 0.7,
        });

        if (!result.canceled) {
            setImages(prev => [...prev, ...result.assets]);
        }
    };

    const getCurrentLocation = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Permission to access location was denied');
                return;
            }

            const location = await Location.getCurrentPositionAsync({});
            updateForm('latitude', location.coords.latitude.toString());
            updateForm('longitude', location.coords.longitude.toString());

            // Reverse geocode to get address info
            const [address] = await Location.reverseGeocodeAsync({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude
            });

            if (address) {
                updateForm('address', `${address.street || ''} ${address.name || ''}`.trim());
                updateForm('city', address.city || address.region || '');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to get current location');
        }
    };

    const handleSubmit = async () => {
        // Validation
        if (!form.title || !form.price || !form.address) {
            Alert.alert('Missing Info', 'Please fill in required fields (Title, Price, Address)');
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();

            // Append form fields
            Object.keys(form).forEach(key => {
                formData.append(key, form[key]);
            });

            // Append images
            images.forEach((image, index) => {
                const uriParts = image.uri.split('.');
                const fileType = uriParts[uriParts.length - 1];
                formData.append('images', {
                    uri: image.uri,
                    name: `photo_${index}.${fileType}`,
                    type: `image/${fileType}`,
                });
            });

            const result = await propertyService.createProperty(formData);
            if (result.success) {
                Alert.alert('Success', 'Property listed successfully!', [
                    { text: 'OK', onPress: () => navigation.navigate('MyProperties') }
                ]);
            }
        } catch (error) {
            console.error('Submit error:', error);
            Alert.alert('Error', error.response?.data?.message || 'Failed to list property');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="close" size={28} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>List Property</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
                {/* Image Picker Section */}
                <Text style={styles.label}>Property Images</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageSection}>
                    <TouchableOpacity style={styles.addImgBtn} onPress={pickImages}>
                        <Ionicons name="camera" size={32} color="#2563eb" />
                        <Text style={styles.addImgText}>Add Photos</Text>
                    </TouchableOpacity>
                    {images.map((img, idx) => (
                        <View key={idx} style={styles.imgWrapper}>
                            <Image source={{ uri: img.uri }} style={styles.selectedImg} />
                            <TouchableOpacity
                                style={styles.removeImgBtn}
                                onPress={() => setImages(images.filter((_, i) => i !== idx))}
                            >
                                <Ionicons name="close-circle" size={24} color="#ef4444" />
                            </TouchableOpacity>
                        </View>
                    ))}
                </ScrollView>

                {/* Form Fields */}
                <Text style={styles.label}>Title *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. Modern Apartment in Downtown"
                    value={form.title}
                    onChangeText={v => updateForm('title', v)}
                />

                <Text style={styles.label}>Description</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Tell us about the property..."
                    multiline
                    numberOfLines={4}
                    value={form.description}
                    onChangeText={v => updateForm('description', v)}
                />

                <View style={styles.row}>
                    <View style={styles.half}>
                        <Text style={styles.label}>Price ($) *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Price"
                            keyboardType="numeric"
                            value={form.price}
                            onChangeText={v => updateForm('price', v)}
                        />
                    </View>
                    <View style={styles.half}>
                        <Text style={styles.label}>Type</Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={form.propertyType}
                                onValueChange={v => updateForm('propertyType', v)}
                                style={styles.picker}
                            >
                                <Picker.Item label="Sale" value="sale" />
                                <Picker.Item label="Rent" value="rent" />
                            </Picker>
                        </View>
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={styles.half}>
                        <Text style={styles.label}>Category</Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={form.category}
                                onValueChange={v => updateForm('category', v)}
                                style={styles.picker}
                            >
                                <Picker.Item label="House" value="house" />
                                <Picker.Item label="Apartment" value="apartment" />
                                <Picker.Item label="Land" value="land" />
                                <Picker.Item label="Commercial" value="commercial" />
                            </Picker>
                        </View>
                    </View>
                    <View style={styles.half}>
                        <Text style={styles.label}>Area (sqft)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. 1200"
                            keyboardType="numeric"
                            value={form.area}
                            onChangeText={v => updateForm('area', v)}
                        />
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={styles.half}>
                        <Text style={styles.label}>Bedrooms</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Beds"
                            keyboardType="numeric"
                            value={form.bedrooms}
                            onChangeText={v => updateForm('bedrooms', v)}
                        />
                    </View>
                    <View style={styles.half}>
                        <Text style={styles.label}>Bathrooms</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Baths"
                            keyboardType="numeric"
                            value={form.bathrooms}
                            onChangeText={v => updateForm('bathrooms', v)}
                        />
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Location Details</Text>

                <TouchableOpacity style={styles.locationBtn} onPress={getCurrentLocation}>
                    <Ionicons name="location" size={20} color="#fff" />
                    <Text style={styles.locationBtnText}>Use My Current Location</Text>
                </TouchableOpacity>

                <Text style={styles.label}>Address *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Full street address"
                    value={form.address}
                    onChangeText={v => updateForm('address', v)}
                />

                <Text style={styles.label}>City *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="City name"
                    value={form.city}
                    onChangeText={v => updateForm('city', v)}
                />

                <View style={styles.row}>
                    <View style={styles.half}>
                        <Text style={styles.label}>Latitude</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Lat"
                            editable={false}
                            value={form.latitude}
                        />
                    </View>
                    <View style={styles.half}>
                        <Text style={styles.label}>Longitude</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Long"
                            editable={false}
                            value={form.longitude}
                        />
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.submitBtn, loading && styles.disabledBtn]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.submitBtnText}>List Property Now</Text>
                    )}
                </TouchableOpacity>
                <View style={{ height: 40 }} />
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
    form: {
        padding: 20
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
        marginTop: 12
    },
    input: {
        backgroundColor: '#f9fafb',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        color: '#1f2937'
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top'
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    half: {
        width: '48%'
    },
    pickerContainer: {
        backgroundColor: '#f9fafb',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        overflow: 'hidden'
    },
    picker: {
        height: 55
    },
    imageSection: {
        marginBottom: 20
    },
    addImgBtn: {
        width: 120,
        height: 120,
        borderWidth: 2,
        borderColor: '#2563eb',
        borderStyle: 'dashed',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
        backgroundColor: '#eff6ff'
    },
    addImgText: {
        fontSize: 12,
        color: '#2563eb',
        fontWeight: 'bold',
        marginTop: 8
    },
    imgWrapper: {
        position: 'relative',
        marginRight: 15
    },
    selectedImg: {
        width: 120,
        height: 120,
        borderRadius: 16
    },
    removeImgBtn: {
        position: 'absolute',
        top: -10,
        right: -10,
        backgroundColor: '#fff',
        borderRadius: 12
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginTop: 30,
        marginBottom: 15
    },
    locationBtn: {
        backgroundColor: '#2563eb',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderRadius: 12,
        marginBottom: 20
    },
    locationBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        marginLeft: 8
    },
    submitBtn: {
        backgroundColor: '#10b981',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 40,
        shadowColor: '#10b981',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5
    },
    submitBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold'
    },
    disabledBtn: {
        backgroundColor: '#9ca3af'
    }
});
