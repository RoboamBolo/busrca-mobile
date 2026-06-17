import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from '../services/api';

export default function Connexion({ navigation }) {
  const [telephone, setTelephone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLocalLoading, setIsLocalLoading] = useState(false);

  const handleConnexion = async () => {
    if (!telephone || !password) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    setIsLocalLoading(true);
    try {
      const response = await auth.login({ telephone, password });
      
      if (response.data && response.data.user) {
        // Sauvegarder le token et les infos de l'utilisateur
        await AsyncStorage.setItem('@auth_token', response.data.token);
        await AsyncStorage.setItem('@user', JSON.stringify(response.data.user));
        
        // Rediriger vers l'accueil principal
        navigation.navigate('MainApp');
      } else {
        alert('Une erreur est survenue lors de la connexion.');
      }
    } catch (error) {
      alert('Téléphone ou mot de passe incorrect');
    } finally {
      setIsLocalLoading(false);
    }
  };

  if (isLocalLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0d47a1" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>🚍</Text>
          <Text style={styles.title}>BusRCA</Text>
          <Text style={styles.subtitle}>Réservation de tickets de bus</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Téléphone Mobile Money</Text>
          <TextInput
            style={styles.input}
            placeholder="692345678"
            keyboardType="phone-pad"
            value={telephone}
            onChangeText={setTelephone}
            maxLength={9}
          />

          <Text style={styles.label}>Mot de passe</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="••••••"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity 
              style={styles.eyeBtn}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.connexionBtn} onPress={handleConnexion}>
            <Text style={styles.connexionBtnText}>Se connecter</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.inscriptionLink}
            onPress={() => navigation.navigate('Inscription')}
          >
            <Text style={styles.inscriptionText}>
              Pas encore de compte ? <Text style={styles.inscriptionBold}>Créer un compte</Text>
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.demoContainer}>
          <Text style={styles.demoTitle}>🔐 Compte de démonstration</Text>
          <Text style={styles.demoText}>Téléphone: 692345678</Text>
          <Text style={styles.demoText}>Mot de passe: 1234</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0d47a1',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  form: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  passwordContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeBtn: {
    position: 'absolute',
    right: 15,
    height: '100%',
    justifyContent: 'center',
  },
  eyeIcon: {
    fontSize: 18,
  },
  connexionBtn: {
    backgroundColor: '#0d47a1',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  connexionBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  inscriptionLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  inscriptionText: {
    color: '#666',
  },
  inscriptionBold: {
    color: '#0d47a1',
    fontWeight: 'bold',
  },
  demoContainer: {
    marginTop: 30,
    backgroundColor: '#e8f5e9',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
  },
  demoTitle: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  demoText: {
    fontSize: 12,
    color: '#555',
  },
});