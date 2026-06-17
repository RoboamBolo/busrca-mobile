import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_KEY = '@BusRCA:user';

export const saveUser = async (user) => {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    return true;
  } catch (error) {
    console.log('Erreur sauvegarde user:', error);
    return false;
  }
};

export const getUser = async () => {
  try {
    const userStr = await AsyncStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.log('Erreur récupération user:', error);
    return null;
  }
};

export const clearUser = async () => {
  try {
    await AsyncStorage.removeItem(USER_KEY);
    return true;
  } catch (error) {
    console.log('Erreur suppression user:', error);
    return false;
  }
};

export const isAuthenticated = async () => {
  const user = await getUser();
  return user !== null;
};