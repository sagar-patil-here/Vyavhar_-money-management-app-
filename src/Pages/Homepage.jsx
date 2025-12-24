import { StyleSheet, Text, View, TouchableOpacity, StatusBar, Dimensions } from 'react-native'
import React, { useState, useEffect } from 'react'
import Receivable from './Receivable'
import Payable from './Payable'
import auth from '@react-native-firebase/auth'
import { GoogleSignin } from '@react-native-google-signin/google-signin'
import LinearGradient from 'react-native-linear-gradient'
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'

const { width } = Dimensions.get('window');

const Homepage = ({ route, navigation }) => {
  const [activeTab, setActiveTab] = useState('receivable'); // 'receivable' | 'payable'
  
  // Get user from params OR direct from firebase (for auto-login persistence)
  const currentUser = auth().currentUser;
  const paramUser = route.params?.result;
  
  let displayUser = 'Guest';
  let isGuest = true;

  if (currentUser) {
    if (currentUser.isAnonymous) {
      displayUser = 'Guest User';
      isGuest = true;
    } else {
      displayUser = currentUser.displayName || currentUser.email || 'User';
      isGuest = false;
    }
  } else if (paramUser) {
    // Fallback if auth state is slightly delayed but params exist (unlikely with new App.tsx flow)
    displayUser = paramUser;
    isGuest = paramUser === 'Guest User';
  }

  const handleLogout = async () => {
    try {
      if (!isGuest) {
        try {
          await GoogleSignin.signOut();
        } catch (e) {
          // Ignore
        }
      }
      await auth().signOut(); 
      // App.tsx listener will handle navigation to Login
    } catch (e) {
      console.log('Logout Error:', e);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4c669f" />
      
      {/* Modern Gradient Header */}
      <LinearGradient 
        colors={['#4c669f', '#3b5998', '#192f6a']} 
        style={styles.headerGradient}
        start={{x: 0, y: 0}} end={{x: 1, y: 1}}
      >
        <View style={styles.headerContent}>
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <Icon name="account" size={30} color="#4c669f" />
            </View>
            <View>
              <Text style={styles.greeting}>Welcome back,</Text>
              <Text style={styles.username}>
                {displayUser.includes('@') ? displayUser.split('@')[0] : displayUser}
              </Text>
            </View>
          </View>
          
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Icon name="logout" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Tab Switcher inside Header */}
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'receivable' && styles.activeTab]} 
            onPress={() => setActiveTab('receivable')}
          >
            <Icon 
              name="arrow-down-circle" 
              size={20} 
              color={activeTab === 'receivable' ? '#2e7d32' : '#b0c4de'} 
            />
            <Text style={[styles.tabText, activeTab === 'receivable' && styles.activeTabText]}>
              Receivable
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'payable' && styles.activeTab]} 
            onPress={() => setActiveTab('payable')}
          >
             <Icon 
              name="arrow-up-circle" 
              size={20} 
              color={activeTab === 'payable' ? '#c62828' : '#b0c4de'} 
            />
            <Text style={[styles.tabText, activeTab === 'payable' && styles.activeTabText]}>
              Payable
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Content Area */}
      <View style={styles.contentContainer}>
        {activeTab === 'receivable' ? <Receivable /> : <Payable />}
      </View>
    </View>
  )
}

export default Homepage

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f2f5",
  },
  headerGradient: {
    paddingTop: 50, // For Status Bar
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 10,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    elevation: 5,
  },
  greeting: {
    color: '#dbeafe',
    fontSize: 14,
  },
  username: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  logoutBtn: {
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 15,
    padding: 5,
    marginTop: 10,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    gap: 8,
  },
  activeTab: {
    backgroundColor: 'white',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#dbeafe',
  },
  activeTabText: {
    color: '#1e293b',
  },
  contentContainer: {
    flex: 1,
    marginTop: -20, // Overlap effect
    marginHorizontal: 10,
  }
})
