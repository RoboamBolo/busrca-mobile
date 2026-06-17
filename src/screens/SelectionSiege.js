import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert
} from 'react-native';
import { AppContext } from '../context/AppContext';

export default function SelectionSiege({ route, navigation }) {
  const { theme } = useContext(AppContext);
  const { trajet, passagers } = route.params;
  
  const estSombre = theme === 'sombre';  // ← CORRECTION
  const styles = getStyles(estSombre);

  const [siegesOccupees] = useState(() => {
    const occupes = [];
    for (let i = 1; i <= 40; i++) {
      if (Math.random() < 0.3) occupes.push(i);
    }
    return occupes;
  });

  const [siegesSelectionnes, setSiegesSelectionnes] = useState([]);

  const toggleSiege = (numero) => {
    if (siegesOccupees.includes(numero)) {
      Alert.alert('Indisponible', `Le siège ${numero} est déjà occupé`);
      return;
    }

    if (siegesSelectionnes.includes(numero)) {
      setSiegesSelectionnes(siegesSelectionnes.filter(s => s !== numero));
    } else {
      if (siegesSelectionnes.length >= passagers) {
        Alert.alert('Limite atteinte', `Vous ne pouvez sélectionner que ${passagers} siège(s)`);
        return;
      }
      setSiegesSelectionnes([...siegesSelectionnes, numero]);
    }
  };

  const handleConfirmer = () => {
    if (siegesSelectionnes.length !== passagers) {
      Alert.alert('Erreur', `Veuillez sélectionner ${passagers} siège(s)`);
      return;
    }
    
    navigation.navigate('Paiement', {
      trajet,
      passagers,
      sieges: siegesSelectionnes
    });
  };

  const renderSiege = (numero) => {
    const estOccupe = siegesOccupees.includes(numero);
    const estSelectionne = siegesSelectionnes.includes(numero);
    
    let style = styles.siege;
    let textStyle = styles.siegeText;
    
    if (estOccupe) {
      style = [styles.siege, styles.siegeOccupe];
      textStyle = [styles.siegeText, styles.siegeTextOccupe];
    } else if (estSelectionne) {
      style = [styles.siege, styles.siegeSelectionne];
      textStyle = [styles.siegeText, styles.siegeTextSelectionne];
    }
    
    return (
      <TouchableOpacity
        key={numero}
        style={style}
        onPress={() => toggleSiege(numero)}
        disabled={estOccupe}
      >
        <Text style={textStyle}>{numero}</Text>
      </TouchableOpacity>
    );
  };

  const rows = [];
  for (let row = 0; row < 4; row++) {
    const sieges = [];
    for (let col = 1; col <= 10; col++) {
      const num = row * 10 + col;
      sieges.push(renderSiege(num));
    }
    rows.push(
      <View key={row} style={styles.row}>
        <Text style={styles.rowLabel}>Rangée {row + 1}</Text>
        <View style={styles.siegesRow}>{sieges}</View>
      </View>
    );
  }

  const formatPrix = (prix) => {
    return prix.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
  };

  const total = trajet.prix * passagers;

  return (
    <ScrollView style={[styles.container, { backgroundColor: estSombre ? '#121212' : '#f5f5f5' }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🚍 {trajet.compagnie}</Text>
        <Text style={styles.headerSubtitle}>
          {trajet.depart} → {trajet.destination} • {trajet.heure}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoText}>🎫 Passagers: {passagers}</Text>
        <Text style={styles.infoText}>💰 Prix unitaire: {formatPrix(trajet.prix)}</Text>
        <Text style={styles.infoText}>💵 Total: {formatPrix(total)}</Text>
      </View>

      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, styles.legendDisponible]} />
          <Text style={styles.legendText}>Disponible</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, styles.legendSelectionne]} />
          <Text style={styles.legendText}>Sélectionné</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, styles.legendOccupe]} />
          <Text style={styles.legendText}>Occupé</Text>
        </View>
      </View>

      <View style={styles.planContainer}>
        <Text style={styles.planTitle}>📌 Plan du bus</Text>
        <View style={styles.schema}>
          <Text style={styles.schemaText}>AVANT DU BUS</Text>
          {rows}
          <Text style={styles.schemaText}>ARRIÈRE DU BUS</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.confirmerBtn, siegesSelectionnes.length !== passagers && styles.confirmerBtnDisabled]}
        onPress={handleConfirmer}
        disabled={siegesSelectionnes.length !== passagers}
      >
        <Text style={styles.confirmerBtnText}>
          Confirmer {siegesSelectionnes.length}/{passagers} sièges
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
      fontSize: 20,
      fontWeight: 'bold',
      color: 'white',
    },
    headerSubtitle: {
      fontSize: 14,
      color: 'rgba(255,255,255,0.8)',
      marginTop: 5,
    },
    infoCard: {
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      margin: 15,
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
    },
    infoText: {
      fontSize: 16,
      color: isDark ? 'white' : '#333',
      marginVertical: 3,
    },
    legendContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginHorizontal: 15,
      marginBottom: 15,
      padding: 10,
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      borderRadius: 12,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    legendColor: {
      width: 20,
      height: 20,
      borderRadius: 4,
      marginRight: 8,
    },
    legendDisponible: {
      backgroundColor: '#4caf50',
    },
    legendSelectionne: {
      backgroundColor: '#0d47a1',
    },
    legendOccupe: {
      backgroundColor: '#dc3545',
    },
    legendText: {
      color: isDark ? 'white' : '#333',
      fontSize: 12,
    },
    planContainer: {
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      margin: 15,
      padding: 15,
      borderRadius: 12,
    },
    planTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: 15,
      color: isDark ? 'white' : '#333',
    },
    schema: {
      alignItems: 'center',
    },
    schemaText: {
      textAlign: 'center',
      color: isDark ? '#aaa' : '#666',
      fontSize: 12,
      marginVertical: 5,
    },
    row: {
      marginVertical: 5,
      alignItems: 'center',
    },
    rowLabel: {
      fontSize: 10,
      color: isDark ? '#aaa' : '#666',
      marginBottom: 2,
    },
    siegesRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
    },
    siege: {
      width: 32,
      height: 32,
      borderRadius: 6,
      backgroundColor: '#4caf50',
      alignItems: 'center',
      justifyContent: 'center',
      margin: 3,
    },
    siegeOccupe: {
      backgroundColor: '#dc3545',
    },
    siegeSelectionne: {
      backgroundColor: '#0d47a1',
    },
    siegeText: {
      color: 'white',
      fontSize: 12,
      fontWeight: 'bold',
    },
    siegeTextOccupe: {
      color: 'white',
    },
    siegeTextSelectionne: {
      color: 'white',
    },
    confirmerBtn: {
      backgroundColor: '#0d47a1',
      margin: 15,
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
    },
    confirmerBtnDisabled: {
      backgroundColor: '#999',
    },
    confirmerBtnText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
  });
};