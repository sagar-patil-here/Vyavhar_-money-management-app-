import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, Modal, ScrollView, Dimensions, ActivityIndicator, Alert } from 'react-native'
import React, { useState, useEffect } from 'react'
import { useTransactions } from '../Context/TransactionContext'
import LinearGradient from 'react-native-linear-gradient'
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

const PersonDetail = ({ route, navigation }) => {
  const { personId } = route.params;
  const { getPerson, addTransaction, deleteTransaction, uniqueReasons } = useTransactions();
  
  const person = getPerson(personId);
  
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [showReasons, setShowReasons] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Repayment Modal State
  const [repayModalVisible, setRepayModalVisible] = useState(false);
  const [repayAmount, setRepayAmount] = useState('');

  // Listen for Transactions
  useEffect(() => {
    const user = auth().currentUser;
    if (!user || !personId) return;

    const unsubscribe = firestore()
        .collection('users')
        .doc(user.uid)
        .collection('persons')
        .doc(personId)
        .collection('transactions')
        .orderBy('createdAt', 'desc')
        .onSnapshot(querySnapshot => {
            const list = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));
            setTransactions(list);
            setLoading(false);
        }, error => {
            setLoading(false);
        });

    return () => unsubscribe();
  }, [personId]);

  if (!person) return (
    <View style={styles.container}>
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <Icon name="arrow-left" size={28} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Person not found</Text>
        </View>
    </View>
  );

  const handleAdd = async () => {
    if (!amount) return;
    try {
        await addTransaction(person.id, amount, reason || 'No Reason');
        setAmount('');
        setReason('');
        setShowReasons(false);
    } catch (e) {
        Alert.alert("Error", e.message);
    }
  };

  const handleRepayment = async () => {
      if (!repayAmount) return;
      const deduction = -Math.abs(parseFloat(repayAmount));
      const note = person.type === 'receivable' ? 'Received (Deduction)' : 'Paid Back (Deduction)';
      
      try {
          await addTransaction(person.id, deduction, note);
          setRepayAmount('');
          setRepayModalVisible(false);
      } catch (e) {
          Alert.alert("Error", e.message);
      }
  }

  const handleDeleteTransaction = (transaction) => {
      Alert.alert(
          "Delete Entry",
          "Are you sure you want to delete this entry? The amount will be reversed.",
          [
              { text: "Cancel", style: "cancel" },
              { 
                  text: "Delete", 
                  style: 'destructive', 
                  onPress: async () => {
                      try {
                          await deleteTransaction(person.id, transaction.id, transaction.amount);
                      } catch (e) {
                          Alert.alert("Error", e.message);
                      }
                  }
              }
          ]
      );
  }

  const selectReason = (r) => {
    setReason(r);
    setShowReasons(false);
  }

  const renderTransaction = ({ item }) => {
    const isDeduction = item.amount < 0;
    const badgeColor = isDeduction 
        ? '#757575' 
        : (person.type === 'receivable' ? '#4caf50' : '#ef5350');
    
    return (
      <View style={styles.taskCard}>
        <View style={styles.taskHeaderRow}>
            <View style={[styles.taskBadge, { backgroundColor: badgeColor }]}>
                <Text style={styles.taskBadgeText}>
                    {isDeduction ? '-' : ''}₹{Math.abs(item.amount)}
                </Text>
            </View>
            <TouchableOpacity 
                onPress={() => handleDeleteTransaction(item)}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
            >
                <Icon name={isDeduction ? "check-all" : "check-circle-outline"} size={22} color="#666" />
            </TouchableOpacity>
        </View>
        
        <Text style={styles.taskTitle}>{item.reason}</Text>
        
        <View style={styles.taskFooter}>
            <Text style={styles.taskDate}>{item.date} - {item.time}</Text>
        </View>
      </View>
    );
  };

  const filteredReasons = uniqueReasons.filter(r => r.toLowerCase().includes(reason.toLowerCase()));
  const isReceivable = person.type === 'receivable';

  return (
    <View style={styles.container}>
      {/* Header Summary Card */}
      <View style={styles.summaryContainer}>
          <LinearGradient 
            colors={isReceivable ? ['#4caf50', '#2e7d32'] : ['#ef5350', '#c62828']} 
            style={styles.summaryCard}
          >
            <View style={styles.navRow}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-left" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.personName}>{person.name}</Text>
                <View style={{width: 24}} />
            </View>

            <Text style={styles.summaryLabel}>Total {isReceivable ? 'Receivable' : 'Payable'} Amount</Text>
            <Text style={styles.summaryAmount}>₹{person.total}</Text>

            <TouchableOpacity 
                style={styles.repayBtn} 
                onPress={() => setRepayModalVisible(true)}
            >
                <Text style={styles.repayBtnText}>
                    {isReceivable ? 'Received Anything Else?' : 'Paid Anything Else?'}
                </Text>
            </TouchableOpacity>
          </LinearGradient>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.scrollContent}>
        
        {/* Add Detail Section */}
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Add Detail</Text>
        </View>

        <View style={styles.inputSection}>
            <View style={styles.inputRow}>
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Amount</Text>
                    <TextInput 
                        style={styles.input} 
                        placeholder="0.00" 
                        keyboardType="numeric"
                        value={amount}
                        onChangeText={setAmount}
                    />
                </View>
                <View style={[styles.inputWrapper, { flex: 1.5, marginLeft: 10 }]}>
                    <Text style={styles.label}>Reason</Text>
                    <View>
                        <TextInput 
                            style={styles.input} 
                            placeholder="e.g. Rent" 
                            value={reason}
                            onChangeText={(text) => {
                                setReason(text);
                                setShowReasons(true);
                            }}
                            onFocus={() => setShowReasons(true)}
                        />
                        {showReasons && (filteredReasons.length > 0 || reason.length > 0) && (
                            <View style={styles.dropdown}>
                                <ScrollView keyboardShouldPersistTaps='handled' style={{maxHeight: 150}}>
                                    {filteredReasons.map((r, i) => (
                                        <TouchableOpacity key={i} onPress={() => selectReason(r)} style={styles.dropdownItem}>
                                            <Text>{r}</Text>
                                        </TouchableOpacity>
                                    ))}
                                    {reason.length > 0 && !uniqueReasons.includes(reason) && (
                                        <TouchableOpacity onPress={() => selectReason(reason)} style={styles.dropdownItem}>
                                            <Text style={{color: isReceivable ? '#2e7d32' : '#c62828'}}>Add "{reason}"</Text>
                                        </TouchableOpacity>
                                    )}
                                </ScrollView>
                            </View>
                        )}
                    </View>
                </View>
            </View>
            
            <TouchableOpacity 
                style={[styles.addBtn, { backgroundColor: isReceivable ? '#1a1a1a' : '#1a1a1a' }]} 
                onPress={handleAdd}
            >
                <Text style={styles.addBtnText}>Add Entry</Text>
            </TouchableOpacity>
        </View>

        {/* History List */}
        <View style={styles.listContainer}>
            <Text style={styles.sectionTitle}>History</Text>
            {loading ? (
                <ActivityIndicator size="small" color="#999" />
            ) : (
                transactions.length === 0 ? (
                    <Text style={styles.emptyText}>No transactions yet.</Text>
                ) : (
                    transactions.map((item) => (
                        <View key={item.id}>
                            {renderTransaction({ item })}
                        </View>
                    ))
                )
            )}
        </View>
        
        {/* Spacer for bottom */}
        <View style={{height: 40}} />
      </ScrollView>

      {/* Repayment Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={repayModalVisible}
        onRequestClose={() => setRepayModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>
                    {isReceivable ? 'Deduct Received Amount' : 'Deduct Paid Amount'}
                </Text>
                <Text style={styles.modalSubtitle}>
                    This will subtract from the total pending amount.
                </Text>
                
                <TextInput
                    style={styles.modalInput}
                    placeholder="Enter Amount"
                    keyboardType="numeric"
                    value={repayAmount}
                    onChangeText={setRepayAmount}
                    autoFocus
                />
                
                <View style={styles.modalButtons}>
                    <TouchableOpacity onPress={() => setRepayModalVisible(false)} style={styles.cancelBtn}>
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleRepayment} style={[styles.saveBtn, { backgroundColor: isReceivable ? '#2e7d32' : '#c62828' }]}>
                        <Text style={styles.saveText}>Confirm Deduction</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
      </Modal>

    </View>
  )
}

export default PersonDetail

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  summaryContainer: {
      padding: 10,
      paddingTop: 40, // Status bar space
  },
  summaryCard: {
      borderRadius: 20,
      padding: 20,
      paddingBottom: 25,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 5,
  },
  navRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 15,
  },
  backBtn: {
      padding: 5,
  },
  personName: {
      fontSize: 18,
      fontWeight: 'bold',
      color: 'white',
  },
  summaryLabel: {
      color: 'rgba(255,255,255,0.9)',
      fontSize: 14,
      marginBottom: 5,
      fontWeight: '500',
  },
  summaryAmount: {
      color: 'white',
      fontSize: 42,
      fontWeight: 'bold',
      marginBottom: 20,
  },
  repayBtn: {
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 12,
      alignSelf: 'flex-start',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.4)',
  },
  repayBtnText: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 14,
  },
  scrollContent: {
      flex: 1,
  },
  sectionHeader: {
      paddingHorizontal: 20,
      marginBottom: 10,
      marginTop: 10,
  },
  sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
  },
  inputSection: {
    backgroundColor: 'white',
    marginHorizontal: 15,
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    marginBottom: 20,
    zIndex: 1000,
  },
  inputRow: {
      flexDirection: 'row',
      marginBottom: 20,
      zIndex: 2000,
  },
  inputWrapper: {
      flex: 1,
  },
  label: {
      fontSize: 12,
      color: '#666',
      marginBottom: 8,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
  },
  input: {
      borderBottomWidth: 1,
      borderBottomColor: '#ddd',
      paddingVertical: 8,
      fontSize: 16,
      color: '#333',
  },
  dropdown: {
      position: 'absolute',
      top: 50,
      left: 0,
      right: 0,
      backgroundColor: 'white',
      borderWidth: 1,
      borderColor: '#eee',
      borderRadius: 8,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
  },
  dropdownItem: {
      padding: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#f9f9f9',
  },
  addBtn: {
      backgroundColor: '#1a1a1a',
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
      elevation: 3,
  },
  addBtnText: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 16,
  },
  listContainer: {
      paddingHorizontal: 15,
  },
  taskCard: {
      backgroundColor: 'white',
      padding: 16,
      borderRadius: 16,
      marginBottom: 12,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      borderLeftWidth: 4,
      borderLeftColor: '#eee', // Default border
  },
  taskHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
  },
  taskBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
  },
  taskBadgeText: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 12,
  },
  taskTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: '#333',
      marginBottom: 8,
  },
  taskFooter: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
  },
  taskDate: {
      color: '#999',
      fontSize: 12,
  },
  emptyText: {
      textAlign: 'center',
      color: '#aaa',
      marginTop: 20,
      fontSize: 14,
  },
  // Modal Styles
  modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      padding: 20,
  },
  modalContent: {
      backgroundColor: 'white',
      borderRadius: 24,
      padding: 24,
      elevation: 10,
  },
  modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 8,
      color: '#333',
  },
  modalSubtitle: {
      fontSize: 14,
      color: '#666',
      marginBottom: 20,
  },
  modalInput: {
      borderWidth: 1,
      borderColor: '#ddd',
      borderRadius: 12,
      padding: 15,
      fontSize: 18,
      marginBottom: 25,
      color: '#333',
  },
  modalButtons: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 15,
  },
  cancelBtn: {
      padding: 12,
  },
  cancelText: {
      color: '#666',
      fontWeight: '600',
      fontSize: 16,
  },
  saveBtn: {
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 12,
  },
  saveText: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 16,
  }
})
