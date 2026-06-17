import React, { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AppContext } from '../context/AppContext';

export default function MesTickets() {
  const { theme, t } = useContext(AppContext);
  const estSombre = theme === 'sombre';

  return (
    <View style={[styles.container, { backgroundColor: estSombre ? '#0a0a0a' : '#f5f5f5' }]}>
      <Text style={[styles.text, { color: estSombre ? 'white' : '#333' }]}>{t('mesTickets')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 20 },
});