import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Keyboard, TouchableWithoutFeedback, Alert } from 'react-native'
import React, { useState } from 'react'
import LinearGradient from 'react-native-linear-gradient'
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'

// EMAILJS CONFIGURATION
// Replace these with your actual keys from EmailJS Dashboard
const EMAILJS_SERVICE_ID = 'service_6kaxb2b';
const EMAILJS_TEMPLATE_ID = 'template_1bopj8x';
const EMAILJS_PUBLIC_KEY = 'kG1m5du35DykhjB06';

const Suggestion = ({ navigation }) => {
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!feedback.trim()) return;
    
    Keyboard.dismiss();
    setLoading(true);

    try {
        const data = {
            service_id: EMAILJS_SERVICE_ID,
            template_id: EMAILJS_TEMPLATE_ID,
            user_id: EMAILJS_PUBLIC_KEY,
            template_params: {
                message: feedback,
                from_name: 'App User', // You can pass user details if available
                app_name: 'Money Manager'
            }
        };

        const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            setLoading(false);
            setSent(true);
        } else {
            const errorText = await response.text();
            throw new Error(errorText || 'Failed to send email');
        }

    } catch (error) {
        setLoading(false);
        Alert.alert(
            "Sending Failed", 
            "Please check your internet connection or try again later."
        );
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
        {/* Header */}
        <LinearGradient 
            colors={['#4c669f', '#3b5998']} 
            style={styles.header}
        >
            <View style={styles.navRow}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Icon name="arrow-left" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Suggestions</Text>
                <View style={{width: 28}} /> 
            </View>
            <Text style={styles.headerSubtitle}>
                We'd love to hear your thoughts on how we can improve.
            </Text>
        </LinearGradient>

        <View style={styles.content}>
            {sent ? (
                <View style={styles.successContainer}>
                    <View style={styles.iconCircle}>
                        <Icon name="check" size={50} color="white" />
                    </View>
                    <Text style={styles.successTitle}>Thank You!</Text>
                    <Text style={styles.successText}>
                        Your suggestion has been received. We appreciate your feedback.
                    </Text>
                    <TouchableOpacity 
                        style={styles.homeBtn} 
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.homeBtnText}>Back to Home</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.formCard}>
                    <Text style={styles.label}>Your Message</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Type your suggestion here..."
                        placeholderTextColor={'gray'}
                        multiline
                        numberOfLines={6}
                        textAlignVertical="top"
                        value={feedback}
                        onChangeText={setFeedback}
                    />
                    
                    <TouchableOpacity 
                        style={[styles.submitBtn, !feedback.trim() && styles.disabledBtn]} 
                        onPress={handleSubmit}
                        disabled={!feedback.trim() || loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.submitBtnText}>Submit Suggestion</Text>
                        )}
                    </TouchableOpacity>
                </View>
            )}
        </View>
        </View>
    </TouchableWithoutFeedback>
  )
}

export default Suggestion

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f5',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  navRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 15,
  },
  headerTitle: {
      fontSize: 22,
      fontWeight: 'bold',
      color: 'white',
  },
  headerSubtitle: {
      color: '#dbeafe',
      fontSize: 16,
      textAlign: 'center',
      lineHeight: 24,
  },
  content: {
      flex: 1,
      padding: 20,
      marginTop: -30,
  },
  formCard: {
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 20,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 5,
  },
  label: {
      fontSize: 14,
      fontWeight: '600',
      color: '#333',
      marginBottom: 10,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
  },
  input: {
      backgroundColor: '#f9f9f9',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#eee',
      padding: 15,
      fontSize: 16,
      color: '#333',
      minHeight: 150,
      marginBottom: 20,
  },
  submitBtn: {
      backgroundColor: '#3b5998',
      paddingVertical: 15,
      borderRadius: 12,
      alignItems: 'center',
      elevation: 2,
  },
  disabledBtn: {
      backgroundColor: '#a0aec0',
      elevation: 0,
  },
  submitBtnText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
  },
  successContainer: {
      alignItems: 'center',
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 30,
      elevation: 5,
  },
  iconCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: '#4caf50',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
      elevation: 5,
  },
  successTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#333',
      marginBottom: 10,
  },
  successText: {
      textAlign: 'center',
      color: '#666',
      fontSize: 16,
      marginBottom: 30,
      lineHeight: 22,
  },
  homeBtn: {
      borderWidth: 1,
      borderColor: '#3b5998',
      paddingVertical: 12,
      paddingHorizontal: 30,
      borderRadius: 25,
  },
  homeBtnText: {
      color: '#3b5998',
      fontWeight: '600',
      fontSize: 16,
  }
})
