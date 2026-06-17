import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { AppContext } from '../context/AppContext';

export default function ResultatsRecherche({ route, navigation }) {
  const { theme, t } = useContext(AppContext);
  const { resultats, depart, destination, date, passagers } = route.params;
  
  // Sécurisation de la détection du thème
  const estSombre = theme === 'sombre' || theme?.mode === 'dark';
  const styles = getStyles(estSombre);

  const formatPrix = (prix) => {
    return prix.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
  };

  if (resultats.length === 0) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: estSombre ? '#121212' : '#f5f5f5' }]}>
        <Text style={[styles.emptyText, { color: estSombre ? 'white' : '#333' }]}>
          😞 Aucun trajet trouvé
        </Text>
        <TouchableOpacity style={styles.retourBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.retourBtnText}>← Modifier la recherche</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: estSombre ? '#121212' : '#f5f5f5' }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🚍 {depart} → {destination}</Text>
        <Text style={styles.headerSubtitle}>{date} • {passagers} passager{passagers > 1 ? 's' : ''}</Text>
      </View>

      {resultats.map((trajet) => (
        <TouchableOpacity
          key={trajet.id}
          style={styles.trajetCard}
          onPress={() => navigation.navigate('SelectionSiege', { trajet, passagers })}
        >
          <View style={styles.trajetHeader}>
            <View style={styles.compagnieContainer}>
              <View style={[styles.compagnieLogo, { backgroundColor: estSombre ? '#333' : '#e0e0e0' }]}>
                <Text style={styles.compagnieLogoText}>{trajet.logo || trajet.compagnie?.substring(0,2).toUpperCase()}</Text>
              </View>
              <Text style={styles.compagnie}>{trajet.compagnie}</Text>
            </View>
            <Text style={styles.prix}>{formatPrix(trajet.prix)}</Text>
          </View>
          
          <View style={styles.trajetBody}>
            <View style={styles.heureContainer}>
              <Text style={styles.heure}>{trajet.heure}</Text>
              <Text style={styles.duree}>{trajet.duree}</Text>
            </View>
            <View style={styles.ligneContainer}>
              <View style={styles.cercleDepart} />
              <View style={styles.ligne} />
              <View style={styles.cercleArrivee} />
            </View>
            <View style={styles.villeContainer}>
              <Text style={styles.ville}>{trajet.depart}</Text>
              <Text style={styles.villeArrivee}>{trajet.destination}</Text>
            </View>
          </View>

          <View style={styles.trajetFooter}>
            <Text style={styles.places}>
              🪑 {trajet.sieges_disponibles || trajet.seats || 0} / {trajet.nb_sieges || trajet.totalSeats || 0} places restantes
            </Text>
            <TouchableOpacity style={styles.reserverBtn}>
              <Text style={styles.reserverBtnText}>Réserver</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const getStyles = (estSombre) => {
  const isDark = estSombre === true;
  
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    header: {
      backgroundColor: '#0d47a1',
      padding: 20,
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: 'white',
    },
    headerSubtitle: {
      fontSize: 14,
      color: 'rgba(255,255,255,0.8)',
      marginTop: 5,
    },
    emptyText: {
      fontSize: 18,
    },
    retourBtn: {
      backgroundColor: '#0d47a1',
      padding: 12,
      borderRadius: 10,
      marginTop: 20,
    },
    retourBtnText: {
      color: 'white',
      fontSize: 16,
    },
    trajetCard: {
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      margin: 15,
      padding: 15,
      borderRadius: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    trajetHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 15,
    },
    compagnieContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    compagnieLogo: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    compagnieLogoText: {
      fontWeight: 'bold',
      fontSize: 14,
    },
    compagnie: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#0d47a1',
    },
    prix: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#ff6f00',
    },
    trajetBody: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 15,
    },
    heureContainer: {
      width: 60,
    },
    heure: {
      fontSize: 18,
      fontWeight: 'bold',
      color: isDark ? 'white' : '#333',
    },
    duree: {
      fontSize: 12,
      color: isDark ? '#aaa' : '#666',
    },
    ligneContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 15,
    },
    cercleDepart: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: '#0d47a1',
    },
    ligne: {
      flex: 1,
      height: 2,
      backgroundColor: '#ccc',
    },
    cercleArrivee: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: '#ff6f00',
    },
    villeContainer: {
      width: 80,
    },
    ville: {
      fontSize: 12,
      color: isDark ? '#aaa' : '#666',
      textAlign: 'center',
    },
    villeArrivee: {
      fontSize: 12,
      color: isDark ? '#aaa' : '#666',
      textAlign: 'center',
      marginTop: 5,
    },
    trajetFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#333' : '#eee',
    },
    places: {
      fontSize: 12,
      color: '#dc3545',
    },
    reserverBtn: {
      backgroundColor: '#0d47a1',
      paddingHorizontal: 20,
      paddingVertical: 8,
      borderRadius: 20,
    },
    reserverBtnText: {
      color: 'white',
      fontWeight: 'bold',
    },
  });
};