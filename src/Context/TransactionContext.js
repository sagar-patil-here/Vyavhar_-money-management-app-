import React, { createContext, useState, useContext, useEffect } from 'react';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

const TransactionContext = createContext();

export const useTransactions = () => useContext(TransactionContext);

export const TransactionProvider = ({ children }) => {
  const [persons, setPersons] = useState([]);
  const [uniqueReasons, setUniqueReasons] = useState(['Rent', 'Groceries', 'Salary', 'Loan']);
  const [user, setUser] = useState(null);

  // Listen for auth state
  useEffect(() => {
    const subscriber = auth().onAuthStateChanged((u) => {
      setUser(u);
      if (!u) setPersons([]); // Clear data on logout
    });
    return subscriber;
  }, []);

  // Listen for Persons list when user is logged in
  useEffect(() => {
    if (!user) return;

    const personsRef = firestore()
      .collection('users')
      .doc(user.uid)
      .collection('persons')
      .orderBy('updatedAt', 'desc'); // Sort by recent activity

    const unsubscribe = personsRef.onSnapshot(
      (snapshot) => {
        if (!snapshot) return;
        const list = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPersons(list);
      },
      (error) => {
        console.error("Error fetching persons:", error);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Fetch unique reasons once (or listen)
  useEffect(() => {
    if (!user) return;
    // Simple implementation: Just keep local reasons or fetch a meta doc
    // For now, we'll keep the static list + whatever we find in recent transactions 
    // (This part is complex to sync perfectly without a dedicated 'reasons' collection)
  }, [user]);

  const addPerson = async (name, type) => {
    if (!user) return;
    try {
      await firestore()
        .collection('users')
        .doc(user.uid)
        .collection('persons')
        .add({
          name,
          type, // 'receivable' or 'payable'
          total: 0,
          createdAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
    } catch (e) {
      console.error("Error adding person:", e);
    }
  };

  const addTransaction = async (personId, amount, reason) => {
    if (!user) return;
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount)) return;

    const personRef = firestore()
      .collection('users')
      .doc(user.uid)
      .collection('persons')
      .doc(personId);

    try {
      // 1. Add Transaction to subcollection
      await personRef.collection('transactions').add({
        amount: numAmount,
        reason,
        createdAt: firestore.FieldValue.serverTimestamp(),
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      });

      // 2. Update Person's Total and Timestamp
      // Determine increment or decrement? 
      // Actually, 'total' on person doc should just be the sum magnitude.
      // Whether it's + or - depends on person.type.
      // So we just increment the number.
      await personRef.update({
        total: firestore.FieldValue.increment(numAmount),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

      // 3. Update local reasons list if unique (optional, local only for session)
      if (reason && !uniqueReasons.includes(reason)) {
        setUniqueReasons(prev => [...prev, reason]);
      }

    } catch (e) {
      console.error("Error adding transaction:", e);
    }
  };

  const getPerson = (id) => persons.find(p => p.id === id);

  return (
    <TransactionContext.Provider value={{ 
      persons, 
      addPerson, 
      addTransaction, 
      getPerson,
      uniqueReasons
    }}>
      {children}
    </TransactionContext.Provider>
  );
};
