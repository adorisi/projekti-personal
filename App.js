import React, { useRef, useState, useEffect } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  Alert,
  Linking,
  Image,
  TextInput,
  Animated,
  FlatList,
} from 'react-native';

// ------------------------------
//  COMPONENTS
// ------------------------------

const ServiceCard = ({ icon, title, description }) => (
  <View style={styles.serviceCard}>
    <Text style={styles.serviceIcon}>{icon}</Text>
    <Text style={styles.serviceTitle}>{title}</Text>
    <Text style={styles.serviceDesc}>{description}</Text>
  </View>
);

const EnhancedPricingCard = ({ plan, onBook }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const handlePressIn = () => Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={[styles.pricingCardEnhanced, { transform: [{ scale: scaleAnim }] }]}>
      <Image source={{ uri: plan.image }} style={styles.pricingCardImage} />
      <Text style={styles.pricingCardName}>{plan.name}</Text>
      <Text style={styles.pricingCardPrice}>{plan.price}</Text>
      {plan.features?.map((f, i) => (
        <Text key={i} style={styles.pricingCardFeature}>✓ {f}</Text>
      ))}
      <TouchableOpacity
        style={styles.pricingCardButton}
        onPress={() => onBook(plan)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Text style={styles.pricingCardButtonText}>Book Now</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const AppointmentForm = ({ services, bookings, setBookings, onClose, preselectedService }) => {
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedServices, setSelectedServices] = useState(preselectedService ? [preselectedService] : []);
  const [selectedHaircut, setSelectedHaircut] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [showCart, setShowCart] = useState(false);

  const HAIRCUT_OPTIONS = [
    { name: 'Burst Fade', image: 'https://glaminati.com/wp-content/uploads/2023/03/burst-fade-general-info-what-is.jpg' },
    { name: 'Mid Fade', image: 'https://content.latest-hairstyles.com/wp-content/uploads/short-top-crew-cut-with-mid-taper-fade.jpg' },
    { name: 'Taper Fade', image: 'https://manofmany.com/wp-content/uploads/2023/02/Afro-Taper.png' },
    { name: 'Mullet', image: 'https://vagazine.com/vaga_v3/wp-content/uploads/2025/07/short-mullet-haircut-men-edited.jpg' },
    { name: 'French Crop', image: 'https://images.unsplash.com/photo-1575180622047-c36b03a0c2f9?auto=format&fit=crop&w=200&q=80' },
    { name: 'Textured Fringe', image: 'https://images.unsplash.com/photo-1599407282097-2b33194e2c9d?auto=format&fit=crop&w=200&q=80' },
  ];

  const TIME_SLOTS = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
    '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'
  ];

  const toggleService = (service) => {
    if (selectedServices.some(s => s.id === service.id)) {
      setSelectedServices(selectedServices.filter(s => s.id !== service.id));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);

  const isTimeBooked = (time) => bookings.some(booking => booking.time === time);

  const handleSubmit = () => {
    if (!name.trim() || !surname.trim() || !phone.trim()) {
      Alert.alert('Missing Info', 'Please enter your name, surname, and phone number.');
      return;
    }
    if (selectedServices.length === 0) {
      Alert.alert('No services selected', 'Please choose at least one service.');
      return;
    }
    if (!selectedTime) {
      Alert.alert('No time selected', 'Please pick a time slot.');
      return;
    }
    if (isTimeBooked(selectedTime)) {
      Alert.alert('Time taken', `${selectedTime} is already booked. Choose another time.`);
      return;
    }

    const newBooking = {
      id: Date.now(),
      name: `${name} ${surname}`,
      phone,
      services: selectedServices.map(s => s.title),
      haircut: selectedHaircut,
      time: selectedTime,
      totalPrice,
    };
    setBookings(prev => [...prev, newBooking]);
    setName(''); setSurname(''); setPhone('');
    setSelectedServices([]); setSelectedHaircut(null); setSelectedTime(null);
    Alert.alert('Booking Confirmed', `Your appointment on ${selectedTime} has been booked. Total: $${totalPrice}`);
    onClose();
  };

  const removeBooking = (id) => setBookings(prev => prev.filter(b => b.id !== id));

  return (
    <View style={styles.appointmentFormContainer}>
      <TouchableOpacity style={styles.cartButton} onPress={() => setShowCart(!showCart)}>
        <Text style={styles.cartIcon}>🛒</Text>
        <Text style={styles.cartCount}>{bookings.length}</Text>
      </TouchableOpacity>

      {showCart && (
        <View style={styles.cartContainer}>
          <Text style={styles.cartTitle}>Your Bookings ({bookings.length})</Text>
          {bookings.length === 0 ? (
            <Text style={styles.emptyCart}>No appointments yet</Text>
          ) : (
            <ScrollView style={{ maxHeight: 200 }}>
              {bookings.map(booking => (
                <View key={booking.id} style={styles.cartItem}>
                  <View>
                    <Text style={styles.cartItemName}>{booking.name}</Text>
                    <Text style={styles.cartItemText}>📞 {booking.phone}</Text>
                    <Text style={styles.cartItemText}>💇 {booking.services.join(', ')}</Text>
                    <Text style={styles.cartItemText}>🕐 {booking.time}</Text>
                    {booking.haircut && <Text style={styles.cartItemText}>✂️ {booking.haircut}</Text>}
                    <Text style={styles.cartItemPrice}>💰 ${booking.totalPrice}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeBooking(booking.id)} style={styles.removeBtn}>
                    <Text style={styles.removeBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.formHeader}>Make Appointment</Text>
        <TextInput style={styles.formInput} placeholder="First Name" value={name} onChangeText={setName} placeholderTextColor="#888" />
        <TextInput style={styles.formInput} placeholder="Last Name" value={surname} onChangeText={setSurname} placeholderTextColor="#888" />
        <TextInput style={styles.formInput} placeholder="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholderTextColor="#888" />

        <Text style={styles.sectionTitle}>Select Services</Text>
        <View style={styles.serviceGrid}>
          {services.map(service => (
            <TouchableOpacity
              key={service.id}
              style={[styles.serviceBtn, selectedServices.some(s => s.id === service.id) && styles.serviceSelected]}
              onPress={() => toggleService(service)}
            >
              <Text style={styles.serviceIcon}>{service.icon}</Text>
              <Text style={styles.serviceTitle}>{service.title}</Text>
              <Text style={styles.servicePrice}>${service.price}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {selectedServices.length > 0 && (
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalAmount}>${totalPrice}</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Choose Your Haircut</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.haircutScroll}>
          {HAIRCUT_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.name}
              style={[styles.haircutCard, selectedHaircut === opt.name && styles.haircutSelected]}
              onPress={() => setSelectedHaircut(opt.name)}
            >
              <Image source={{ uri: opt.image }} style={styles.haircutImage} />
              <Text style={styles.haircutName}>{opt.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Select Time</Text>
        <View style={styles.timeGrid}>
          {TIME_SLOTS.map(time => {
            const booked = isTimeBooked(time);
            return (
              <TouchableOpacity
                key={time}
                style={[styles.timeSlot, selectedTime === time && styles.timeSlotSelected, booked && styles.timeSlotBooked]}
                onPress={() => !booked && setSelectedTime(time)}
                disabled={booked}
              >
                <Text style={[styles.timeSlotText, selectedTime === time && styles.timeSlotTextSelected, booked && styles.timeSlotTextBooked]}>
                  {time}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>BOOK NOW</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const ProductCard = ({ product, onOrder, compact = false }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const handlePressIn = () => Animated.spring(scaleAnim, { toValue: 0.98, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={[styles.productCard, compact && styles.compactProductCard, { transform: [{ scale: scaleAnim }] }]}>
      <View style={styles.productImageContainer}>
        <Image source={{ uri: product.image }} style={[styles.productImage, compact && styles.compactProductImage]} />
        {product.stock <= 2 && product.stock > 0 && (
          <View style={styles.lowStockBadge}><Text style={styles.lowStockText}>Low Stock</Text></View>
        )}
        {product.stock === 0 && (
          <View style={styles.outOfStockBadge}><Text style={styles.outOfStockText}>Out of Stock</Text></View>
        )}
      </View>
      <Text style={styles.productName}>{product.name}</Text>
      <Text style={styles.productPrice}>{product.price}</Text>
      {!compact && <Text style={styles.productDesc}>{product.description}</Text>}
      <View style={styles.stockIndicator}>
        <View style={[styles.stockDot, { backgroundColor: product.stock > 0 ? '#4CAF50' : '#ff4444' }]} />
        <Text style={[styles.productStock, { color: product.stock > 0 ? '#4CAF50' : '#ff4444' }]}>
          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        </Text>
      </View>
      <TouchableOpacity
        style={[styles.orderBtn, product.stock === 0 && styles.orderBtnDisabled]}
        onPress={() => onOrder(product)}
        disabled={product.stock === 0}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Text style={styles.orderBtnText}>{product.stock > 0 ? '🛒 Add to Cart' : '❌ Unavailable'}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const TestimonialCard = ({ name, role, text, avatar }) => (
  <View style={styles.testimonialCard}>
    <Image source={{ uri: avatar }} style={styles.testimonialAvatar} />
    <Text style={styles.testimonialText}>"{text}"</Text>
    <Text style={styles.testimonialName}>{name}</Text>
    <Text style={styles.testimonialRole}>{role}</Text>
  </View>
);

const NewsletterSignup = () => {
  const [email, setEmail] = useState('');
  const handleSubmit = () => {
    if (email.trim()) {
      Alert.alert('Subscribed!', 'Thank you for subscribing to our newsletter.');
      setEmail('');
    } else {
      Alert.alert('Error', 'Please enter a valid email.');
    }
  };
  return (
    <View style={styles.newsletterContainer}>
      <Text style={styles.newsletterTitle}>Stay Updated</Text>
      <Text style={styles.newsletterText}>Get the latest offers and haircut inspiration</Text>
      <View style={styles.newsletterInputRow}>
        <TextInput
          style={styles.newsletterInput}
          placeholder="Your email"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        <TouchableOpacity style={styles.newsletterButton} onPress={handleSubmit}>
          <Text style={styles.newsletterButtonText}>Subscribe</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const Footer = () => (
  <View style={styles.footer}>
    <Text style={styles.footerText}>© 2024 Barber Shop. All rights reserved.</Text>
    <View style={styles.socialIcons}>
      <Text style={styles.socialIcon}>📱</Text>
      <Text style={styles.socialIcon}>📘</Text>
      <Text style={styles.socialIcon}>📸</Text>
    </View>
  </View>
);

// ------------------------------
//  CONSTANTS
// ------------------------------
const BACKGROUND_IMAGE = 'https://www.goedit.co.uk/wp-content/uploads/Barber-shop-website-template-1440x1440.jpeg';
const MARKET_BANNER = 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=1200&q=80';

const BOOKING_IMAGES = [
  'https://tse3.mm.bing.net/th/id/OIP.VLGinMp9vaz_PRyQgyqL4QHaE8?rs=1&pid=ImgDetMain&o=7&rm=3',
  'https://chopshoplhp.co.za/wp-content/uploads/2022/07/barber-shaving-client.jpg',
  'https://mensroomspa.com/wp-content/uploads/2022/11/the-mens-room-barber-lounge-and-spa-in-rochester-ny.jpg'
];

const SERVICES = [
  { id: 's1', icon: '✂️', title: 'Hair Cutting', desc: 'Professional precision cuts', price: 20 },
  { id: 's2', icon: '💦', title: 'Hair Washing', desc: 'Premium shampoo & massage', price: 15 },
  { id: 's3', icon: '🪒', title: 'Shaving Service', desc: 'Classic straight razor shave', price: 25 },
  { id: 's4', icon: '🧴', title: 'Beard Care', desc: 'Beard trim & conditioning', price: 18 },
];

const PRICING_ENHANCED = [
  {
    id: 'p1',
    name: 'Haircut & Style',
    price: '$25',
    image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=200&h=200&fit=crop',
    features: ['Precision cut', 'Style & finish'],
  },
  {
    id: 'p2',
    name: 'Hot Towel Shave',
    price: '$30',
    image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=200&h=200&fit=crop',
    features: ['Classic straight razor', 'Hot towel treatment'],
  },
  {
    id: 'p3',
    name: 'Beard Trim',
    price: '$18',
    image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=200&h=200&fit=crop',
    features: ['Shape & detail', 'Conditioning'],
  },
  {
    id: 'p4',
    name: 'Hair Styling',
    price: '$20',
    image: 'https://images.unsplash.com/photo-1585747860714-2ba37e788b70?w=200&h=200&fit=crop',
    features: ['Blow dry', 'Product application'],
  },
];

const TESTIMONIALS = [
  { id: 't1', name: 'John D.', role: 'Regular Customer', text: 'Best haircut I’ve ever had! The attention to detail is unmatched.', avatar: 'https://randomuser.me/api/portraits/men/1.jpg' },
  { id: 't2', name: 'Mike R.', role: 'First-time Visitor', text: 'Amazing service, friendly staff, and great atmosphere. Highly recommend!', avatar: 'https://randomuser.me/api/portraits/men/2.jpg' },
  { id: 't3', name: 'Sarah L.', role: 'Beard Enthusiast', text: 'The beard trim was perfect. They really know what they’re doing.', avatar: 'https://randomuser.me/api/portraits/women/3.jpg' },
];

const INITIAL_PRODUCTS = [
  { id: 'prd1', name: 'Strong Hold Wax', price: '$15', image: 'https://5.imimg.com/data5/OF/ZD/IU/SELLER-93038844/strong-hold-hair-wax-1000x1000.jpg', description: 'Extra hold styling wax', stock: 5, category: 'wax' },
  { id: 'prd2', name: 'Premium Wax', price: '$15', image: 'https://m.media-amazon.com/images/I/71yIl0U6IpL._AC_.jpg', description: 'High shine wax', stock: 4, category: 'wax' },
  { id: 'prd3', name: 'Matte Powder', price: '$12', image: 'https://m.media-amazon.com/images/I/814zn8TBfNL._AC_SL1500_.jpg', description: 'Lightweight matte powder', stock: 2, category: 'powder' },
  { id: 'prd4', name: 'Volumizing Powder', price: '$12', image: 'https://i.ytimg.com/vi/DMsnHMOpWxo/hqdefault.jpg', description: 'Extra volume powder', stock: 0, category: 'powder' },
];

const HAIRCUT_VIDEOS = [
  { id: 'v1', title: 'Haircut Style 1', url: 'https://www.tiktok.com/@adoristhaqi/video/7605348939012836624', thumbnail: 'https://images.unsplash.com/photo-1599407289841-bc6cd2a1d63d?auto=format&fit=crop&w=150&q=80' },
  { id: 'v2', title: 'Haircut Style 2', url: 'https://www.tiktok.com/@adoristhaqi/video/7610537691486211329', thumbnail: 'https://images.unsplash.com/photo-1620331379026-96ce9dd7f4f5?auto=format&fit=crop&w=150&q=80' },
  { id: 'v3', title: 'Haircut Style 3', url: 'https://www.tiktok.com/@adoristhaqi/video/7607110153225227536', thumbnail: 'https://images.unsplash.com/photo-1599407289781-81d2957d45b0?auto=format&fit=crop&w=150&q=80' },
  { id: 'v4', title: 'Haircut Style 4', url: 'https://www.tiktok.com/@adoristhaqi/video/7613872327243074832', thumbnail: 'https://images.unsplash.com/photo-1575180622047-c36b03a0c2f9?auto=format&fit=crop&w=150&q=80' },
];

const getRandomStock = () => Math.floor(Math.random() * 6);
const initProducts = () => INITIAL_PRODUCTS.map(p => ({ ...p, stock: getRandomStock() }));

// ------------------------------
//  MAIN APP
// ------------------------------
export default function App() {
  const scrollRef = useRef(null);
  const servicesY = useRef(0);
  const pricingY = useRef(0);
  const videosY = useRef(0);
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState(() => initProducts());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [activePage, setActivePage] = useState('home');
  const [activeSection, setActiveSection] = useState('home');
  const [bookings, setBookings] = useState([]);
  const [preselectedService, setPreselectedService] = useState(null);

  const categories = [
    { id: 'all', name: 'All Products', icon: '📦' },
    { id: 'wax', name: 'Wax', icon: '✨' },
    { id: 'powder', name: 'Powder', icon: '💨' },
  ];

  const scrollTo = (y, name) => {
    if (scrollRef.current) scrollRef.current.scrollTo({ y, animated: true });
    if (name) setActiveSection(name);
  };
  const openMenu = () => {
    Alert.alert('Menu', null, [
      { text: 'Home', onPress: scrollToTop },
      { text: 'Services', onPress: scrollToServices },
      { text: 'Pricing', onPress: scrollToPricing },
      { text: 'Shop', onPress: goToMarket },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };
  const scrollToServices = () => scrollTo(servicesY.current, 'services');
  const scrollToPricing = () => scrollTo(pricingY.current, 'pricing');
  const scrollToVideos = () => scrollTo(videosY.current, 'videos');
  const scrollToTop = () => scrollTo(0, 'home');
  const openForm = (service = null) => {
    setPreselectedService(service);
    setShowForm(true);
  };
  const closeForm = () => {
    setShowForm(false);
    setPreselectedService(null);
  };

  const addToCart = (product) => {
    const current = products.find(p => p.id === product.id);
    if (!current || current.stock <= 0) {
      Alert.alert('Out of stock', 'Sorry, this product is out of stock. We should restock in about a week.');
      return;
    }
    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, stock: p.stock - 1 } : p));
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      if (!existing) return [...prevCart, { ...product, quantity: 1 }];
      return prevCart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
    });
    Alert.alert('Added to cart', `${product.name} added to cart! 🎉`);
  };

  const removeFromCart = (productId) => {
    const cartItem = cart.find(item => item.id === productId);
    if (!cartItem) return;
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: p.stock + 1 } : p));
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === productId);
      if (!existing) return prevCart;
      if (existing.quantity <= 1) return prevCart.filter(item => item.id !== productId);
      return prevCart.map(item => item.id === productId ? { ...item, quantity: item.quantity - 1 } : item);
    });
  };

  const clearCart = () => {
    setProducts(prev => {
      const updated = [...prev];
      cart.forEach(item => {
        const product = updated.find(p => p.id === item.id);
        if (product) product.stock += item.quantity;
      });
      return updated;
    });
    setCart([]);
    setShowCart(false);
    Alert.alert('Checkout complete', 'Your order has been placed successfully! Thank you for shopping with us! 🛍️');
  };

  const cartTotal = cart.reduce((sum, item) => {
    const price = parseFloat((item.price || '').toString().replace(/[^0-9.]/g, '')) || 0;
    return sum + price * (item.quantity || 1);
  }, 0);

  const toggleCart = () => setShowCart(v => !v);
  const goToMarket = () => setActivePage('market');
  const goToHome = () => {
    setActivePage('home');
    scrollToTop();
  };

  useEffect(() => {
    const hasEmpty = products.some(p => p.stock === 0);
    if (!hasEmpty) return;
    const timer = setTimeout(() => {
      setProducts(prev => prev.map(p => p.stock === 0 ? { ...p, stock: getRandomStock() || 1 } : p));
    }, 2500);
    return () => clearTimeout(timer);
  }, [products]);

  const handleScroll = (e) => {
    const y = e.nativeEvent.contentOffset.y;
    if (y >= videosY.current - 50) setActiveSection('videos');
    else if (y >= pricingY.current - 50) setActiveSection('pricing');
    else if (y >= servicesY.current - 50) setActiveSection('services');
    else setActiveSection('home');
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (activePage === 'market') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={styles.marketContent}>
          <ImageBackground source={{ uri: MARKET_BANNER }} style={styles.marketHero} imageStyle={{ opacity: 0.7 }}>
            <View style={styles.marketHeroOverlay}>
              <Text style={styles.marketHeroTitle}>Premium Products</Text>
              <Text style={styles.marketHeroSubtitle}>Shop the best styling products for your hair</Text>
            </View>
          </ImageBackground>
          <View style={styles.marketHeader}>
            <TouchableOpacity onPress={goToHome} style={styles.marketBackBtn}><Text style={styles.marketBackText}>← HOME</Text></TouchableOpacity>
            <Text style={styles.marketTitle}>Style Market</Text>
            <View style={styles.marketHeaderRight}>
              <TouchableOpacity onPress={toggleCart} style={styles.marketCartBtn}>
                <Text style={styles.marketCartIcon}>🛒</Text>
                {cart.length > 0 && (
                  <View style={styles.marketCartBadge}><Text style={styles.marketCartBadgeText}>{cart.reduce((s, i) => s + (i.quantity || 1), 0)}</Text></View>
                )}
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.marketSearchSection}>
            <View style={styles.marketSearchWrapper}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput style={styles.marketSearchInput} placeholder="Search products..." placeholderTextColor="#888" value={searchTerm} onChangeText={setSearchTerm} />
              {searchTerm !== '' && <TouchableOpacity onPress={() => setSearchTerm('')}><Text style={styles.clearIcon}>✕</Text></TouchableOpacity>}
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {categories.map(cat => (
              <TouchableOpacity key={cat.id} style={[styles.categoryChip, selectedCategory === cat.id && styles.categoryChipActive]} onPress={() => setSelectedCategory(cat.id)}>
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
                <Text style={[styles.categoryText, selectedCategory === cat.id && styles.categoryTextActive]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          {filteredProducts.length > 0 ? (
            <View style={styles.productGrid}>
              {filteredProducts.map(p => <ProductCard key={p.id} product={p} onOrder={addToCart} compact={true} />)}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateEmoji}>😢</Text>
              <Text style={styles.emptyStateTitle}>No products found</Text>
              <Text style={styles.emptyStateText}>Try adjusting your search or category filter</Text>
              <TouchableOpacity style={styles.resetBtn} onPress={() => { setSearchTerm(''); setSelectedCategory('all'); }}><Text style={styles.resetBtnText}>Reset Filters</Text></TouchableOpacity>
            </View>
          )}
          {cart.length > 0 && (
            <View style={styles.marketCartSummary}>
              <Text style={styles.cartSummaryTitle}>🛍️ Your Cart</Text>
              {cart.map(item => (
                <View key={item.id} style={styles.cartSummaryItem}>
                  <Text style={styles.cartSummaryName}>{item.name}</Text>
                  <View style={styles.cartSummaryActions}>
                    <TouchableOpacity onPress={() => removeFromCart(item.id)} style={styles.cartSummaryRemove}><Text style={styles.cartSummaryRemoveText}>-</Text></TouchableOpacity>
                    <Text style={styles.cartSummaryQty}>x{item.quantity || 1}</Text>
                    <Text style={styles.cartSummaryPrice}>{item.price}</Text>
                  </View>
                </View>
              ))}
              <View style={styles.cartSummaryTotal}>
                <Text style={styles.cartSummaryTotalLabel}>Total:</Text>
                <Text style={styles.cartSummaryTotalAmount}>${cartTotal.toFixed(2)}</Text>
              </View>
              <TouchableOpacity style={styles.checkoutBtn} onPress={clearCart}><Text style={styles.checkoutBtnText}>Checkout Now →</Text></TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView ref={scrollRef} contentContainerStyle={styles.scrollContent} onScroll={handleScroll} scrollEventThrottle={16}>
        {/* Hero */}
        <View style={styles.heroWrapper}>
          <ImageBackground source={{ uri: BACKGROUND_IMAGE }} resizeMode="cover" style={styles.background}>
            <View style={styles.overlay}>
              <View style={styles.bookingImages}>
                {BOOKING_IMAGES.map((uri, idx) => <ImageBackground key={idx} source={{ uri }} style={styles.bookingImg} />)}
              </View>
              <View style={styles.header}>
                <TouchableOpacity onPress={openMenu}><Text style={styles.menuIcon}>☰</Text></TouchableOpacity>
                <Text style={styles.logo}>BARBER</Text>
                <View style={styles.headerRight}>
                  <TouchableOpacity style={styles.marketBtn} onPress={goToMarket}><Text style={styles.marketBtnText}>MARKET</Text></TouchableOpacity>
                  <TouchableOpacity style={styles.cartIcon} onPress={toggleCart}><Text style={styles.cartText}>🛒 {cart.reduce((s, i) => s + (i.quantity || 1), 0)}</Text></TouchableOpacity>
                  <TouchableOpacity style={styles.cta} onPress={() => openForm()}><Text style={styles.ctaText}>BOOK</Text></TouchableOpacity>
                </View>
              </View>
              <View style={styles.heroContent}>
                <Text style={styles.title}>BARBERS &{'\n'}HAIR CUTTING</Text>
                <TouchableOpacity style={styles.button} onPress={() => openForm()}><Text style={styles.buttonText}>BOOK AN APPOINTMENT</Text></TouchableOpacity>
              </View>
            </View>
          </ImageBackground>
        </View>

        {/* Services */}
        <View style={styles.servicesSection} onLayout={e => { servicesY.current = e.nativeEvent.layout.y; }}>
          <Text style={styles.servicesHeader}>Our Services</Text>
          <View style={styles.servicesGrid}>{SERVICES.map(s => <ServiceCard key={s.id} icon={s.icon} title={s.title} description={s.desc} />)}</View>
        </View>

        {/* Pricing */}
        <View style={styles.pricingSection} onLayout={e => { pricingY.current = e.nativeEvent.layout.y; }}>
          <Text style={styles.pricingHeader}>Awesome Pricing Plan</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pricingScroll}>
            {PRICING_ENHANCED.map(plan => (
              <EnhancedPricingCard
                key={plan.id}
                plan={plan}
                onBook={(selectedPlan) => {
                  const serviceMap = {
                    'Haircut & Style': SERVICES.find(s => s.title === 'Hair Cutting'),
                    'Hot Towel Shave': SERVICES.find(s => s.title === 'Shaving Service'),
                    'Beard Trim': SERVICES.find(s => s.title === 'Beard Care'),
                    'Hair Styling': SERVICES.find(s => s.title === 'Hair Cutting'),
                  };
                  openForm(serviceMap[selectedPlan.name]);
                }}
              />
            ))}
          </ScrollView>
        </View>

        {/* Testimonials */}
        <View style={styles.testimonialsSection}>
          <Text style={styles.testimonialsHeader}>What Our Clients Say</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.testimonialsScroll}>
            {TESTIMONIALS.map(t => <TestimonialCard key={t.id} name={t.name} role={t.role} text={t.text} avatar={t.avatar} />)}
          </ScrollView>
        </View>

        {/* Videos */}
        <View style={styles.videosSection} onLayout={e => { videosY.current = e.nativeEvent.layout.y; }}>
          <Text style={styles.videosHeader}>My Haircuts</Text>
          <View style={styles.videosList}>
            {HAIRCUT_VIDEOS.map(video => (
              <TouchableOpacity key={video.id} style={styles.videoCard} onPress={() => Linking.openURL(video.url)}>
                <Image source={{ uri: video.thumbnail }} style={styles.videoImage} />
                <View style={styles.playOverlay}><View style={styles.playButton}><Text style={styles.playIcon}>▶</Text></View></View>
                <Text style={styles.videoTitle}>{video.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Slideshow */}
        <View style={styles.slideShowSection}>
          <Text style={styles.slideShowHeader}>Featured Cuts</Text>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.slideShowScroll}>
            {BOOKING_IMAGES.map((uri, idx) => <Image key={idx} source={{ uri }} style={styles.slideShowImage} />)}
          </ScrollView>
        </View>

        {/* Newsletter */}
        <NewsletterSignup />

        {/* Cart Overlay */}
        {showCart && (
          <View style={styles.cartOverlay}>
            <Text style={styles.cartTitle}>Shopping Cart</Text>
            {cart.length === 0 ? <Text style={styles.emptyCartText}>Your cart is empty.</Text> : (
              <ScrollView style={styles.cartList}>
                {cart.map(item => (
                  <View key={item.id} style={styles.cartItem}>
                    <Text style={styles.cartItemName}>{item.name}</Text>
                    <Text style={styles.cartItemQty}>x{item.quantity || 1}</Text>
                    <Text style={styles.cartItemPrice}>{item.price}</Text>
                    <TouchableOpacity style={styles.cartRemoveBtn} onPress={() => removeFromCart(item.id)}><Text style={styles.cartRemoveBtnText}>Remove</Text></TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            )}
            <Text style={styles.cartTotal}>Total: ${cartTotal.toFixed(2)}</Text>
            <View style={styles.cartActions}>
              <TouchableOpacity style={styles.cartCloseBtn} onPress={toggleCart}><Text style={styles.cartCloseText}>Close</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.cartCloseBtn, cart.length === 0 && styles.cartCloseBtnDisabled]} onPress={clearCart} disabled={cart.length === 0}><Text style={styles.cartCloseText}>Checkout</Text></TouchableOpacity>
            </View>
          </View>
        )}

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          <TouchableOpacity onPress={scrollToTop}><Text style={[styles.navItem, activeSection === 'home' && styles.navActive]}>Home</Text></TouchableOpacity>
          <TouchableOpacity onPress={scrollToServices}><Text style={[styles.navItem, activeSection === 'services' && styles.navActive]}>Services</Text></TouchableOpacity>
          <TouchableOpacity onPress={scrollToPricing}><Text style={[styles.navItem, activeSection === 'pricing' && styles.navActive]}>Pricing</Text></TouchableOpacity>
          <TouchableOpacity onPress={scrollToVideos}><Text style={[styles.navItem, activeSection === 'videos' && styles.navActive]}>Videos</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => openForm()}><Text style={styles.navItem}>Book</Text></TouchableOpacity>
          <TouchableOpacity onPress={goToMarket}><Text style={styles.navItem}>Shop</Text></TouchableOpacity>
        </View>

        <Footer />
      </ScrollView>

      {/* Appointment Modal */}
      {showForm && (
        <View style={styles.modalOverlay}>
          <AppointmentForm services={SERVICES} bookings={bookings} setBookings={setBookings} onClose={closeForm} preselectedService={preselectedService} />
          <TouchableOpacity style={styles.modalClose} onPress={closeForm}><Text style={styles.modalCloseText}>✕</Text></TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

// ------------------------------
//  STYLES
// ------------------------------
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a', width: '100%' },
  scrollContent: { flexGrow: 1, width: '100%', paddingBottom: 80 },
  background: { flex: 1, width: '100%', height: '100%' },
  heroWrapper: { width: '100%', height: 400 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 20, paddingHorizontal: 20, paddingBottom: 10,
    backgroundColor: 'rgba(15, 15, 15, 0.95)', borderBottomWidth: 2, borderBottomColor: '#ffd700',
    width: '100%', position: 'absolute', top: 0, zIndex: 10,
  },
  menuIcon: { color: '#ffd700', fontSize: 24, paddingRight: 10 },
  logo: { color: '#ffd700', fontSize: 28, fontWeight: '900', letterSpacing: 2 },
  cta: { backgroundColor: '#ffd700', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 4, shadowColor: '#ffd700', shadowOpacity: 0.4, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 5 },
  ctaText: { color: '#000', fontWeight: '900', fontSize: 13 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  heroContent: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 40 },
  title: { color: '#fff', fontSize: 48, fontWeight: '900', textAlign: 'center', marginBottom: 32, lineHeight: 56, letterSpacing: 1 },
  button: { backgroundColor: '#ffd700', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 4, shadowColor: '#ffd700', shadowOpacity: 0.5, shadowOffset: { width: 0, height: 6 }, shadowRadius: 12, elevation: 8 },
  buttonText: { color: '#000', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  bookingImages: { flexDirection: 'row', justifyContent: 'center', marginVertical: 8, paddingTop: 60 },
  bookingImg: { width: 60, height: 60, marginHorizontal: 4, borderRadius: 8, overflow: 'hidden' },
  servicesSection: { paddingVertical: 80, paddingHorizontal: 16, paddingTop: 100, backgroundColor: '#1a1a1a' },
  servicesHeader: { fontSize: 32, fontWeight: '900', textAlign: 'center', marginBottom: 40, color: '#ffd700', letterSpacing: 1 },
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  serviceCard: { width: '45%', backgroundColor: '#2a2a2a', margin: 8, padding: 16, borderRadius: 8, borderWidth: 1, borderColor: '#ffd700', alignItems: 'center' },
  serviceIcon: { fontSize: 32, color: '#ffd700', marginBottom: 8 },
  serviceTitle: { fontSize: 16, fontWeight: '900', color: '#ffd700', marginBottom: 4 },
  serviceDesc: { fontSize: 12, color: '#fff', textAlign: 'center' },
  pricingSection: { paddingVertical: 60, backgroundColor: '#0f0f0f', borderTopWidth: 2, borderTopColor: '#ffd700' },
  pricingHeader: { fontSize: 32, fontWeight: '900', textAlign: 'center', marginBottom: 30, color: '#ffd700', letterSpacing: 1 },
  pricingScroll: { paddingHorizontal: 16 },
  pricingCardEnhanced: { width: 200, backgroundColor: '#2a2a2a', borderRadius: 16, padding: 16, marginRight: 16, alignItems: 'center', borderWidth: 1, borderColor: '#ffd700', shadowColor: '#ffd700', shadowOpacity: 0.3, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 5 },
  pricingCardImage: { width: 100, height: 100, borderRadius: 50, marginBottom: 12, borderWidth: 2, borderColor: '#ffd700' },
  pricingCardName: { fontSize: 16, fontWeight: '900', color: '#ffd700', marginBottom: 4, textAlign: 'center' },
  pricingCardPrice: { fontSize: 20, fontWeight: '900', color: '#fff', marginBottom: 8 },
  pricingCardFeature: { fontSize: 12, color: '#ccc', marginVertical: 2, textAlign: 'center' },
  pricingCardButton: { backgroundColor: '#ffd700', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginTop: 12, width: '100%', alignItems: 'center' },
  pricingCardButtonText: { color: '#000', fontWeight: 'bold', fontSize: 12 },
  testimonialsSection: { paddingVertical: 60, backgroundColor: '#1a1a1a', borderTopWidth: 2, borderTopColor: '#ffd700' },
  testimonialsHeader: { fontSize: 28, fontWeight: '900', textAlign: 'center', marginBottom: 30, color: '#ffd700' },
  testimonialsScroll: { paddingHorizontal: 16 },
  testimonialCard: { width: 260, backgroundColor: '#2a2a2a', borderRadius: 16, padding: 20, marginRight: 16, alignItems: 'center', borderWidth: 1, borderColor: '#ffd700' },
  testimonialAvatar: { width: 60, height: 60, borderRadius: 30, marginBottom: 12 },
  testimonialText: { fontSize: 14, color: '#fff', textAlign: 'center', marginBottom: 12, fontStyle: 'italic' },
  testimonialName: { fontSize: 14, fontWeight: 'bold', color: '#ffd700', marginBottom: 4 },
  testimonialRole: { fontSize: 12, color: '#ccc' },
  videosSection: { paddingVertical: 80, paddingHorizontal: 8, alignItems: 'center', backgroundColor: '#0f0f0f', borderTopWidth: 2, borderTopColor: '#ffd700' },
  videosHeader: { fontSize: 32, fontWeight: '900', marginBottom: 40, color: '#ffd700', letterSpacing: 1 },
  videosList: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' },
  videoCard: { width: '45%', margin: 8, position: 'relative' },
  videoImage: { width: '100%', height: 180, borderRadius: 12, borderWidth: 2, borderColor: '#ffd700' },
  playOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', borderRadius: 12 },
  playButton: { backgroundColor: 'rgba(255, 215, 0, 0.85)', width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', shadowColor: '#ffd700', shadowOpacity: 0.6, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 6 },
  playIcon: { fontSize: 24, color: '#000', fontWeight: '900', marginLeft: 2 },
  videoTitle: { marginTop: 12, color: '#ffd700', fontSize: 14, fontWeight: '900', textAlign: 'center', letterSpacing: 0.5 },
  slideShowSection: { paddingVertical: 20, backgroundColor: '#0f0f0f', borderTopWidth: 2, borderTopColor: '#ffd700', borderBottomWidth: 2, borderBottomColor: '#ffd700', marginBottom: 20, paddingHorizontal: 8 },
  slideShowHeader: { color: '#ffd700', fontWeight: '900', fontSize: 22, marginBottom: 12, textAlign: 'center' },
  slideShowScroll: { width: '100%' },
  slideShowImage: { width: 280, height: 150, marginRight: 10, borderRadius: 10, borderWidth: 2, borderColor: '#ffd700' },
  newsletterContainer: { backgroundColor: '#1a1a1a', padding: 30, alignItems: 'center', borderTopWidth: 2, borderTopColor: '#ffd700' },
  newsletterTitle: { fontSize: 24, fontWeight: 'bold', color: '#ffd700', marginBottom: 8 },
  newsletterText: { fontSize: 14, color: '#ccc', marginBottom: 16, textAlign: 'center' },
  newsletterInputRow: { flexDirection: 'row', width: '100%', maxWidth: 400 },
  newsletterInput: { flex: 1, backgroundColor: '#0f0f0f', color: '#ffd700', paddingHorizontal: 12, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ffd700', marginRight: 8 },
  newsletterButton: { backgroundColor: '#ffd700', paddingHorizontal: 20, borderRadius: 8, justifyContent: 'center' },
  newsletterButtonText: { color: '#000', fontWeight: 'bold' },
  footer: { backgroundColor: '#0f0f0f', padding: 20, alignItems: 'center', borderTopWidth: 2, borderTopColor: '#ffd700' },
  footerText: { color: '#ffd700', fontSize: 12, marginBottom: 8 },
  socialIcons: { flexDirection: 'row', justifyContent: 'center' },
  socialIcon: { fontSize: 24, marginHorizontal: 12, color: '#ffd700' },
  // Market styles
  marketContent: { paddingBottom: 20 },
  marketHero: { height: 200, width: '100%' },
  marketHeroOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  marketHeroTitle: { color: '#ffd700', fontSize: 32, fontWeight: 'bold', marginBottom: 8 },
  marketHeroSubtitle: { color: '#fff', fontSize: 14, textAlign: 'center' },
  marketHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#151515', borderBottomWidth: 1, borderBottomColor: '#ffd700' },
  marketBackBtn: { backgroundColor: '#ffd700', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6 },
  marketBackText: { color: '#000', fontWeight: '900', fontSize: 12 },
  marketTitle: { color: '#ffd700', fontWeight: '900', fontSize: 20 },
  marketHeaderRight: { flexDirection: 'row', alignItems: 'center' },
  marketCartBtn: { position: 'relative', padding: 8 },
  marketCartIcon: { fontSize: 24, color: '#ffd700' },
  marketCartBadge: { position: 'absolute', top: 0, right: 0, backgroundColor: '#ff4444', width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  marketCartBadgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  marketSearchSection: { padding: 16, backgroundColor: '#0f0f0f' },
  marketSearchWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1f1f1f', borderRadius: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: '#ffd700' },
  searchIcon: { fontSize: 18, color: '#ffd700', marginRight: 8 },
  marketSearchInput: { flex: 1, color: '#fff', paddingVertical: 12, fontSize: 14 },
  clearIcon: { fontSize: 16, color: '#888', padding: 8 },
  categoryScroll: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#0f0f0f' },
  categoryChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#2a2a2a', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 10, borderWidth: 1, borderColor: '#444' },
  categoryChipActive: { backgroundColor: '#ffd700', borderColor: '#ffd700' },
  categoryIcon: { fontSize: 16, marginRight: 6 },
  categoryText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  categoryTextActive: { color: '#000' },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', padding: 12 },
  productCard: { backgroundColor: '#2a2a2a', borderRadius: 12, padding: 12, marginBottom: 12, width: '48%', borderWidth: 1, borderColor: '#ffd700' },
  compactProductCard: { width: '48%', marginBottom: 12 },
  productImageContainer: { position: 'relative' },
  productImage: { width: '100%', height: 150, borderRadius: 8, marginBottom: 8 },
  compactProductImage: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8 },
  lowStockBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: '#ff9800', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  lowStockText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  outOfStockBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: '#ff4444', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  outOfStockText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  productName: { fontSize: 14, fontWeight: '900', color: '#ffd700', marginBottom: 4 },
  productPrice: { fontSize: 14, fontWeight: '900', color: '#fff', marginBottom: 4 },
  productDesc: { fontSize: 12, color: '#ccc', marginBottom: 4 },
  stockIndicator: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  stockDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  productStock: { fontSize: 11, fontWeight: '700' },
  orderBtn: { backgroundColor: '#ffd700', padding: 10, borderRadius: 8, alignItems: 'center' },
  orderBtnDisabled: { backgroundColor: '#666' },
  orderBtnText: { color: '#000', fontWeight: '900', fontSize: 12 },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyStateEmoji: { fontSize: 48, marginBottom: 16 },
  emptyStateTitle: { fontSize: 20, fontWeight: 'bold', color: '#ffd700', marginBottom: 8 },
  emptyStateText: { fontSize: 14, color: '#888', textAlign: 'center', marginBottom: 20 },
  resetBtn: { backgroundColor: '#ffd700', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  resetBtnText: { color: '#000', fontWeight: 'bold' },
  marketCartSummary: { margin: 16, padding: 16, backgroundColor: '#1a1a1a', borderRadius: 12, borderWidth: 1, borderColor: '#ffd700' },
  cartSummaryTitle: { fontSize: 18, fontWeight: 'bold', color: '#ffd700', marginBottom: 12 },
  cartSummaryItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#333' },
  cartSummaryName: { color: '#fff', fontSize: 14, flex: 1 },
  cartSummaryActions: { flexDirection: 'row', alignItems: 'center' },
  cartSummaryRemove: { backgroundColor: '#ff4444', width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  cartSummaryRemoveText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  cartSummaryQty: { color: '#ffd700', fontSize: 12, marginRight: 8 },
  cartSummaryPrice: { color: '#ffd700', fontSize: 12, fontWeight: 'bold', minWidth: 40, textAlign: 'right' },
  cartSummaryTotal: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 2, borderTopColor: '#ffd700' },
  cartSummaryTotalLabel: { color: '#ffd700', fontSize: 16, fontWeight: 'bold' },
  cartSummaryTotalAmount: { color: '#ffd700', fontSize: 18, fontWeight: 'bold' },
  checkoutBtn: { backgroundColor: '#ffd700', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 12 },
  checkoutBtnText: { color: '#000', fontWeight: 'bold', fontSize: 14 },
  marketBtn: { backgroundColor: '#ffd700', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 4, marginRight: 8 },
  marketBtnText: { color: '#000', fontWeight: '900', fontSize: 12 },
  cartIcon: { padding: 8, marginRight: 12, backgroundColor: '#ffd700', borderRadius: 20 },
  cartText: { fontWeight: '900', color: '#000', fontSize: 12 },
  cartOverlay: { position: 'absolute', top: 70, left: 20, right: 20, maxHeight: '70%', backgroundColor: '#111', borderWidth: 2, borderColor: '#ffd700', borderRadius: 12, padding: 14, zIndex: 99, shadowColor: '#ffd700', shadowOpacity: 0.8, shadowOffset: { width: 0, height: 6 }, shadowRadius: 14, elevation: 10 },
  cartTitle: { fontSize: 22, color: '#ffd700', fontWeight: '900', marginBottom: 8, textAlign: 'center' },
  emptyCartText: { color: '#fff', marginBottom: 8, textAlign: 'center' },
  cartList: { marginVertical: 8, maxHeight: 200 },
  cartItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 6, padding: 8, borderColor: '#444', borderWidth: 1, borderRadius: 8 },
  cartItemName: { color: '#fff', fontSize: 12, fontWeight: '700', flex: 1 },
  cartItemQty: { color: '#fff', fontSize: 12, marginHorizontal: 8, width: 26, textAlign: 'center' },
  cartItemPrice: { color: '#ffd700', fontSize: 12, width: 50, textAlign: 'right' },
  cartRemoveBtn: { backgroundColor: '#444', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  cartRemoveBtnText: { color: '#ffd700', fontSize: 10, fontWeight: '700' },
  cartTotal: { color: '#ffd700', fontSize: 16, fontWeight: '900', textAlign: 'center', marginTop: 8 },
  cartActions: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 },
  cartCloseBtn: { backgroundColor: '#ffd700', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 6 },
  cartCloseBtnDisabled: { backgroundColor: '#666' },
  cartCloseText: { color: '#000', fontWeight: '900' },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 60, backgroundColor: '#151515', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 2, borderTopColor: '#ffd700' },
  navItem: { color: '#fff', fontSize: 12, fontWeight: '700' },
  navActive: { color: '#ffd700', textDecorationLine: 'underline' },
  modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  modalClose: { position: 'absolute', top: 40, right: 20, backgroundColor: '#ffd700', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', zIndex: 101 },
  modalCloseText: { color: '#000', fontSize: 18, fontWeight: 'bold' },
  appointmentFormContainer: { backgroundColor: '#1a1a1a', padding: 20, borderRadius: 12, width: '90%', maxWidth: 450, borderWidth: 2, borderColor: '#ffd700', maxHeight: '90%' },
  formHeader: { fontSize: 24, fontWeight: 'bold', color: '#ffd700', textAlign: 'center', marginVertical: 16 },
  formInput: { backgroundColor: '#0f0f0f', color: '#ffd700', padding: 12, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#ffd700' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#ffd700', marginVertical: 12 },
  serviceGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  serviceBtn: { width: '48%', backgroundColor: '#2a2a2a', padding: 12, borderRadius: 8, marginBottom: 12, alignItems: 'center', borderWidth: 1, borderColor: '#444' },
  serviceSelected: { borderColor: '#ffd700', backgroundColor: '#3a3a3a' },
  serviceIcon: { fontSize: 32, marginBottom: 4 },
  serviceTitle: { color: '#ffd700', fontWeight: 'bold' },
  servicePrice: { color: '#fff', fontSize: 12, marginTop: 4 },
  totalContainer: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#0f0f0f', padding: 12, borderRadius: 8, marginVertical: 12, borderLeftWidth: 4, borderLeftColor: '#ffd700' },
  totalLabel: { color: '#ffd700', fontWeight: 'bold', fontSize: 16 },
  totalAmount: { color: '#ffd700', fontWeight: 'bold', fontSize: 18 },
  haircutScroll: { flexDirection: 'row', marginBottom: 16 },
  haircutCard: { width: 120, marginRight: 12, backgroundColor: '#2a2a2a', borderRadius: 8, padding: 8, alignItems: 'center', borderWidth: 1, borderColor: '#444' },
  haircutSelected: { borderColor: '#ffd700', backgroundColor: '#3a3a3a' },
  haircutImage: { width: 100, height: 100, borderRadius: 8, marginBottom: 8 },
  haircutName: { color: '#ffd700', fontSize: 12, textAlign: 'center' },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 },
  timeSlot: { width: '30%', backgroundColor: '#2a2a2a', paddingVertical: 10, borderRadius: 8, marginBottom: 8, alignItems: 'center', borderWidth: 1, borderColor: '#444' },
  timeSlotSelected: { backgroundColor: '#ffd700', borderColor: '#ffd700' },
  timeSlotBooked: { backgroundColor: '#4a4a4a', opacity: 0.5 },
  timeSlotText: { color: '#fff', fontSize: 12 },
  timeSlotTextSelected: { color: '#000', fontWeight: 'bold' },
  timeSlotTextBooked: { color: '#aaa' },
  submitBtn: { backgroundColor: '#ffd700', paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 8, marginBottom: 20 },
  submitBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  cartButton: { position: 'absolute', top: 10, right: 10, backgroundColor: '#ffd700', width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  cartIcon: { fontSize: 24 },
  cartCount: { position: 'absolute', top: -5, right: -5, backgroundColor: '#ff4444', color: '#fff', width: 22, height: 22, borderRadius: 11, fontSize: 12, fontWeight: 'bold', textAlign: 'center', lineHeight: 22 },
  cartContainer: { backgroundColor: '#0f0f0f', borderRadius: 8, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#ffd700' },
  emptyCart: { color: '#aaa', textAlign: 'center' },
  cartItem: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#2a2a2a', borderRadius: 6, padding: 8, marginBottom: 8, borderLeftWidth: 4, borderLeftColor: '#ffd700' },
  cartItemName: { color: '#ffd700', fontWeight: 'bold', fontSize: 14 },
  cartItemText: { color: '#aaa', fontSize: 12 },
  cartItemPrice: { color: '#ffd700', fontWeight: 'bold', marginTop: 4 },
  removeBtn: { backgroundColor: '#ff4444', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  removeBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});