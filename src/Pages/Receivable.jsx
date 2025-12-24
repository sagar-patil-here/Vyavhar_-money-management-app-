import { StyleSheet, Text, View, FlatList, TouchableOpacity, Modal, TextInput, Animated } from 'react-native'
import React, { useState, useRef } from 'react'
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'
import LinearGradient from 'react-native-linear-gradient'
import { useTransactions } from '../Context/TransactionContext'
import { useNavigation } from '@react-navigation/native'

const Receivable = () => {
  const { persons, addPerson } = useTransactions();
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [newPersonName, setNewPersonName] = useState('');

  const items = persons.filter(p => p.type === 'receivable');
  const scrollY = useRef(new Animated.Value(0)).current;

  const handleAddPerson = () => {
    if (newPersonName.trim()) {
      addPerson(newPersonName, 'receivable');
      setNewPersonName('');
      setModalVisible(false);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
        style={styles.cardContainer}
        onPress={() => navigation.navigate('PersonDetail', { personId: item.id })}
    >
      <View style={styles.card}>
        <View style={styles.iconContainer}>
          <Text style={styles.initial}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        
        <View style={styles.details}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.note}>Tap to view details</Text>
        </View>

        <View style={styles.amountContainer}>
          <Text style={styles.amount}>+₹{item.total}</Text>
          <Icon name="chevron-right" size={20} color="#ccc" />
        </View>
      </View>
    </TouchableOpacity>
  );

  const total = items.reduce((acc, curr) => acc + curr.total, 0);

  return (
    <View style={styles.container}>
      {/* Summary Card */}
      <View style={styles.summaryCardWrapper}>
        <LinearGradient
          colors={['#ffffff', '#f0f9ff']}
          style={styles.summaryCard}
        >
          <View>
            <Text style={styles.summaryLabel}>Total Pending</Text>
            <Text style={styles.summaryAmount}>₹{total.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryIcon}>
            <Icon name="cash-plus" size={32} color="#2e7d32" />
          </View>
        </LinearGradient>
      </View>

      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No persons added yet.</Text>
                <Text style={styles.emptySubText}>Tap + to add a person to receive money from.</Text>
            </View>
        }
      />

      <TouchableOpacity style={styles.fabContainer} onPress={() => setModalVisible(true)}>
        <LinearGradient
          colors={['#4caf50', '#2e7d32']}
          style={styles.fab}
        >
          <Icon name="plus" size={30} color="white" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Add Person Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Add New Person</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter Name"
                    value={newPersonName}
                    onChangeText={setNewPersonName}
                    autoFocus
                />
                <View style={styles.modalButtons}>
                    <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.cancelBtn}>
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleAddPerson} style={styles.saveBtn}>
                        <Text style={styles.saveText}>Save</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
      </Modal>
    </View>
  )
}

export default Receivable

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  summaryCardWrapper: {
    paddingHorizontal: 10,
    marginBottom: 10,
    marginTop: 10,
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'white',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#e0f2f1',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#546e7a',
    fontWeight: '600',
  },
  summaryAmount: {
    fontSize: 28,
    color: '#2e7d32',
    fontWeight: 'bold',
    marginTop: 4,
  },
  summaryIcon: {
    backgroundColor: '#e8f5e9',
    padding: 12,
    borderRadius: 15,
  },
  list: {
    paddingHorizontal: 10,
    paddingBottom: 100,
  },
  cardContainer: {
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e8f5e9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  initial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  note: {
    fontSize: 13,
    color: '#757575',
  },
  amountContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 4,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 25,
    right: 20,
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#2e7d32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    zIndex: 1000, // Ensure it's clickable
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      padding: 20,
  },
  modalContent: {
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 20,
      elevation: 5,
  },
  modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 15,
      color: '#333',
  },
  input: {
      borderWidth: 1,
      borderColor: '#ddd',
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
      marginBottom: 20,
  },
  modalButtons: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 15,
  },
  cancelBtn: {
      padding: 10,
  },
  cancelText: {
      color: '#666',
      fontWeight: '600',
  },
  saveBtn: {
      backgroundColor: '#2e7d32',
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: 8,
  },
  saveText: {
      color: 'white',
      fontWeight: 'bold',
  },
  emptyContainer: {
      alignItems: 'center',
      marginTop: 50,
  },
  emptyText: {
      fontSize: 16,
      color: '#888',
      fontWeight: '600',
  },
  emptySubText: {
      fontSize: 14,
      color: '#aaa',
      textAlign: 'center',
      marginTop: 5,
  }
})
