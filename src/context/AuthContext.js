import React, { createContext, useState, useContext, useEffect } from 'react';
import { Alert } from 'react-native';

const AuthContext = createContext();

// Base de données simulée (persiste en mémoire)
let usersDatabase = [];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simuler un chargement
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  }, []);

  const inscription = async (nom, telephone, password) => {
    try {
      // Vérifier si l'utilisateur existe déjà
      const existingUser = usersDatabase.find(u => u.telephone === telephone);
      if (existingUser) {
        Alert.alert('Erreur', 'Ce numéro de téléphone est déjà utilisé');
        return false;
      }

      // Créer le nouvel utilisateur
      const newUser = {
        id: Date.now().toString(),
        nom,
        telephone,
        password,
        dateInscription: new Date().toISOString()
      };
      
      usersDatabase.push(newUser);
      console.log('✅ Utilisateur créé:', newUser.nom, newUser.telephone);
      console.log('📋 Base utilisateurs:', usersDatabase.length, 'compte(s)');
      
      Alert.alert('Succès', 'Compte créé avec succès ! Veuillez vous connecter.');
      return true;
    } catch (error) {
      console.log('Erreur inscription:', error);
      Alert.alert('Erreur', 'Impossible de créer le compte');
      return false;
    }
  };

  const connexion = async (telephone, password) => {
    try {
      console.log('🔐 Tentative connexion:', telephone);
      console.log('📋 Base actuelle:', usersDatabase.map(u => u.telephone));
      
      // Compte de démonstration
      if (telephone === "692345678" && password === "1234") {
        const testUser = {
          id: "1",
          nom: "Jean Test",
          telephone: "692345678",
          dateInscription: new Date().toISOString()
        };
        setUser(testUser);
        Alert.alert('Succès', 'Connexion réussie !');
        return true;
      }
      
      // Chercher l'utilisateur dans la base
      const foundUser = usersDatabase.find(u => u.telephone === telephone && u.password === password);
      
      if (foundUser) {
        console.log('✅ Utilisateur trouvé:', foundUser.nom);
        setUser(foundUser);
        Alert.alert('Succès', `Bienvenue ${foundUser.nom} !`);
        return true;
      }
      
      console.log('❌ Utilisateur non trouvé');
      Alert.alert('Erreur', 'Téléphone ou mot de passe incorrect');
      return false;
    } catch (error) {
      console.log('Erreur connexion:', error);
      Alert.alert('Erreur', 'Impossible de se connecter');
      return false;
    }
  };

  const deconnexion = async () => {
    setUser(null);
    Alert.alert('Déconnexion', 'Vous êtes déconnecté');
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      inscription,
      connexion,
      deconnexion
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);