import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share
} from 'react-native';
import { AppContext } from '../context/AppContext';

export default function Confirmation({ route, navigation }) {
  const { theme } = useContext(AppContext);
  const { ticket } = route.params;
  
  const estSombre = theme === 'sombre';
  const styles = getStyles(estSombre);

  const formatPrix = (prix) => {
    return prix.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
  };

  const handlePartager = () => {
    const message = `🎫 BusRCA - Votre ticket\n\n` +
      `Numéro: ${ticket.id}\n` +
      `Compagnie: ${ticket.trajet.compagnie}\n` +
      `Trajet: ${ticket.trajet.depart} → ${ticket.trajet.destination}\n` +
      `Date: ${ticket.trajet.date} à ${ticket.trajet.heure}\n` +
      `Sièges: ${ticket.sieges.join(', ')}\n` +
      `Total: ${formatPrix(ticket.total)}\n\n` +
      `Présentez ce ticket à l'embarquement. Bon voyage ! 🚍`;
    
    Share.share({ message });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: estSombre ? '#121212' : '#f5f5f5' }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>✅ Ticket confirmé !</Text>
        <Text style={styles.headerSubtitle}>Votre réservation est validée</Text>
      </View>

      {/* QR Code simulé */}
      <View style={styles.qrSimule}>
        <View style={styles.qrCodeSimule}>
          <Text style={styles.qrCodeText}>🎫</Text>
          <Text style={styles.qrCodeId}>{ticket.id.substring(0, 10)}</Text>
        </View>
        <Text style={styles.qrText}>Code d'embarquement</Text>
      </View>

      <View style={styles.ticketCard}>
        <Text style={styles.ticketTitle}>🎫 Détails du ticket</Text>
        
        <View style={styles.ticketRow}>
          <Text style={styles.ticketLabel}>Numéro</Text>
          <Text style={styles.ticketValue}>{ticket.id}</Text>
        </View>
        
        <View style={styles.ticketRow}>
          <Text style={styles.ticketLabel}>Compagnie</Text>
          <Text style={styles.ticketValue}>{ticket.trajet.compagnie}</Text>
        </View>
        
        <View style={styles.ticketRow}>
          <Text style={styles.ticketLabel}>Trajet</Text>
          <Text style={styles.ticketValue}>{ticket.trajet.depart} → {ticket.trajet.destination}</Text>
        </View>
        
        <View style={styles.ticketRow}>
          <Text style={styles.ticketLabel}>Date & Heure</Text>
          <Text style={styles.ticketValue}>{ticket.trajet.date} à {ticket.trajet.heure}</Text>
        </View>
        
        <View style={styles.ticketRow}>
          <Text style={styles.ticketLabel}>Sièges</Text>
          <Text style={styles.ticketValue}>{ticket.sieges.join(', ')}</Text>
        </View>
        
        <View style={styles.ticketRow}>
          <Text style={styles.ticketLabel}>Passagers</Text>
          <Text style={styles.ticketValue}>{ticket.passagers}</Text>
        </View>
        
        <View style={styles.ticketRow}>
          <Text style={styles.ticketLabel}>Total payé</Text>
          <Text style={[styles.ticketValue, styles.totalValue]}>{formatPrix(ticket.total)}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.shareBtn} onPress={handlePartager}>
          <Text style={styles.shareBtnText}>📤 Partager le ticket</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.homeBtn} 
          onPress={() => navigation.navigate('MainApp')}
        >
          <Text style={styles.homeBtnText}>🏠 Retour à l'accueil</Text>
        </TouchableOpacity>
      </View>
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
      backgroundColor: '#28a745',
      padding: 30,
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: 'white',
    },
    headerSubtitle: {
      fontSize: 14,
      color: 'rgba(255,255,255,0.9)',
      marginTop: 5,
    },
    qrSimule: {
      alignItems: 'center',
      marginVertical: 20,
    },
    qrCodeSimule: {
      width: 150,
      height: 150,
      backgroundColor: 'white',
      borderRadius: 15,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    qrCodeText: {
      fontSize: 50,
    },
    qrCodeId: {
      fontSize: 12,
      color: '#333',
      marginTop: 5,
      fontWeight: 'bold',
    },
    qrText: {
      marginTop: 10,
      fontSize: 12,
      color: isDark ? '#aaa' : '#666',
    },
    ticketCard: {
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      margin: 15,
      padding: 15,
      borderRadius: 12,
    },
    ticketTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 15,
      color: isDark ? 'white' : '#333',
      textAlign: 'center',
    },
    ticketRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#333' : '#eee',
    },
    ticketLabel: {
      fontSize: 14,
      color: isDark ? '#aaa' : '#666',
    },
    ticketValue: {
      fontSize: 14,
      fontWeight: '500',
      color: isDark ? 'white' : '#333',
    },
    totalValue: {
      color: '#0d47a1',
      fontWeight: 'bold',
    },
    actions: {
      margin: 15,
      gap: 10,
      marginBottom: 30,
    },
    shareBtn: {
      backgroundColor: '#28a745',
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
    },
    shareBtnText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
    homeBtn: {
      backgroundColor: '#0d47a1',
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
    },
    homeBtnText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
  });
};