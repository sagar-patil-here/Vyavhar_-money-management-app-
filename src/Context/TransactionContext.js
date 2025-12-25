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
      if (!u) setPersons([]); 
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
      .orderBy('updatedAt', 'desc'); 

    const unsubscribe = personsRef.onSnapshot(
      (snapshot) => {
        if (!snapshot) return;
        const list = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPersons(list);
      },
      () => {
        // Handle error silently
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Fetch unique reasons once (or listen)
  useEffect(() => {
    if (!user) return;
  }, [user]);

  const addPerson = async (name, type) => {
    if (!user) return;
    
    // Check for duplicates within the SAME TYPE (case-insensitive)
    const duplicate = persons.find(p => 
        p.type === type && 
        p.name.toLowerCase() === name.trim().toLowerCase()
    );
    
    if (duplicate) {
        throw new Error(`Person "${name}" already exists in ${type} list.`);
    }

    try {
      await firestore()
        .collection('users')
        .doc(user.uid)
        .collection('persons')
        .add({
          name: name.trim(),
          type, 
          total: 0,
          createdAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
    } catch (e) {
      throw e; 
    }
  };

  const deletePerson = async (personId) => {
    if (!user) return;
    try {
        await firestore()
            .collection('users')
            .doc(user.uid)
            .collection('persons')
            .doc(personId)
            .delete();
    } catch (e) {
        // Handle error silently
    }
  };

  const renamePerson = async (personId, newName) => {
    if (!user) return;
    
    const personToRename = persons.find(p => p.id === personId);
    if (!personToRename) return;

    const duplicate = persons.find(p => 
        p.type === personToRename.type && 
        p.name.toLowerCase() === newName.trim().toLowerCase() && 
        p.id !== personId
    );

    if (duplicate) {
        throw new Error(`Person "${newName}" already exists in ${personToRename.type} list.`);
    }

    try {
        await firestore()
            .collection('users')
            .doc(user.uid)
            .collection('persons')
            .doc(personId)
            .update({
                name: newName.trim(),
                updatedAt: firestore.FieldValue.serverTimestamp()
            });
    } catch (e) {
        throw e;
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
      // Check current total before allowing deduction
      if (numAmount < 0) {
          const personDoc = await personRef.get();
          const currentTotal = personDoc.data().total || 0;
          
          if (currentTotal + numAmount < 0) {
              throw new Error(`Repayment cannot exceed current total (₹${currentTotal}).`);
          }
      }

      await personRef.collection('transactions').add({
        amount: numAmount,
        reason,
        createdAt: firestore.FieldValue.serverTimestamp(),
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      });

      await personRef.update({
        total: firestore.FieldValue.increment(numAmount),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

      if (reason && !uniqueReasons.includes(reason)) {
        setUniqueReasons(prev => [...prev, reason]);
      }

    } catch (e) {
      throw e; 
    }
  };

  const deleteTransaction = async (personId, transactionId, amount) => {
      if (!user) return;
      const numAmount = parseFloat(amount);
      
      const personRef = firestore()
        .collection('users')
        .doc(user.uid)
        .collection('persons')
        .doc(personId);

      try {
          if (numAmount > 0) {
              const personDoc = await personRef.get();
              const currentTotal = personDoc.data().total || 0;
              
              if (currentTotal - numAmount < 0) {
                  throw new Error(`Deleting this entry would result in negative total.`);
              }
          }

          await personRef.collection('transactions').doc(transactionId).delete();

          await personRef.update({
              total: firestore.FieldValue.increment(-numAmount)
          });

      } catch (e) {
          throw e;
      }
  }

  const getPerson = (id) => persons.find(p => p.id === id);

  return (
    <TransactionContext.Provider value={{ 
      persons, 
      addPerson, 
      deletePerson, 
      renamePerson,
      addTransaction, 
      deleteTransaction,
      getPerson,
      uniqueReasons
    }}>
      {children}
    </TransactionContext.Provider>
  );
};
