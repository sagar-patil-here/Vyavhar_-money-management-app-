import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native'
import React, { useEffect, useState } from 'react'
import auth from '@react-native-firebase/auth'
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin'


const Login = ({ navigation }) => {

  const [loading, setLoading] = useState(false);
  
  // Custom Alert State
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ title: '', message: '' });

  const showAlert = (title, message) => {
    setAlertConfig({ title, message });
    setAlertVisible(true);
  };

  const hideAlert = () => {
    setAlertVisible(false);
  };

  useEffect(() => {
    // From android/app/google-services.json -> oauth_client -> client_type: 3
    GoogleSignin.configure({
      webClientId:
        '19518173314-n7i3hm9ossjcga30q459vg5sp55s19u4.apps.googleusercontent.com',
      // Helps ensure we can obtain idToken/refresh token when required
      offlineAccess: true,
      forceCodeForRefreshToken: true,
    })
  }, [])

  const handleGuestLogin = async () => {
    setLoading(true)
    try {
      await auth().signInAnonymously()
      navigation.navigate('Home', { result: 'Guest User' })
    } catch (e) {
      if (e?.code === 'auth/operation-not-allowed') {
        showAlert('Guest Login', 'Guest login is not enabled in Firebase Console.')
      } else {
        showAlert('Guest Login Failed', e?.message || 'Something went wrong.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    try {
      setLoading(true)
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true })
      // If a previous session is in a bad state, this often fixes missing token cases
      await GoogleSignin.signOut()

      const userInfo = await GoogleSignin.signIn()
      let idToken = userInfo?.idToken

      if (!idToken) {
        // Fallback: sometimes idToken isn't returned directly but is available via getTokens()
        const tokens = await GoogleSignin.getTokens()
        idToken = tokens?.idToken
      }

      if (!idToken) {
        showAlert(
          'Google Sign-In',
          'Could not get Google token.\n\nPlease ensure:\n- SHA-1 added in Firebase\n- Google sign-in enabled in Firebase Auth\nThen re-download google-services.json and rebuild.'
        )
        return
      }

      const googleCredential = auth.GoogleAuthProvider.credential(idToken)
      const userCredential = await auth().signInWithCredential(googleCredential)
      const nameOrEmail =
        userCredential?.user?.displayName ||
        userCredential?.user?.email ||
        'User'
      navigation.navigate('Home', { result: nameOrEmail })
    } catch (e) {
      if (e?.code === statusCodes.SIGN_IN_CANCELLED) {
        // user cancelled; no need to show an error
        return
      }
      if (e?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        showAlert('Google Sign-In', 'Google Play Services not available.')
        return
      }
      showAlert('Google Sign-In failed', e?.message || 'Please try again.')
    } finally {
      setLoading(false)
    }
  }


  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.headerText}>Welcome Back</Text>
        <Text style={styles.subHeaderText}>Sign in to continue</Text>

        <View style={styles.spacer} />

        <TouchableOpacity
          style={[styles.googleBtn, loading && styles.btnDisabled]}
          onPress={handleGoogleLogin}
          disabled={loading}
        >
          {/* Simple G icon representation or text */}
          <Text style={styles.googleBtnText}>
            {loading ? 'Connecting...' : 'Sign in with Google'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.guestBtn, loading && styles.btnDisabled]}
          onPress={handleGuestLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="black" />
          ) : (
            <Text style={styles.guestBtnText}>Continue as Guest</Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.footerText}>Secure Login System</Text>

      {/* Custom Modern Alert Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={alertVisible}
        onRequestClose={hideAlert}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>{alertConfig.title}</Text>
            <Text style={styles.modalText}>{alertConfig.message}</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={hideAlert}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  )
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: 'center',
  },
  contentContainer: {
    width: '100%',
    paddingHorizontal: 30,
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  spacer: {
    height: 50,
  },
  headerText: {
    color: "#1a1a1a",
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: 'center',
  },
  subHeaderText: {
    color: "#666",
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  googleBtn: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#DB4437", // Google Redish color
    alignItems: 'center',
    shadowColor: "#DB4437",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  googleBtnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  guestBtn: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  guestBtnText: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  footerText: {
    marginBottom: 40,
    color: '#999',
    fontSize: 12,
  },
  btnDisabled: {
    opacity: 0.7
  },
  
  // Modal Styles
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: 'rgba(0, 0, 0, 0.5)' // Semi-transparent background
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 24,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
    width: '85%'
  },
  modalTitle: {
    marginBottom: 15,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "bold",
    color: '#1a1a1a'
  },
  modalText: {
    marginBottom: 24,
    textAlign: "center",
    fontSize: 16,
    color: '#555',
    lineHeight: 22
  },
  modalButton: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 30,
    elevation: 2,
    backgroundColor: "#1a1a1a",
    minWidth: 120,
    alignItems: 'center'
  },
  modalButtonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 16
  }
})


export default Login

