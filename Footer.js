import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from 'react-native';

export default function Footer() {
  return (
    <View style={styles.container}>
      <Image
        source={{ uri: 'https://via.placeholder.com/120x40?text=Logo' }}
        style={styles.logo}
        resizeMode="contain"
      />
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search here..."
        />
        <TouchableOpacity style={styles.searchButton} onPress={() => {}}>
          <Text style={styles.searchButtonText}>Go</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.linksRow}>
        <View style={styles.linkGroup}>
          <Text style={styles.linkHeader}>Quick Links</Text>
          <Text style={styles.link}>Home</Text>
          <Text style={styles.link}>Services</Text>
          <Text style={styles.link}>Pricing</Text>
        </View>
        <View style={styles.linkGroup}>
          <Text style={styles.linkHeader}>Connect</Text>
          <Text style={styles.link}>Contact Us</Text>
          <Text style={styles.link}>Appointment</Text>
          <Text style={styles.link}>Support</Text>
        </View>
      </View>
      <Text style={styles.copy}>&copy; 2026 Barber Shop. All rights reserved.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0f0f0f',
    padding: 32,
    alignItems: 'center',
    borderTopWidth: 2,
    borderTopColor: '#ffd700',
  },
  logo: {
    width: 160,
    height: 50,
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    width: '85%',
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    color: '#ffd700',
    paddingHorizontal: 14,
    borderRadius: 4,
    height: 44,
    fontSize: 14,
    borderWidth: 1.5,
    borderColor: '#ffd700',
  },
  searchButton: {
    backgroundColor: '#ffd700',
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 4,
    marginLeft: 8,
  },
  searchButtonText: { fontWeight: '900', color: '#000', fontSize: 14 },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  linkGroup: {
    alignItems: 'flex-start',
  },
  linkHeader: {
    color: '#ffd700',
    fontWeight: '900',
    marginBottom: 10,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  link: {
    color: '#ccc',
    marginBottom: 6,
    fontSize: 13,
  },
  copy: {
    color: '#888',
    fontSize: 12,
    marginTop: 8,
    letterSpacing: 0.3,
  },
});