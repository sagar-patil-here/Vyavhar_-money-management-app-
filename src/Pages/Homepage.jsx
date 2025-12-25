import { StyleSheet, Text, View, TouchableOpacity, StatusBar, Dimensions, Modal, Animated, Linking } from 'react-native'
import React, { useState, useRef } from 'react'
import Receivable from './Receivable'
import Payable from './Payable'
import auth from '@react-native-firebase/auth'
import { GoogleSignin } from '@react-native-google-signin/google-signin'
import LinearGradient from 'react-native-linear-gradient'
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'

const { width } = Dimensions.get('window');
const SIDEBAR_WIDTH = width * 0.75;

const Homepage = ({ route, navigation }) => {
  const [activeTab, setActiveTab] = useState('receivable'); 
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;
  
  // Get user from params OR direct from firebase
  const currentUser = auth().currentUser;
  const paramUser = route.params?.result;
  
  let displayUser = 'Guest';
  let userEmail = '';
  let isGuest = true;

  if (currentUser) {
    if (currentUser.isAnonymous) {
      displayUser = 'Guest User';
      isGuest = true;
    } else {
      displayUser = currentUser.displayName || 'User';
      userEmail = currentUser.email;
      isGuest = false;
    }
  } else if (paramUser) {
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
    } catch (e) {
      // Handle logout error silently
    }
  }

  const toggleSidebar = (show) => {
      if (show) {
          setSidebarVisible(true);
          Animated.timing(slideAnim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
          }).start();
      } else {
          Animated.timing(slideAnim, {
              toValue: -SIDEBAR_WIDTH,
              duration: 300,
              useNativeDriver: true,
          }).start(() => {
              setSidebarVisible(false);
          });
      }
  }

  const openSuggestionPage = () => {
      toggleSidebar(false);
      navigation.navigate('Suggestion');
  }

  const openGithub = () => {
      Linking.openURL('https://github.com/sagar-patil-here');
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
          <TouchableOpacity onPress={() => toggleSidebar(true)}>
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
          </TouchableOpacity>
          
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

      {/* Sidebar Modal */}
      <Modal
        transparent={true}
        visible={sidebarVisible}
        onRequestClose={() => toggleSidebar(false)}
        animationType="none"
      >
        <View style={styles.modalOverlay}>
            <TouchableOpacity 
                style={styles.modalBackdrop} 
                activeOpacity={1} 
                onPress={() => toggleSidebar(false)} 
            />
            <Animated.View style={[styles.sidebar, { transform: [{ translateX: slideAnim }] }]}>
                {/* Sidebar Header */}
                <LinearGradient 
                    colors={['#4c669f', '#3b5998']} 
                    style={styles.sidebarHeader}
                >
                    <View style={styles.sidebarAvatar}>
                        <Text style={styles.sidebarInitials}>{displayUser.charAt(0).toUpperCase()}</Text>
                    </View>
                    <Text style={styles.sidebarName}>{displayUser}</Text>
                    <Text style={styles.sidebarEmail}>{userEmail || 'No email linked'}</Text>
                </LinearGradient>

                {/* Sidebar Menu */}
                <View style={styles.sidebarContent}>
                    
                    {/* Option 1: Suggestions (Navigates to Page) */}
                    <View style={styles.menuGroup}>
                        <TouchableOpacity 
                            style={styles.menuItem} 
                            onPress={openSuggestionPage}
                        >
                            <Icon name="message-draw" size={24} color="#333" />
                            <Text style={styles.menuText}>Any Suggestion?</Text>
                            <Icon name="chevron-right" size={20} color="#999" style={{marginLeft: 'auto'}} />
                        </TouchableOpacity>
                    </View>

                    {/* Option 2: Connect Developer */}
                    <TouchableOpacity style={styles.menuItem} onPress={openGithub}>
                        <Icon name="github" size={24} color="#333" />
                        <View style={{marginLeft: 15}}>
                            <Text style={styles.menuText}>Connect to Developer</Text>
                            
                        </View>
                        <Icon name="open-in-new" size={18} color="#999" style={{marginLeft: 'auto'}} />
                    </TouchableOpacity>

                </View>

                {/* Footer */}
                <View style={styles.sidebarFooter}>
                    <Text style={styles.footerVersion}>Version 1.0.0</Text>
                </View>
            </Animated.View>
        </View>
      </Modal>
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
  },
  
  // Sidebar Styles
  modalOverlay: {
      flex: 1,
      flexDirection: 'row',
  },
  modalBackdrop: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sidebar: {
      width: SIDEBAR_WIDTH,
      height: '100%',
      backgroundColor: 'white',
      elevation: 20,
      shadowColor: '#000',
      shadowOffset: { width: 5, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 10,
  },
  sidebarHeader: {
      padding: 20,
      paddingTop: 50,
      alignItems: 'center',
  },
  sidebarAvatar: {
      width: 70,
      height: 70,
      borderRadius: 35,
      backgroundColor: 'white',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 10,
  },
  sidebarInitials: {
      fontSize: 30,
      fontWeight: 'bold',
      color: '#3b5998',
  },
  sidebarName: {
      color: 'white',
      fontSize: 18,
      fontWeight: 'bold',
  },
  sidebarEmail: {
      color: '#dbeafe',
      fontSize: 12,
  },
  sidebarContent: {
      padding: 20,
  },
  menuGroup: {
      marginBottom: 20,
  },
  menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: '#f0f0f0',
  },
  menuText: {
      fontSize: 16,
      fontWeight: '500',
      color: '#333',
      marginLeft: 15,
  },
  menuSubText: {
      fontSize: 12,
      color: '#888',
  },
  sidebarFooter: {
      marginTop: 'auto',
      padding: 20,
      alignItems: 'center',
      borderTopWidth: 1,
      borderTopColor: '#f0f0f0',
  },
  footerVersion: {
      color: '#aaa',
      fontSize: 12,
  }
})
