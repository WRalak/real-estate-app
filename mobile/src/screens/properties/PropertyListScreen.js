// Placeholder screens - these can be enhanced later
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function PropertyListScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Property List - Use Home tab for now</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
    text: { fontSize: 16, color: '#6b7280' }
});
