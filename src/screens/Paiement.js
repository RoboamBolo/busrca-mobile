import { reservations, paiements } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert
} from 'react-native';
import { AppContext } from '../context/AppContext';

export default function Paiement({ route, navigation }) {
  const { theme } = useContext(AppContext);
  const { trajet, passagers, sieges } = route.params;
  
  const estSombre = theme === 'sombre';
  const styles = getStyles(estSombre);

  const [modePaiement, setModePaiement] = useState(null);
  const [numeroMobile, setNumeroMobile] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const formatPrix = (prix) => {
    return prix.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
  };

  const total = trajet.prix * passagers;

  const handlePaiement = async () => {
    if (!modePaiement) {
      Alert.alert('Erreur', 'Veuillez choisir un mode de paiement');
      return;
    }

    if (modePaiement !== 'cash' && (!numeroMobile || numeroMobile.length !== 8)) {
      Alert.alert('Erreur', 'Veuillez entrer un numéro de téléphone valide (8 chiffres)');
      return;
    }

    setIsLoading(true);
    
    try {
      // Récupérer l'utilisateur connecté
      const userStr = await AsyncStorage.getItem('@user');
      const user = userStr ? JSON.parse(userStr) : null;
      
      if (!user) {
        Alert.alert('Erreur', 'Veuillez vous connecter');
        setIsLoading(false);
        return;
      }
      
      // Créer la réservation
      const reservationData = {
        trajet_id: trajet.id,
        siege: sieges.join(','),
        passagers: passagers,
        total: total
      };
      
      const reservationResponse = await reservations.create(reservationData);
      const reservation = reservationResponse.data.reservation;
      
      // Créer le paiement
      await paiements.create({
        reservation_id: reservation.id,
        montant: total,
        methode: modePaiement
      });
      
      // Générer le ticket
      const ticket = {
        id: reservation.code_reservation || 'TKT-' + Date.now(),
        trajet: trajet,
        passagers: passagers,
        sieges: sieges,
        dateReservation: new Date().toISOString(),
        total: total,
        modePaiement: modePaiement
      };
      
      navigation.navigate('Confirmation', { ticket });
    } catch (error) {
      Alert.alert('Erreur', "Impossible d'effectuer la réservation");
    } finally {
      setIsLoading(false);
    }
  };

  const paiementOptions = [
    { key: 'orange', label: 'Orange Money', icon: '🟠', color: '#ff6600' },
    { key: 'moov', label: 'Moov Money', icon: '🔵', color: '#0066cc' },
    { key: 'cash', label: 'Paiement en agence', icon: '🏦', color: '#28a745' }
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: estSombre ? '#121212' : '#f5f5f5' }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>💳 Paiement</Text>
        <Text style={styles.headerSubtitle}>{trajet.compagnie} • {trajet.depart} → {trajet.destination}</Text>
      </View>

      <View style={styles.resumeCard}>
        <Text style={styles.resumeTitle}>📋 Récapitulatif</Text>
        <View style={styles.resumeRow}>
          <Text style={styles.resumeLabel}>Trajet</Text>
          <Text style={styles.resumeValue}>{trajet.depart} → {trajet.destination}</Text>
        </View>
        <View style={styles.resumeRow}>
          <Text style={styles.resumeLabel}>Date & Heure</Text>
          <Text style={styles.resumeValue}>{trajet.date} • {trajet.heure}</Text>
        </View>
        <View style={styles.resumeRow}>
          <Text style={styles.resumeLabel}>Passagers</Text>
          <Text style={styles.resumeValue}>{passagers}</Text>
        </View>
        <View style={styles.resumeRow}>
          <Text style={styles.resumeLabel}>Sièges</Text>
          <Text style={styles.resumeValue}>{sieges.join(', ')}</Text>
        </View>
        <View style={styles.resumeRow}>
          <Text style={styles.resumeLabel}>Prix unitaire</Text>
          <Text style={styles.resumeValue}>{formatPrix(trajet.prix)}</Text>
        </View>
        <View style={[styles.resumeRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatPrix(total)}</Text>
        </View>
      </View>

      <View style={styles.paiementSection}>
        <Text style={styles.sectionTitle}>💰 Choisissez votre mode de paiement</Text>
        
        {paiementOptions.map(option => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.paiementOption,
              modePaiement === option.key && styles.paiementOptionActive,
              { borderColor: option.color }
            ]}
            onPress={() => setModePaiement(option.key)}
          >
            <Text style={styles.paiementIcon}>{option.icon}</Text>
            <View style={styles.paiementInfo}>
              <Text style={styles.paiementLabel}>{option.label}</Text>
              {option.key !== 'cash' && (
                <Text style={styles.paiementDesc}>Paiement sécurisé via Mobile Money</Text>
              )}
            </View>
            {modePaiement === option.key && (
              <View style={[styles.checkMark, { backgroundColor: option.color }]}>
                <Text style={styles.checkText}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {modePaiement && modePaiement !== 'cash' && (
        <View style={styles.mobileSection}>
          <Text style={styles.label}>📱 Numéro Mobile Money</Text>
          <TextInput
            style={styles.input}
            placeholder="72328155"
            keyboardType="phone-pad"
            value={numeroMobile}
            onChangeText={setNumeroMobile}
            maxLength={8}
          />
          <Text style={styles.infoText}>Vous recevrez une demande de paiement sur ce numéro</Text>
        </View>
      )}

      <TouchableOpacity 
        style={[styles.payerBtn, (!modePaiement || (modePaiement !== 'cash' && (!numeroMobile || numeroMobile.length !== 8))) && styles.payerBtnDisabled]}
        onPress={handlePaiement}
        disabled={isLoading || (!modePaiement || (modePaiement !== 'cash' && (!numeroMobile || numeroMobile.length !== 8)))}
      >
        <Text style={styles.payerBtnText}>
          {isLoading ? 'Traitement...' : `Payer ${formatPrix(total)}`}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const getStyles = (estSombre) => {
  const isDark = estSombre === true;
  
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      backgroundColor: '#0d47a1',
      padding: 20,
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: 'bold',
      color: 'white',
    },
    headerSubtitle: {
      fontSize: 14,
      color: 'rgba(255,255,255,0.8)',
      marginTop: 5,
    },
    resumeCard: {
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      margin: 15,
      padding: 15,
      borderRadius: 12,
    },
    resumeTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 10,
      color: isDark ? 'white' : '#333',
    },
    resumeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 6,
    },
    resumeLabel: {
      fontSize: 14,
      color: isDark ? '#aaa' : '#666',
    },
    resumeValue: {
      fontSize: 14,
      fontWeight: '500',
      color: isDark ? 'white' : '#333',
    },
    totalRow: {
      marginTop: 8,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#333' : '#eee',
    },
    totalLabel: {
      fontSize: 16,
      fontWeight: 'bold',
      color: isDark ? 'white' : '#333',
    },
    totalValue: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#0d47a1',
    },
    paiementSection: {
      margin: 15,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 12,
      color: isDark ? 'white' : '#333',
    },
    paiementOption: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      padding: 15,
      borderRadius: 12,
      marginBottom: 10,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    paiementOptionActive: {
      borderColor: '#0d47a1',
      backgroundColor: isDark ? '#0c2744' : '#e6f1fb',
    },
    paiementIcon: {
      fontSize: 32,
      marginRight: 15,
    },
    paiementInfo: {
      flex: 1,
    },
    paiementLabel: {
      fontSize: 16,
      fontWeight: 'bold',
      color: isDark ? 'white' : '#333',
    },
    paiementDesc: {
      fontSize: 12,
      color: isDark ? '#aaa' : '#666',
      marginTop: 2,
    },
    checkMark: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkText: {
      color: 'white',
      fontSize: 14,
      fontWeight: 'bold',
    },
    mobileSection: {
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      margin: 15,
      padding: 15,
      borderRadius: 12,
    },
    label: {
      fontSize: 14,
      fontWeight: 'bold',
      marginBottom: 8,
      color: isDark ? 'white' : '#333',
    },
    input: {
      borderWidth: 1,
      borderColor: isDark ? '#444' : '#ddd',
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
      backgroundColor: isDark ? '#333' : '#fff',
      color: isDark ? 'white' : '#333',
    },
    infoText: {
      fontSize: 12,
      color: isDark ? '#aaa' : '#666',
      marginTop: 8,
    },
    payerBtn: {
      backgroundColor: '#0d47a1',
      margin: 15,
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
    },
    payerBtnDisabled: {
      backgroundColor: '#999',
    },
    payerBtnText: {
      color: 'white',
      fontSize: 18,
      fontWeight: 'bold',
    },
  });
};