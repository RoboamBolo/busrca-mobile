import AsyncStorage from '@react-native-async-storage/async-storage';

export const cache = {
  set: async (key, data) => {
    try {
      await AsyncStorage.setItem(`@cache_${key}`, JSON.stringify(data));
    } catch (error) {
      console.log('Cache error:', error);
    }
  },
  
  get: async (key) => {
    try {
      const data = await AsyncStorage.getItem(`@cache_${key}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.log('Cache error:', error);
      return null;
    }
  },
  
  clear: async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('@cache_'));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.log('Cache clear error:', error);
    }
  }
};
