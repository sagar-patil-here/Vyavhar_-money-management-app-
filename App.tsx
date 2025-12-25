import { StyleSheet, View, ActivityIndicator } from 'react-native';
import React, { useState, useEffect } from 'react';
import Login from './src/Pages/Login.jsx';
import { createStackNavigator } from '@react-navigation/stack';
import Homepage from './src/Pages/Homepage.jsx'
import PersonDetail from './src/Pages/PersonDetail.jsx';
import Suggestion from './src/Pages/Suggestion.jsx';
import { NavigationContainer } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import { TransactionProvider } from './src/Context/TransactionContext';

const Stack = createStackNavigator();

const App = () => {
  // Set an initializing state whilst Firebase connects
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState();

  // Handle user state changes
  function onAuthStateChanged(user) {
    setUser(user);
    if (initializing) setInitializing(false);
  }

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(onAuthStateChanged);
    return subscriber; // unsubscribe on unmount
  }, []);

  if (initializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4c669f" />
      </View>
    );
  }

  return (
    <TransactionProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!user ? (
            <Stack.Screen name="Login" component={Login} />
          ) : (
            <>
              <Stack.Screen 
                name="Home" 
                component={Homepage} 
                initialParams={{ result: user.displayName || user.email || 'User' }}
              />
              <Stack.Screen name="PersonDetail" component={PersonDetail} />
              <Stack.Screen name="Suggestion" component={Suggestion} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </TransactionProvider>
  )
};

export default App;

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white'
  }
});
