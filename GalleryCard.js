import React from 'react';
import { View, Text, ImageBackground, StyleSheet } from 'react-native';

export default function GalleryCard({ item }) {
  return (
    <ImageBackground source={{ uri: item.image }} style={styles.card}>
      {item.title && (
        <View style={styles.overlay}>
          <Text style={styles.title}>{item.title}</Text>
        </View>
      )}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 160,
    height: 210,
    margin: 10,
    borderRadius: 6,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    shadowColor: '#ffd700',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1.5,
    borderColor: '#ffd700',
  },
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 10,
    borderTopWidth: 2,
    borderTopColor: '#ffd700',
  },

  title: {
    color: '#ffd700',
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.5,
  },

});