import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

export default function ProductCard({ product, onOrder }) {
  const stock = typeof product.stock === 'number' ? product.stock : undefined;
  const isInStock = stock === undefined ? product.orderable !== false : stock > 0;

  return (
    <View style={styles.card}>
      {product.image && (
        <Image source={{ uri: product.image }} style={styles.image} />
      )}
      <Text style={styles.title}>{product.name}</Text>
      <Text style={styles.price}>{product.price}</Text>
      {product.description && (
        <Text style={styles.desc}>{product.description}</Text>
      )}
      {stock !== undefined && (
        <Text style={styles.stockText}>
          {stock > 0 ? `In stock: ${stock}` : 'Out of stock — restocking soon'}
        </Text>
      )}
      <TouchableOpacity
        style={[styles.btn, !isInStock && styles.btnDisabled]}
        onPress={() => {
          if (!isInStock) {
            alert('Sorry, this product is out of stock. We should restock in about a week.');
            return;
          }
          if (onOrder) {
            onOrder(product);
          } else {
            alert('Added ' + product.name + ' to cart');
          }
        }}
        disabled={!isInStock}
      >
        <Text style={styles.btnText}>{isInStock ? 'BUY' : 'OUT OF STOCK'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '80%',
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 18,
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
    width: 130,
    height: 130,
    borderRadius: 6,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 6,
    color: '#ffd700',
    letterSpacing: 0.5,
  },
  price: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 8,
    color: '#ffd700',
  },
  desc: {
    fontSize: 13,
    color: '#ddd',
    textAlign: 'center',
    marginVertical: 4,
  },
  stockText: {
    fontSize: 12,
    color: '#ffd700',
    marginTop: 4,
    fontWeight: '700',
  },
  btn: {
    marginTop: 14,
    backgroundColor: '#ffd700',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 4,
  },
  btnDisabled: {
    backgroundColor: '#444',
  },
  btnText: { color: '#000', fontWeight: '900', fontSize: 13 },
});