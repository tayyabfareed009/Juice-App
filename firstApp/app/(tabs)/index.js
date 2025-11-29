import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, Alert, StyleSheet } from 'react-native';

const API_BASE = 'http://localhost:4000/api';

export default function JuiceApp() {
  const [juices, setJuices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cart, setCart] = useState([]);
  const [activeTab, setActiveTab] = useState('menu');

  useEffect(() => {
    loadJuices();
    loadOrders();
  }, []);

  const loadJuices = async () => {
    try {
      const response = await fetch(`${API_BASE}/juices`);
      const result = await response.json();
      if (result.success) setJuices(result.data);
    } catch (error) {
      console.log('Server not running yet');
    }
  };

  const loadOrders = async () => {
    try {
      const response = await fetch(`${API_BASE}/orders`);
      const result = await response.json();
      if (result.success) setOrders(result.data);
    } catch (error) {
      console.log('Error loading orders');
    }
  };

  const addToCart = (juice) => {
    setCart([...cart, { ...juice, quantity: 1 }]);
    Alert.alert('Added!', `${juice.name} added to cart`);
  };

  const removeFromCart = (index) => {
    const newCart = cart.filter((_, i) => i !== index);
    setCart(newCart);
  };

  const placeOrder = async () => {
    if (!customerName || !customerPhone) {
      Alert.alert('Error', 'Please enter name and phone');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Error', 'Cart is empty');
      return;
    }

    try {
      const orderData = {
        customerName,
        customerPhone,
        items: cart.map(item => ({
          juice: item._id,
          quantity: 1,
          size: item.size
        })),
        totalAmount: cart.reduce((total, item) => total + item.price, 0)
      };

      const response = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      const result = await response.json();
      if (result.success) {
        Alert.alert('Success', 'Order placed!');
        setCart([]);
        setCustomerName('');
        setCustomerPhone('');
        loadOrders();
        setActiveTab('orders');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to place order');
    }
  };

  const addSampleJuices = async () => {
    try {
      const response = await fetch(`${API_BASE}/sample-juices`, {
        method: 'POST'
      });
      const result = await response.json();
      if (result.success) {
        Alert.alert('Success', 'Sample juices added!');
        loadJuices();
      }
    } catch (error) {
      Alert.alert('Error', 'Start server first');
    }
  };

  // Sample juices for demo
  const demoJuices = [
    {
      _id: '1',
      name: "Orange Blast",
      price: 5.99,
      size: "Medium",
      ingredients: ["Orange", "Carrot", "Ginger"],
      category: "Fruit",
      description: "Fresh orange juice with carrot and ginger"
    },
    {
      _id: '2',
      name: "Green Detox",
      price: 6.99,
      size: "Medium",
      ingredients: ["Spinach", "Apple", "Cucumber", "Lemon"],
      category: "Detox",
      description: "Healthy green detox juice"
    }
  ];

  const displayJuices = juices.length > 0 ? juices : demoJuices;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🍹 Fresh Juice Bar</Text>
      
      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'menu' && styles.activeTab]}
          onPress={() => setActiveTab('menu')}
        >
          <Text style={styles.tabText}>Menu</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'cart' && styles.activeTab]}
          onPress={() => setActiveTab('cart')}
        >
          <Text style={styles.tabText}>Cart ({cart.length})</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'orders' && styles.activeTab]}
          onPress={() => setActiveTab('orders')}
        >
          <Text style={styles.tabText}>Orders</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'menu' && (
        <View style={styles.tabContent}>
          <TouchableOpacity style={styles.sampleButton} onPress={addSampleJuices}>
            <Text style={styles.sampleButtonText}>Add Sample Juices to DB</Text>
          </TouchableOpacity>
          
          <FlatList
            data={displayJuices}
            renderItem={({ item }) => (
              <View style={styles.juiceCard}>
                <View style={styles.juiceInfo}>
                  <Text style={styles.juiceName}>{item.name}</Text>
                  <Text style={styles.juiceDescription}>{item.description}</Text>
                  <Text style={styles.juiceIngredients}>
                    Ingredients: {item.ingredients.join(', ')}
                  </Text>
                  <Text style={styles.juicePrice}>${item.price}</Text>
                  <Text style={styles.juiceCategory}>{item.category} • {item.size}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.addButton}
                  onPress={() => addToCart(item)}
                >
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            )}
            keyExtractor={(item) => item._id}
          />
        </View>
      )}

      {activeTab === 'cart' && (
        <ScrollView style={styles.tabContent}>
          {cart.length === 0 ? (
            <Text style={styles.emptyText}>Your cart is empty</Text>
          ) : (
            <>
              {cart.map((item, index) => (
                <View key={index} style={styles.cartItem}>
                  <View style={styles.cartInfo}>
                    <Text style={styles.cartName}>{item.name}</Text>
                    <Text style={styles.cartPrice}>${item.price}</Text>
                  </View>
                  <TouchableOpacity 
                    style={styles.removeButton}
                    onPress={() => removeFromCart(index)}
                  >
                    <Text style={styles.removeButtonText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ))}
              <Text style={styles.totalText}>
                Total: ${cart.reduce((total, item) => total + item.price, 0).toFixed(2)}
              </Text>
              
              <TextInput
                style={styles.input}
                placeholder="Your Name"
                value={customerName}
                onChangeText={setCustomerName}
              />
              <TextInput
                style={styles.input}
                placeholder="Your Phone"
                value={customerPhone}
                onChangeText={setCustomerPhone}
                keyboardType="phone-pad"
              />
              
              <TouchableOpacity style={styles.orderButton} onPress={placeOrder}>
                <Text style={styles.orderButtonText}>Place Order</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      )}

      {activeTab === 'orders' && (
        <View style={styles.tabContent}>
          <FlatList
            data={orders}
            renderItem={({ item }) => (
              <View style={styles.orderCard}>
                <Text style={styles.orderTitle}>Order #{item._id ? item._id.slice(-6) : 'N/A'}</Text>
                <Text>Customer: {item.customerName}</Text>
                <Text>Phone: {item.customerPhone}</Text>
                <Text>Total: ${item.totalAmount}</Text>
                <Text>Status: {item.status}</Text>
                <Text>Date: {new Date().toLocaleDateString()}</Text>
              </View>
            )}
            keyExtractor={(item, index) => item._id || index.toString()}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No orders yet</Text>
            }
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
    paddingTop: 50,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#2e8b57',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 5,
  },
  tab: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#2e8b57',
  },
  tabText: {
    fontWeight: 'bold',
    color: '#333',
  },
  tabContent: {
    flex: 1,
  },
  juiceCard: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  juiceInfo: {
    flex: 1,
  },
  juiceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e8b57',
  },
  juiceDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  juiceIngredients: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  juicePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e44d26',
    marginTop: 5,
  },
  juiceCategory: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#2e8b57',
    padding: 10,
    borderRadius: 5,
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  sampleButton: {
    backgroundColor: '#ff6b35',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  sampleButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  cartItem: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartInfo: {
    flex: 1,
  },
  cartName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  cartPrice: {
    fontSize: 14,
    color: '#e44d26',
  },
  removeButton: {
    backgroundColor: '#ff4444',
    padding: 8,
    borderRadius: 5,
  },
  removeButtonText: {
    color: 'white',
    fontSize: 12,
  },
  totalText: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 15,
    color: '#2e8b57',
  },
  input: {
    backgroundColor: 'white',
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  orderButton: {
    backgroundColor: '#2e8b57',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  orderButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  orderCard: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
  },
  orderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e8b57',
    marginBottom: 5,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 50,
    fontSize: 16,
  },
});