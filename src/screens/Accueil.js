import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  FlatList
} from 'react-native';
import { AppContext } from '../context/AppContext';
import { trajets, villes } from '../data/trajets';

export default function AccueilScreen({ navigation }) {
  const { theme, t } = useContext(AppContext);
  const estSombre = theme === 'sombre';
  const styles = getStyles(estSombre);

  // États pour la recherche
  const [depart, setDepart] = useState('Bangui');
  const [destination, setDestination] = useState('Berbérati');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [passagers, setPassagers] = useState('1');
  const [showDepartModal, setShowDepartModal] = useState(false);
  const [showDestinationModal, setShowDestinationModal] = useState(false);
  const [showDateModal, setShowDateModal] = useState(false);
  const [showPassagersModal, setShowPassagersModal] = useState(false);

  // Fonction de recherche
  const handleRecherche = () => {
    const resultats = trajets.filter(trajet => 
      trajet.depart === depart && 
      trajet.destination === destination && 
      trajet.date === date &&
      trajet.placesDisponibles >= parseInt(passagers)
    );
    
    navigation.navigate('ResultatsRecherche', {
      resultats,
      depart,
      destination,
      date,
      passagers: parseInt(passagers)
    });
  };

  // Inverser départ et destination
  const echangerVilles = () => {
    const temp = depart;
    setDepart(destination);
    setDestination(temp);
  };

  // Générer les dates (aujourd'hui + 30 jours)
  const generateDates = () => {
    const dates = [];
    for (let i = 0; i <= 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const jourSemaine = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'][date.getDay()];
      dates.push({
        value: dateStr,
        label: `${jourSemaine} ${date.getDate()}/${date.getMonth() + 1}`
      });
    }
    return dates;
  };

  const dates = generateDates();

  return (
    <ScrollView style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <View>
          <Text style={styles.bonjour}>{t('bonjour')} 👋</Text>
          <Text style={styles.nom}>Jean</Text>
        </View>
      </View>

      {/* Carte de recherche */}
      <View style={styles.searchCard}>
        <Text style={styles.searchTitle}>🚍 {t('rechercherTrajet')}</Text>

        {/* Ligne départ / destination avec bouton d'échange */}
        <View style={styles.row}>
          <TouchableOpacity 
            style={styles.field} 
            onPress={() => setShowDepartModal(true)}
          >
            <Text style={styles.label}>{t('depart')}</Text>
            <View style={styles.selectInput}>
              <Text style={styles.selectText}>{depart}</Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.swapBtn} onPress={echangerVilles}>
            <Text style={styles.swapText}>⇄</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.field} 
            onPress={() => setShowDestinationModal(true)}
          >
            <Text style={styles.label}>{t('destination')}</Text>
            <View style={styles.selectInput}>
              <Text style={styles.selectText}>{destination}</Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Ligne date / passagers */}
        <View style={styles.row}>
          <TouchableOpacity 
            style={styles.field} 
            onPress={() => setShowDateModal(true)}
          >
            <Text style={styles.label}>{t('date')}</Text>
            <View style={styles.selectInput}>
              <Text style={styles.selectText}>
                {dates.find(d => d.value === date)?.label || date}
              </Text>
              <Text style={styles.dropdownIcon}>📅</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.field} 
            onPress={() => setShowPassagersModal(true)}
          >
            <Text style={styles.label}>{t('passagers')}</Text>
            <View style={styles.selectInput}>
              <Text style={styles.selectText}>{passagers}</Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Bouton recherche */}
        <TouchableOpacity style={styles.searchBtn} onPress={handleRecherche}>
          <Text style={styles.searchBtnText}>🔍 {t('rechercherTrajet')}</Text>
        </TouchableOpacity>
      </View>

      {/* Bannière promo */}
      <View style={styles.promoCard}>
        <Text style={styles.promoText}>🎉 {t('promo')}</Text>
      </View>

      {/* Filtres compagnies */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('compagnies')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['Avenir', 'CEMAC Voya', 'Horizon', 'TEC'].map(comp => (
            <TouchableOpacity key={comp} style={styles.chip}>
              <Text style={styles.chipText}>{comp}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Départs du jour */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('departsDuJour')}</Text>
        {trajets
          .filter(t => t.date === new Date().toISOString().split('T')[0])
          .slice(0, 3)
          .map((trajet, index) => (
            <View key={index} style={styles.departCard}>
              <View style={styles.heureContainer}>
                <Text style={styles.heure}>{trajet.heure}</Text>
              </View>
              <View style={styles.departInfo}>
                <Text style={styles.route}>
                  {trajet.depart} → {trajet.destination}
                </Text>
                <Text style={styles.details}>
                  {trajet.duree} • {trajet.placesDisponibles} {t('places')}
                </Text>
              </View>
              <Text style={styles.prix}>
                {trajet.prix.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} FCFA
              </Text>
            </View>
          ))}
      </View>

      {/* Modal sélection départ */}
      <Modal visible={showDepartModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choisir le départ</Text>
            <FlatList
              data={villes}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setDepart(item);
                    setShowDepartModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowDepartModal(false)}>
              <Text style={styles.modalCloseText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal sélection destination */}
      <Modal visible={showDestinationModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choisir la destination</Text>
            <FlatList
              data={villes.filter(v => v !== depart)}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setDestination(item);
                    setShowDestinationModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowDestinationModal(false)}>
              <Text style={styles.modalCloseText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal sélection date */}
      <Modal visible={showDateModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choisir la date</Text>
            <FlatList
              data={dates}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setDate(item.value);
                    setShowDateModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowDateModal(false)}>
              <Text style={styles.modalCloseText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal sélection passagers */}
      <Modal visible={showPassagersModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nombre de passagers</Text>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
              <TouchableOpacity
                key={num}
                style={styles.modalItem}
                onPress={() => {
                  setPassagers(num.toString());
                  setShowPassagersModal(false);
                }}
              >
                <Text style={styles.modalItemText}>{num} passager{num > 1 ? 's' : ''}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowPassagersModal(false)}>
              <Text style={styles.modalCloseText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const getStyles = (estSombre) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: estSombre ? '#121212' : '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 20,
    backgroundColor: '#0d47a1',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  bonjour: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  nom: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
  },
  searchCard: {
    backgroundColor: estSombre ? '#1e1e1e' : 'white',
    margin: 15,
    padding: 15,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  searchTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: estSombre ? 'white' : '#333',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  field: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: estSombre ? '#aaa' : '#666',
    marginBottom: 5,
  },
  selectInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: estSombre ? '#444' : '#ddd',
    borderRadius: 10,
    padding: 10,
    backgroundColor: estSombre ? '#2a2a2a' : '#fff',
  },
  selectText: {
    color: estSombre ? 'white' : '#333',
    fontSize: 14,
  },
  dropdownIcon: {
    color: estSombre ? '#aaa' : '#666',
    fontSize: 12,
  },
  swapBtn: {
    paddingHorizontal: 10,
  },
  swapText: {
    fontSize: 20,
    color: '#0d47a1',
  },
  searchBtn: {
    backgroundColor: '#0d47a1',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  searchBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  promoCard: {
    backgroundColor: '#ff6f00',
    margin: 15,
    padding: 15,
    borderRadius: 12,
  },
  promoText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  section: {
    margin: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: estSombre ? 'white' : '#333',
  },
  chip: {
    backgroundColor: estSombre ? '#333' : '#e0e0e0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  chipText: {
    color: estSombre ? 'white' : '#333',
  },
  departCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: estSombre ? '#1e1e1e' : 'white',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  heureContainer: {
    width: 60,
  },
  heure: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#0d47a1',
  },
  departInfo: {
    flex: 1,
  },
  route: {
    fontWeight: 'bold',
    color: estSombre ? 'white' : '#333',
  },
  details: {
    fontSize: 12,
    color: estSombre ? '#aaa' : '#666',
  },
  prix: {
    fontWeight: 'bold',
    color: '#0d47a1',
  },
  // Styles modals
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: estSombre ? '#1e1e1e' : 'white',
    borderRadius: 20,
    padding: 20,
    width: '80%',
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: estSombre ? 'white' : '#333',
  },
  modalItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: estSombre ? '#333' : '#eee',
  },
  modalItemText: {
    fontSize: 16,
    textAlign: 'center',
    color: estSombre ? 'white' : '#333',
  },
  modalClose: {
    marginTop: 15,
    padding: 12,
    backgroundColor: '#0d47a1',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalCloseText: {
    color: 'white',
    fontWeight: 'bold',
  },
});