import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ImageBackground, Image, ScrollView, Alert } from 'react-native';

export default function AppointmentForm({ services }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedServices, setSelectedServices] = useState([]);
  const [notes, setNotes] = useState('');
  const [haircut, setHaircut] = useState('');
  const [showHaircuts, setShowHaircuts] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');
  const [bookings, setBookings] = useState([]);
  const [showCart, setShowCart] = useState(false);

  const TIME_SLOTS = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
    '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'
  ];

  const toggleService = (serviceTitle) => {
    if (selectedServices.includes(serviceTitle)) {
      setSelectedServices(selectedServices.filter(s => s !== serviceTitle));
    } else {
      setSelectedServices([...selectedServices, serviceTitle]);
    }
  };

  const calculateTotalPrice = (serviceNames = selectedServices) => {
    return serviceNames.reduce((total, serviceName) => {
      const service = services.find(s => s.title === serviceName);
      return total + (service?.price || 0);
    }, 0);
  };

  const getBookedTimes = () => {
    return bookings.map(b => b.time);
  };

  const isTimeAvailable = (time) => {
    return !getBookedTimes().includes(time);
  };

  const HAIRCUT_OPTIONS = [
    { name: 'Burst Fade', image: 'https://glaminati.com/wp-content/uploads/2023/03/burst-fade-general-info-what-is.jpg' },
    { name: 'Mid Fade', image: 'https://content.latest-hairstyles.com/wp-content/uploads/short-top-crew-cut-with-mid-taper-fade.jpg' },
    { name: 'Taper Fade', image: 'https://manofmany.com/wp-content/uploads/2023/02/Afro-Taper.png' },
    { name: 'Mullet', image: 'https://vagazine.com/vaga_v3/wp-content/uploads/2025/07/short-mullet-haircut-men-edited.jpg' },
    { name: 'French Crop', image: 'https://images.unsplash.com/photo-1575180622047-c36b03a0c2f9?auto=format&fit=crop&w=200&q=80' },
    { name: 'Textured Fringe', image: 'https://images.unsplash.com/photo-1599407282097-2b33194e2c9d?auto=format&fit=crop&w=200&q=80' },
  ];

  const BOOKING_IMAGES = [
    'https://tse3.mm.bing.net/th/id/OIP.VLGinMp9vaz_PRyQgyqL4QHaE8?rs=1&pid=ImgDetMain&o=7&rm=3',
    'https://chopshoplhp.co.za/wp-content/uploads/2022/07/barber-shaving-client.jpg',
    'https://mensroomspa.com/wp-content/uploads/2022/11/the-mens-room-barber-lounge-and-spa-in-rochester-ny.jpg'
  ];

  const handleSubmit = () => {
    if (!name || !email || !phone || !selectedTime || selectedServices.length === 0) {
      Alert.alert('Missing Info', 'Please fill all fields, select at least one service, and choose a time');
      return;
    }

    if (!isTimeAvailable(selectedTime)) {
      Alert.alert('Time Booked', `${selectedTime} is already booked. Please choose another time.`);
      return;
    }

    const totalPrice = calculateTotalPrice();

    const newBooking = {
      id: Date.now(),
      name,
      email,
      phone,
      services: selectedServices,
      time: selectedTime,
      haircut,
      notes,
      totalPrice,
    };

    setBookings([...bookings, newBooking]);
    setShowCart(true);
    
    // Reset form
    setName('');
    setEmail('');
    setPhone('');
    setSelectedTime('');
    setSelectedServices([]);
    setHaircut('');
    setNotes('');
    
    Alert.alert('Success', `Appointment booked for ${selectedTime}! Total: $${totalPrice}`);
  };

  const removeBooking = (id) => {
    setBookings(bookings.filter(b => b.id !== id));
  };

  return (
    <ImageBackground
      source={{ uri: 'https://images.unsplash.com/photo-1581579185602-9c6bffcee899?auto=format&fit=crop&w=800&q=80' }}
      style={styles.bg}
      imageStyle={{ opacity: 0.4 }}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.container}>
          {/* CART ICON / BUTTON */}
          <TouchableOpacity 
            style={styles.cartButton}
            onPress={() => setShowCart(!showCart)}
          >
            <Text style={styles.cartIcon}>🛒</Text>
            <Text style={styles.cartCount}>{bookings.length}</Text>
          </TouchableOpacity>

          {/* CART DISPLAY */}
          {showCart && (
            <View style={styles.cartContainer}>
              <Text style={styles.cartTitle}>Your Bookings ({bookings.length})</Text>
              {bookings.length === 0 ? (
                <Text style={styles.emptyCart}>No appointments booked yet</Text>
              ) : (
                bookings.map((booking) => (
              <View key={booking.id} style={styles.cartItem}>
                    <View style={styles.cartItemDetails}>
                      <Text style={styles.cartItemName}>{booking.name}</Text>
                      <Text style={styles.cartItemText}>📞 {booking.phone}</Text>
                      <Text style={styles.cartItemText}>💇 {booking.services.join(', ')}</Text>
                      <Text style={styles.cartItemText}>🕐 {booking.time}</Text>
                      {booking.haircut && <Text style={styles.cartItemText}>✂️ {booking.haircut}</Text>}
                      <Text style={styles.cartItemPrice}>💰 ${booking.totalPrice}</Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.removeBtn}
                      onPress={() => removeBooking(booking.id)}
                    >
                      <Text style={styles.removeBtnText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          )}

          <Text style={styles.header}>Make Appointment</Text>
          <View style={styles.bookingImages}>
            {BOOKING_IMAGES.map((uri, idx) => (
              <ImageBackground
                key={idx}
                source={{ uri }}
                style={styles.bookingImg}
              />
            ))}
          </View>
          <TextInput
          style={styles.input}
          placeholder="Your Full Name"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#888"
        />
        <TextInput
          style={styles.input}
          placeholder="Email Address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          placeholderTextColor="#888"
        />
        <TextInput
          style={styles.input}
          placeholder="Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholderTextColor="#888"
        />

        {/* TIME SLOT PICKER */}
        <View style={styles.timePickerContainer}>
          <Text style={styles.pickerLabel}>🕐 Select Time</Text>
          <View style={styles.timeGrid}>
            {TIME_SLOTS.map((time) => {
              const available = isTimeAvailable(time);
              return (
                <TouchableOpacity
                  key={time}
                  style={[
                    styles.timeSlot,
                    selectedTime === time && styles.timeSlotSelected,
                    !available && styles.timeSlotBooked,
                  ]}
                  onPress={() => available && setSelectedTime(time)}
                  disabled={!available}
                >
                  <Text style={[
                    styles.timeSlotText,
                    selectedTime === time && styles.timeSlotTextSelected,
                    !available && styles.timeSlotTextBooked,
                  ]}>
                    {time}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {selectedTime && (
            <Text style={styles.selectedTimeDisplay}>Selected: {selectedTime}</Text>
          )}
        </View>

        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}>Select Services (Click to add/remove)</Text>
          <View style={styles.serviceList}>
            {services.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[styles.serviceBtn, selectedServices.includes(s.title) && styles.serviceSelected]}
                onPress={() => toggleService(s.title)}
              >
                <Text style={[styles.serviceText, selectedServices.includes(s.title) && styles.serviceTextSelected]}>{s.title}</Text>
                <Text style={[styles.servicePrice, selectedServices.includes(s.title) && styles.servicePriceSelected]}>${s.price}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {selectedServices.length > 0 && (
            <View style={styles.totalPriceDisplay}>
              <Text style={styles.totalPriceText}>
                Selected ({selectedServices.length}): <Text style={styles.totalPriceAmount}>${calculateTotalPrice()}</Text>
              </Text>
            </View>
          )}
        </View>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Additional Notes"
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholderTextColor="#888"
        />

        <TouchableOpacity
          style={[styles.button, styles.haircutToggle]}
          onPress={() => setShowHaircuts((v) => !v)}
        >
          <Text style={styles.buttonText}>✂️ Pick Your Haircut</Text>
        </TouchableOpacity>
        {showHaircuts && (
          <View style={styles.haircutList}>
            {HAIRCUT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.name}
                style={[styles.haircutCard, haircut === opt.name && styles.haircutSelected]}
                onPress={() => setHaircut(opt.name)}
              >
                <Image source={{ uri: opt.image }} style={styles.haircutImage} />
                <Text style={[styles.haircutText, haircut === opt.name && styles.haircutTextSelected]}>{opt.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>BOOK APPOINTMENT</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  scrollView: { flex: 1 },
  container: {
    backgroundColor: 'rgba(26, 26, 26, 0.95)',
    padding: 28,
    borderRadius: 8,
    margin: 16,
    marginBottom: 40,
    shadowColor: '#ffd700',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#ffd700',
  },
  cartButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#ffd700',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 5,
  },
  cartIcon: {
    fontSize: 28,
  },
  cartCount: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#ff4444',
    color: '#fff',
    width: 24,
    height: 24,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 24,
  },
  cartContainer: {
    backgroundColor: '#0f0f0f',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#ffd700',
  },
  cartTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffd700',
    marginBottom: 12,
  },
  cartItem: {
    backgroundColor: '#1a1a1a',
    borderRadius: 6,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#ffd700',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartItemDetails: {
    flex: 1,
  },
  cartItemName: {
    color: '#ffd700',
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 4,
  },
  cartItemText: {
    color: '#aaa',
    fontSize: 12,
    marginVertical: 2,
  },
  cartItemPrice: {
    color: '#ffd700',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 8,
  },
  removeBtn: {
    backgroundColor: '#ff4444',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
  },
  cartItemPrice: {
    color: '#ffd700',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 8,
  },
  header: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 20,
    marginTop: 50,
    color: '#ffd700',
    textAlign: 'center',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#0f0f0f',
    color: '#ffd700',
    padding: 14,
    borderRadius: 6,
    marginBottom: 14,
    fontSize: 14,
    borderWidth: 1.5,
    borderColor: '#ffd700',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  timePickerContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 6,
    marginBottom: 14,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#ffd700',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  timeSlot: {
    width: '32%',
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#2a2a2a',
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#444',
    alignItems: 'center',
  },
  timeSlotSelected: {
    backgroundColor: '#ffd700',
    borderColor: '#ffd700',
  },
  timeSlotBooked: {
    backgroundColor: '#4a4a4a',
    borderColor: '#ff4444',
    opacity: 0.5,
  },
  timeSlotText: {
    color: '#aaa',
    fontSize: 12,
    fontWeight: '800',
  },
  timeSlotTextSelected: {
    color: '#000',
    fontWeight: '900',
  },
  timeSlotTextBooked: {
    color: '#999',
  },
  selectedTimeDisplay: {
    color: '#ffd700',
    fontSize: 12,
    fontWeight: '900',
    marginTop: 10,
    textAlign: 'center',
  },
  pickerContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 6,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#ffd700',
  },
  pickerLabel: {
    color: '#ffd700',
    fontWeight: '900',
    paddingLeft: 14,
    paddingTop: 12,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  picker: {
    height: 50,
    width: '100%',
  },
  serviceList: { flexDirection: 'row', flexWrap: 'wrap', padding: 10 },
  serviceBtn: { backgroundColor: '#2a2a2a', paddingVertical: 12, paddingHorizontal: 14, borderRadius: 6, margin: 6, borderWidth: 2, borderColor: '#444', alignItems: 'center' },
  serviceSelected: { backgroundColor: '#ffd700', borderColor: '#ffd700' },
  serviceText: { color: '#aaa', fontWeight: '800', fontSize: 13 },
  serviceTextSelected: { color: '#000', fontWeight: '900' },
  servicePrice: { color: '#ffd700', fontWeight: '900', fontSize: 12, marginTop: 3 },
  servicePriceSelected: { color: '#000' },
  totalPriceDisplay: {
    backgroundColor: '#0f0f0f',
    padding: 12,
    borderRadius: 6,
    marginTop: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#ffd700',
  },
  totalPriceText: {
    color: '#aaa',
    fontSize: 14,
    fontWeight: '800',
  },
  totalPriceAmount: {
    color: '#ffd700',
    fontWeight: '900',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#ffd700',
    paddingVertical: 16,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 14,
    shadowColor: '#ffd700',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
  },
  haircutToggle: { backgroundColor: '#ffd700' },
  haircutList: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginVertical: 12 },
  haircutCard: {
    width: 105,
    alignItems: 'center',
    margin: 6,
    padding: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#444',
    backgroundColor: '#2a2a2a',
  },
  haircutSelected: {
    borderColor: '#ffd700',
    backgroundColor: '#1a1a1a',
  },
  haircutImage: {
    width: 100,
    height: 100,
    borderRadius: 6,
    marginBottom: 8,
  },
  haircutText: {
    color: '#aaa',
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  haircutTextSelected: {
    color: '#ffd700',
    fontWeight: '900',
  },
  bookingImages: { flexDirection: 'row', justifyContent: 'center', marginBottom: 16 },
  bookingImg: { width: 90, height: 90, marginHorizontal: 6, borderRadius: 6, overflow: 'hidden', borderWidth: 2, borderColor: '#ffd700' },
  buttonText: { color: '#000', fontWeight: '900', fontSize: 16, letterSpacing: 0.5 },
});