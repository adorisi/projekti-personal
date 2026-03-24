import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';

export default function ServiceCard({ icon, title, description }) {
  const [hover, setHover] = useState(false);

  return (
    <Pressable
      onMouseEnter={() => Platform.OS === 'web' && setHover(true)}
      onMouseLeave={() => Platform.OS === 'web' && setHover(false)}
      style={[styles.card, hover && styles.cardHover]}
    >
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.desc}>{description}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '30%',
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 16,
    margin: 8,
    alignItems: 'center',
    shadowColor: '#ffd700',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1.5,
    borderColor: '#ffd700',
  },
  cardHover: {
    transform: [{ scale: 1.02 }],
    shadowOpacity: 0.45,
    borderColor: '#ffffff',
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
    color: '#ffd700',
    letterSpacing: 0.5,
  },
  desc: {
    fontSize: 11,
    textAlign: 'center',
    color: '#ccc',
    lineHeight: 16,
  },
});