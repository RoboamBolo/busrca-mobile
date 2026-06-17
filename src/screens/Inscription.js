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
import { auth } from '../services/api';

export default function Inscription({ navigation }) {
  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLocalLoading, setIsLocalLoading] = useState(false);

  const handleInscription = async () => {
    if (!nom || !telephone || !password || !confirmPassword) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    if (password !== confirmPassword) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }

    if (telephone.length !== 9) {
      alert('Le numéro de téléphone doit contenir 9 chiffres');
      return;
    }

    setIsLocalLoading(true);
    try {
      await auth.register({ nom, telephone, password });
      alert('Compte créé avec succès ! Connectez-vous.');
      navigation.navigate('Connexion');
    } catch (error) {
      alert("Erreur lors de l'inscription");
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
          <Text style={styles.subtitle}>Créez votre compte</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Nom complet</Text>
          <TextInput
            style={styles.input}
            placeholder="Jean Dupont"
            value={nom}
            onChangeText={setNom}
          />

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
          <TextInput
            style={styles.input}
            placeholder="••••••"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />

          <Text style={styles.label}>Confirmer le mot de passe</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••"
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <TouchableOpacity 
            style={styles.showPasswordBtn}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Text style={styles.showPasswordText}>
              {showPassword ? '🙈 Cacher' : '👁️ Afficher'} les mots de passe
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.inscriptionBtn} onPress={handleInscription}>
            <Text style={styles.inscriptionBtnText}>Créer mon compte</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.connexionLink}
            onPress={() => navigation.navigate('Connexion')}
          >
            <Text style={styles.connexionText}>
              Déjà un compte ? <Text style={styles.connexionBold}>Se connecter</Text>
            </Text>
          </TouchableOpacity>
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
    marginBottom: 30,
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
  showPasswordBtn: {
    marginTop: 15,
    alignItems: 'center',
  },
  showPasswordText: {
    color: '#0d47a1',
    fontSize: 14,
    fontWeight: '500',
  },
  inscriptionBtn: {
    backgroundColor: '#0d47a1',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  inscriptionBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  connexionLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  connexionText: {
    color: '#666',
  },
  connexionBold: {
    color: '#0d47a1',
    fontWeight: 'bold',
  },
});