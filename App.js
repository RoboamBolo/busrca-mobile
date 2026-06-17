import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MainApp from './src/screens/MainApp';
import ResultatsRecherche from './src/screens/ResultatsRecherche';
import SelectionSiege from './src/screens/SelectionSiege';
import Paiement from './src/screens/Paiement';
import Confirmation from './src/screens/Confirmation';

const Stack = createNativeStackNavigator();
const STORAGE_KEY = '@BusRCA_users';
const CURRENT_USER_KEY = '@BusRCA_currentUser';

const normaliserTelephone = (num) => {
  let clean = num.toString().trim();
  if (clean.startsWith('0')) {
    clean = clean.substring(1);
  }
  return clean;
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [telephone, setTelephone] = useState('');
  const [password, setPassword] = useState('');
  const [nom, setNom] = useState('');
  const [isInscription, setIsInscription] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const savedUser = await AsyncStorage.getItem(CURRENT_USER_KEY);
      if (savedUser) {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        setIsLoggedIn(true);
      }
    } catch (error) {
      console.log('Erreur chargement session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveCurrentUser = async (user) => {
    try {
      await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.log('Erreur sauvegarde session:', error);
    }
  };

  const clearCurrentUser = async () => {
    try {
      await AsyncStorage.removeItem(CURRENT_USER_KEY);
    } catch (error) {
      console.log('Erreur effacement session:', error);
    }
  };

  const handleInscription = async () => {
    if (!nom || !telephone || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    const telephoneNormalise = normaliserTelephone(telephone);
    
    if (telephoneNormalise.length !== 8) {
      Alert.alert('Erreur', 'Le numéro doit contenir 8 chiffres (ex: 72328155)');
      return;
    }

    const savedUsers = await AsyncStorage.getItem(STORAGE_KEY);
    let users = savedUsers ? JSON.parse(savedUsers) : [];

    const existe = users.find(u => u.telephone === telephoneNormalise);
    if (existe) {
      Alert.alert('Erreur', 'Ce numéro est déjà utilisé');
      return;
    }

    const newUser = {
      id: Date.now().toString(),
      nom,
      telephone: telephoneNormalise,
      password,
      dateInscription: new Date().toISOString()
    };
    
    users.push(newUser);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    
    Alert.alert('Succès', 'Compte créé avec succès ! Connectez-vous.');
    setIsInscription(false);
    setNom('');
    setPassword('');
    setTelephone('');
  };

  const handleConnexion = async () => {
    if (!telephone || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    setIsLoading(true);

    try {
      const telephoneNormalise = normaliserTelephone(telephone);
      const savedUsers = await AsyncStorage.getItem(STORAGE_KEY);
      let users = savedUsers ? JSON.parse(savedUsers) : [];
      
      const user = users.find(u => u.telephone === telephoneNormalise && u.password === password);
      
      if (telephoneNormalise === "72328155" && password === "1234") {
        const demoUser = { id: "1", nom: "Jean Test", telephone: "72328155" };
        setCurrentUser(demoUser);
        await saveCurrentUser(demoUser);
        setIsLoggedIn(true);
        setIsLoading(false);
        return;
      }
      
      if (user) {
        setCurrentUser(user);
        await saveCurrentUser(user);
        setIsLoggedIn(true);
        Alert.alert('Succès', `Bienvenue ${user.nom} !`);
      } else {
        Alert.alert('Erreur', 'Téléphone ou mot de passe incorrect');
      }
    } catch (error) {
      console.log('Erreur:', error);
      Alert.alert('Erreur', 'Impossible de se connecter');
    }
    
    setIsLoading(false);
  };

  const handleLogout = async () => {
    await clearCurrentUser();
    setIsLoggedIn(false);
    setCurrentUser(null);
    setTelephone('');
    setPassword('');
    Alert.alert('Déconnexion', 'Vous êtes déconnecté');
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0d47a1" />
        <Text style={{ marginTop: 10 }}>Chargement...</Text>
      </View>
    );
  }

  if (isLoggedIn) {
    return (
      <NavigationContainer>
        <Stack.Navigator initialRouteName="MainApp">
          <Stack.Screen 
            name="MainApp" 
            options={{ headerShown: false }}
          >
            {(props) => <MainApp {...props} user={currentUser} onLogout={handleLogout} />}
          </Stack.Screen>
          
          <Stack.Screen 
            name="ResultatsRecherche" 
            component={ResultatsRecherche}
            options={{ 
              title: 'Résultats de recherche',
              headerStyle: {
                backgroundColor: '#0d47a1',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          />
          
          <Stack.Screen 
            name="SelectionSiege" 
            component={SelectionSiege}
            options={{ 
              title: 'Choisissez vos sièges',
              headerStyle: {
                backgroundColor: '#0d47a1',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          />
          
          <Stack.Screen 
            name="Paiement" 
            component={Paiement}
            options={{ 
              title: 'Paiement',
              headerStyle: {
                backgroundColor: '#0d47a1',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          />
          
          <Stack.Screen 
            name="Confirmation" 
            component={Confirmation}
            options={{ 
              title: 'Ticket confirmé',
              headerStyle: {
                backgroundColor: '#28a745',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🚍</Text>
      <Text style={styles.title}>BusRCA</Text>
      <Text style={styles.subtitle}>Réservation de tickets de bus</Text>

      <View style={styles.form}>
        {isInscription && (
          <TextInput
            style={styles.input}
            placeholder="Nom complet"
            value={nom}
            onChangeText={setNom}
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="Téléphone (ex: 072328155 ou 72328155)"
          keyboardType="phone-pad"
          value={telephone}
          onChangeText={setTelephone}
          maxLength={9}
        />

        <TextInput
          style={styles.input}
          placeholder="Mot de passe"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {isInscription ? (
          <TouchableOpacity style={styles.button} onPress={handleInscription}>
            <Text style={styles.buttonText}>📝 Créer mon compte</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleConnexion}>
            <Text style={styles.buttonText}>🔐 Se connecter</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity onPress={() => {
          setIsInscription(!isInscription);
          setNom('');
          setPassword('');
          setTelephone('');
        }}>
          <Text style={styles.link}>
            {isInscription ? '◀ Retour à la connexion' : '📝 Pas de compte ? Créer un compte'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.demoBox}>
        <Text style={styles.demoTitle}>🔐 Compte de démonstration</Text>
        <Text style={styles.demoText}>Téléphone: 72328155 (ou 072328155)</Text>
        <Text style={styles.demoText}>Mot de passe: 1234</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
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
    marginBottom: 30,
  },
  form: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#0d47a1',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    marginTop: 15,
    textAlign: 'center',
    color: '#0d47a1',
  },
  demoBox: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#e8f5e9',
    borderRadius: 10,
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