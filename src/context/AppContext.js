import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { traductions } from '../utils/traductions';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState('clair'); // 'clair' ou 'sombre'
  const [langue, setLangue] = useState('fr'); // 'fr' ou 'sg'
  const [user, setUser] = useState({ nom: "Jean", connecte: false });

  useEffect(() => {
    chargerPreferences();
  }, []);

  const chargerPreferences = async () => {
    try {
      const themeSauvegarde = await AsyncStorage.getItem('theme');
      const langueSauvegarde = await AsyncStorage.getItem('langue');
      if (themeSauvegarde) setTheme(themeSauvegarde);
      if (langueSauvegarde) setLangue(langueSauvegarde);
    } catch (error) {
      console.log('Erreur chargement préférences');
    }
  };

  const changerTheme = async (nouveauTheme) => {
    setTheme(nouveauTheme);
    await AsyncStorage.setItem('theme', nouveauTheme);
  };

  const changerLangue = async (nouvelleLangue) => {
    setLangue(nouvelleLangue);
    await AsyncStorage.setItem('langue', nouvelleLangue);
  };

  const t = (cle) => traductions[langue][cle] || cle;

  return (
    <AppContext.Provider value={{
      theme, langue, user,
      changerTheme, changerLangue, t
    }}>
      {children}
    </AppContext.Provider>
  );
};