import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

export default function PricingCard({ plan }) {
  return (
    <View style={styles.card}>
      {plan.image && (
        <Image source={{ uri: plan.image }} style={styles.image} />
      )}
      <Text style={styles.title}>{plan.name}</Text>
      <Text style={styles.price}>{plan.price}</Text>
      {plan.features && plan.features.map((f, i) => (
        <Text key={i} style={styles.feature}>• {f}</Text>
      ))}
      {/* Booking removed per user request */}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '70%',
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 20,
    marginVertical: 12,
    alignItems: 'center',
    shadowColor: '#ffd700',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1.5,
    borderColor: '#ffd700',
  },
  image: {
    width: '100%',
    height: 220,
    borderRadius: 8,
    marginBottom: 16,
    resizeMode: 'cover',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 8,
    color: '#ffd700',
    letterSpacing: 0.5,
  },
  price: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 12,
    color: '#ffd700',
  },
  feature: {
    fontSize: 13,
    color: '#ddd',
    textAlign: 'center',
    marginVertical: 4,
  },
  btn: {
    marginTop: 12,
    backgroundColor: '#ffd700',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 4,
  },
  btnText: { color: '#000', fontWeight: '900', fontSize: 13 },
});