import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, Switch, Modal,
  TextInput, Alert
} from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { traductions } from '../utils/traductions';
import ProfilScreen from './Profil';
import { villes } from '../data/trajets';
import { trajets } from '../services/api';
import { cache } from '../utils/cache';

// ─── LANGUES DISPONIBLES ─────────────────────────────────────────────────────
const LANGUAGES = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'sg', label: 'Sango',    flag: '🇨🇫' },
  { code: 'en', label: 'English',  flag: '🇬🇧' },
  { code: 'ar', label: 'العربية',  flag: '🇸🇦' },
  { code: 'ru', label: 'Русский',  flag: '🇷🇺' },
];

// ─── THÈMES ──────────────────────────────────────────────────────────────────
const lightTheme = {
  mode: 'light',
  bg: '#F0F4F8',
  surface: '#FFFFFF',
  hero: '#042C53',
  primary: '#185FA5',
  primaryLight: '#E6F1FB',
  primaryText: '#0C447C',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  border: '#E5E7EB',
  chipActive: '#E6F1FB',
  chipActiveBorder: '#185FA5',
  chipActiveText: '#0C447C',
  promoCardBg: '#042C53',
  promoBtn: '#FFFFFF',
  promoBtnText: '#042C53',
  navBg: '#FFFFFF',
  navBorder: '#E5E7EB',
  navActive: '#185FA5',
  navInactive: '#9CA3AF',
  swapBg: '#E6F1FB',
  swapIcon: '#185FA5',
  fieldBg: '#F9FAFB',
  fieldBorder: '#E5E7EB',
  badgeGreenBg: '#EAF3DE',
  badgeGreenText: '#27500A',
  badgeAmberBg: '#FAEEDA',
  badgeAmberText: '#633806',
  modalBg: '#FFFFFF',
  modalOverlay: 'rgba(0,0,0,0.5)',
  separator: '#F3F4F6',
};

const darkTheme = {
  mode: 'dark',
  bg: '#0D1117',
  surface: '#161B22',
  hero: '#0D1F35',
  primary: '#378ADD',
  primaryLight: '#0C2744',
  primaryText: '#85B7EB',
  text: '#F0F6FC',
  textSecondary: '#8B949E',
  textMuted: '#484F58',
  border: '#21262D',
  chipActive: '#0C2744',
  chipActiveBorder: '#378ADD',
  chipActiveText: '#85B7EB',
  promoCardBg: '#0D1F35',
  promoBtn: '#378ADD',
  promoBtnText: '#FFFFFF',
  navBg: '#161B22',
  navBorder: '#21262D',
  navActive: '#378ADD',
  navInactive: '#484F58',
  swapBg: '#0C2744',
  swapIcon: '#378ADD',
  fieldBg: '#0D1117',
  fieldBorder: '#21262D',
  badgeGreenBg: '#173404',
  badgeGreenText: '#C0DD97',
  badgeAmberBg: '#412402',
  badgeAmberText: '#FAC775',
  modalBg: '#161B22',
  modalOverlay: 'rgba(0,0,0,0.75)',
  separator: '#21262D',
};

// ─── DONNÉES STATIQUES ───────────────────────────────────────────────────────
const COMPANIES = [
  { name: 'Avenir',     color: '#185FA5' },
  { name: 'CEMAC Voya', color: '#1D9E75' },
  { name: 'Horizon',    color: '#D85A30' },
  { name: 'TEC',        color: '#7F77DD' },
];

const PAYMENT_METHODS = [
  { emoji: '🟠', key: 'orange', bgLight: '#FAEEDA', textLight: '#633806', bgDark: '#412402', textDark: '#FAC775' },
  { emoji: '🔵', key: 'moov',   bgLight: '#E6F1FB', textLight: '#0C447C', bgDark: '#0C2744', textDark: '#85B7EB' },
  { emoji: '💵', key: 'cash',   bgLight: '#EAF3DE', textLight: '#27500A', bgDark: '#173404', textDark: '#C0DD97' },
];

// ─── SOUS-COMPOSANTS ─────────────────────────────────────────────────────────
function CompanyChip({ theme, name, color, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? theme.chipActive : theme.surface,
          borderColor:     active ? theme.chipActiveBorder : theme.border,
        },
      ]}
    >
      <View style={[styles.chipDot, { backgroundColor: color }]} />
      <Text style={[styles.chipText, { color: active ? theme.chipActiveText : theme.textSecondary }]}>
        {name}
      </Text>
    </TouchableOpacity>
  );
}

function TripCard({ theme, trip, seatsLabel, isDark, onPress }) {
  const logoBg   = isDark ? (trip.logoBgDark || '#0C2744')  : (trip.logoBgLight || '#E6F1FB');
  const logoText = isDark ? (trip.logoTextDark || '#85B7EB') : (trip.logoTextLight || '#0C447C');
  const badgeBg  = trip.badge === 'amber' ? theme.badgeAmberBg   : theme.badgeGreenBg;
  const badgeTxt = trip.badge === 'amber' ? theme.badgeAmberText : theme.badgeGreenText;
  
  return (
    <TouchableOpacity onPress={onPress} style={[styles.tripCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.tripLogo, { backgroundColor: logoBg }]}>
        <Text style={[styles.tripLogoText, { color: logoText }]}>{trip.logo || trip.compagnie?.substring(0, 2).toUpperCase()}</Text>
      </View>
      <View style={styles.tripInfo}>
        <Text style={[styles.tripRoute, { color: theme.text }]}>{trip.route || `${trip.depart} → ${trip.destination}`}</Text>
        <Text style={[styles.tripMeta,  { color: theme.textSecondary }]}>
          {trip.meta || `${trip.heure || '06:00'} · ${trip.duree || '6h'} · ${trip.compagnie}`}
        </Text>
        <View style={[styles.badge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.badgeText, { color: badgeTxt }]}>{trip.seats ?? trip.places_disponibles} {seatsLabel}</Text>
        </View>
      </View>
      <Text style={[styles.tripPrice, { color: theme.primary }]}>{trip.price || `${trip.prix} FCFA`}</Text>
    </TouchableOpacity>
  );
}

// ─── MODAL DE SÉLECTION DE VILLE ─────────────────────────────────────────────
function VilleSelector({ visible, onClose, onSelect, title, currentValue, theme, villesList }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.modalOverlay, { backgroundColor: theme.modalOverlay }]}>
        <View style={[styles.modalCard, { backgroundColor: theme.modalBg, borderColor: theme.border }]}>
          <Text style={[styles.modalTitle, { color: theme.text }]}>{title}</Text>
          <ScrollView style={{ maxHeight: 400 }}>
            {villesList.map((ville, index) => (
              <TouchableOpacity 
                key={index}
                onPress={() => {
                  onSelect(ville);
                  onClose();
                }}
                style={[styles.langItem, { borderBottomColor: theme.separator }, currentValue === ville && { backgroundColor: theme.primaryLight }]}
              >
                <Text style={[styles.langLabel, { color: theme.text }]}>{ville}</Text>
                {currentValue === ville && <Text style={{ color: theme.primary, fontSize: 18 }}>✓</Text>}
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity onPress={onClose} style={[styles.modalCloseBtn, { borderColor: theme.border }]}>
            <Text style={{ color: theme.textSecondary, fontSize: 15 }}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── MODAL DE SÉLECTION DE PASSAGERS ─────────────────────────────────────────
function PassagerSelector({ visible, onClose, onSelect, currentValue, theme }) {
  const [tempValue, setTempValue] = useState(currentValue);
  
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.modalOverlay, { backgroundColor: theme.modalOverlay }]}>
        <View style={[styles.modalCard, { backgroundColor: theme.modalBg, borderColor: theme.border }]}>
          <Text style={[styles.modalTitle, { color: theme.text }]}>Nombre de passagers</Text>
          
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 20 }}>
            <TouchableOpacity 
              onPress={() => setTempValue(Math.max(1, tempValue - 1))}
              style={[styles.passagerBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: '#FFF', fontSize: 24, fontWeight: 'bold' }}>-</Text>
            </TouchableOpacity>
            
            <Text style={[styles.passagerValue, { color: theme.text }]}>{tempValue}</Text>
            
            <TouchableOpacity 
              onPress={() => setTempValue(Math.min(10, tempValue + 1))}
              style={[styles.passagerBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: '#FFF', fontSize: 24, fontWeight: 'bold' }}>+</Text>
            </TouchableOpacity>
          </View>
          
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <TouchableOpacity 
              onPress={onClose}
              style={[styles.modalCloseBtn, { borderColor: theme.border, flex: 1 }]}
            >
              <Text style={{ color: theme.textSecondary }}>Annuler</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              onPress={() => {
                onSelect(tempValue);
                onClose();
              }}
              style={[styles.modalCloseBtn, { backgroundColor: theme.primary, borderColor: theme.primary, flex: 1 }]}
            >
              <Text style={{ color: '#FFF' }}>Valider</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── ÉCRAN ACCUEIL ─────────────────────────────────────────────────────────
function HomeScreen({ theme, t, isDark, isRTL, onOpenSettings, navigation }) {
  const [activeCompany, setActiveCompany] = useState('Avenir');
  const [depart, setDepart] = useState('Bangui');
  const [destination, setDestination] = useState('Berbérati');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [passagers, setPassagers] = useState('1');
  const [showDepartModal, setShowDepartModal] = useState(false);
  const [showDestModal, setShowDestModal] = useState(false);
  const [showPassagerModal, setShowPassagerModal] = useState(false);
  const [filteredTrips, setFilteredTrips] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleRecherche = async () => {
    if (depart === destination) {
      Alert.alert('Erreur', 'La ville de départ et de destination doivent être différentes');
      return;
    }

    setIsLoading(true);

    try {
      const response = await trajets.getAll({
        depart,
        arrivee: destination,
        date
      });

      // Sauvegarder en cache
      await cache.set('trajets_recherche', response.data);

      const resultats = response.data || [];
      const passagersInt = parseInt(passagers);
      const trajetsValides = resultats.filter(t => (t.seats ?? t.places_disponibles ?? 0) >= passagersInt);

      setFilteredTrips(trajetsValides);
      setHasSearched(true);

      if (trajetsValides.length === 0) {
        Alert.alert('Aucun résultat', `Aucun trajet trouvé de ${depart} à ${destination} pour ${passagers} passager(s)`);
      }

      // Naviguer vers les résultats
      navigation.navigate('ResultatsRecherche', {
        resultats: trajetsValides,
        depart,
        destination,
        date,
        passagers: passagersInt
      });

    } catch (error) {
      // Si pas de réseau, utiliser le cache
      const cachedData = await cache.get('trajets_recherche');
      if (cachedData) {
        const passagersInt = parseInt(passagers);
        const trajetsValides = cachedData.filter(t => (t.seats ?? t.places_disponibles ?? 0) >= passagersInt);
        
        setFilteredTrips(trajetsValides);
        setHasSearched(true);

        navigation.navigate('ResultatsRecherche', {
          resultats: trajetsValides,
          depart,
          destination,
          date,
          passagers: passagersInt
        });
      } else {
        Alert.alert('Erreur', 'Impossible de charger les trajets. Vérifiez votre connexion.');
      }
    }

    setIsLoading(false);
  };

  const echangerVilles = () => {
    const temp = depart;
    setDepart(destination);
    setDestination(temp);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 88 }}
    >
      <View style={[styles.hero, { backgroundColor: theme.hero }]}>
        <View style={[styles.heroTop, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View>
            <Text style={styles.heroGreeting}>{t.bonjour} 👋</Text>
            <Text style={styles.heroName}>BusRCA</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity onPress={onOpenSettings} style={styles.iconBtn}>
              <Text style={{ color: '#fff', fontSize: 18 }}>⚙</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={[styles.searchCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.searchTitle, { color: theme.text }]}>📍 {t.rechercherTrajet}</Text>
        
        <View style={[styles.fieldRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TouchableOpacity 
            style={[styles.field, { backgroundColor: theme.fieldBg, borderColor: theme.fieldBorder, flex: 1 }]}
            onPress={() => setShowDepartModal(true)}
          >
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{t.depart}</Text>
            <Text style={[styles.fieldValue, { color: theme.text }]}>🟢 {depart}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={echangerVilles} style={[styles.swapBtn, { backgroundColor: theme.swapBg }]}>
            <Text style={{ color: theme.swapIcon, fontSize: 18 }}>⇄</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.field, { backgroundColor: theme.fieldBg, borderColor: theme.fieldBorder, flex: 1 }]}
            onPress={() => setShowDestModal(true)}
          >
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{t.destination}</Text>
            <Text style={[styles.fieldValue, { color: theme.text }]}>🔴 {destination}</Text>
          </TouchableOpacity>
        </View>
        
        <View style={[styles.fieldRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TouchableOpacity 
            style={[styles.field, { backgroundColor: theme.fieldBg, borderColor: theme.fieldBorder, flex: 1.4 }]}
            onPress={() => {/* TODO: Date picker */}}
          >
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{t.date}</Text>
            <Text style={[styles.fieldValue, { color: theme.text }]}>📅 {date}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.field, { backgroundColor: theme.fieldBg, borderColor: theme.fieldBorder, flex: 0.8 }]}
            onPress={() => setShowPassagerModal(true)}
          >
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{t.passagers}</Text>
            <Text style={[styles.fieldValue, { color: theme.text }]}>👤 {passagers}</Text>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          onPress={handleRecherche} 
          style={[styles.searchBtn, { backgroundColor: theme.primary }]}
          disabled={isLoading}
        >
          <Text style={styles.searchBtnText}>
            {isLoading ? 'Recherche...' : `🔍 ${t.rechercherTrajet}`}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={[styles.promoCard, { backgroundColor: theme.promoCardBg }]}>
          <Text style={[styles.promoText, { flex: 1 }]}>{t.promo}</Text>
          <TouchableOpacity style={[styles.promoBtn, { backgroundColor: theme.promoBtn }]}>
            <Text style={[styles.promoBtnText, { color: theme.promoBtnText }]}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.sectionHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>{t.compagnies}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 2 }}>
            {COMPANIES.map(c => (
              <CompanyChip
                key={c.name}
                theme={theme}
                name={c.name}
                color={c.color}
                active={activeCompany === c.name}
                onPress={() => setActiveCompany(c.name)}
              />
            ))}
          </View>
        </ScrollView>

        <View style={[styles.sectionHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {!hasSearched ? t.departsDuJour : 'Résultats de recherche'}
          </Text>
        </View>
        
        {filteredTrips.length === 0 && hasSearched && (
          <Text style={{ color: theme.textSecondary, textAlign: 'center', marginVertical: 20 }}>
            Aucun trajet disponible.
          </Text>
        )}

        {filteredTrips.map((trip, idx) => (
          <TripCard 
            key={trip.id || idx} 
            theme={theme} 
            trip={trip} 
            seatsLabel={t.places || 'places'} 
            isDark={isDark}
            onPress={() => {
              Alert.alert(
                'Réservation',
                `${trip.route || `${trip.depart} → ${trip.destination}`}\nPrix: ${trip.price || `${trip.prix} FCFA`}\nPlaces disponibles: ${trip.seats ?? trip.places_disponibles}\nVoulez-vous réserver ?`,
                [
                  { text: 'Annuler', style: 'cancel' },
                  { text: 'Réserver', onPress: () => Alert.alert('Succès', 'Réservation en cours...') }
                ]
              );
            }}
          />
        ))}

        <View style={[styles.sectionHeader, { flexDirection: isRTL ? 'row-reverse' : 'row', marginTop: 8 }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>💳 Mobile Money</Text>
        </View>
        <View style={[styles.paymentRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {PAYMENT_METHODS.map(p => (
            <View key={p.key} style={[styles.payChip, { backgroundColor: isDark ? p.bgDark : p.bgLight, flex: 1 }]}>
              <Text style={{ fontSize: 20 }}>{p.emoji}</Text>
              <Text style={[styles.payChipText, { color: isDark ? p.textDark : p.textLight }]}>
                {p.key === 'orange' ? 'Orange\nMoney' : p.key === 'moov' ? 'Moov\nMoney' : 'Espèces'}
              </Text>
            </View>
          ))}
        </View>
      </View>
      
      <Text style={[styles.footer, { color: theme.textMuted }]}>{t.version} · BusRCA</Text>

      <VilleSelector
        visible={showDepartModal}
        onClose={() => setShowDepartModal(false)}
        onSelect={setDepart}
        title="Sélectionner le départ"
        currentValue={depart}
        theme={theme}
        villesList={villes}
      />

      <VilleSelector
        visible={showDestModal}
        onClose={() => setShowDestModal(false)}
        onSelect={setDestination}
        title="Sélectionner la destination"
        currentValue={destination}
        theme={theme}
        villesList={villes}
      />

      <PassagerSelector
        visible={showPassagerModal}
        onClose={() => setShowPassagerModal(false)}
        onSelect={(value) => setPassagers(value.toString())}
        currentValue={parseInt(passagers)}
        theme={theme}
      />
    </ScrollView>
  );
}

// ─── ÉCRAN RECHERCHE ─────────────────────────────────────────────────────────
function SearchScreen({ theme, t }) {
  return (
    <View style={[styles.centerContainer, { backgroundColor: theme.bg }]}>
      <Text style={[styles.centerText, { color: theme.text }]}>🔍 {t.recherche}</Text>
      <Text style={[styles.centerSubText, { color: theme.textSecondary }]}>Recherche avancée à venir...</Text>
    </View>
  );
}

// ─── ÉCRAN MES TICKETS ───────────────────────────────────────────────────────
function TicketsScreen({ theme, t }) {
  return (
    <View style={[styles.centerContainer, { backgroundColor: theme.bg }]}>
      <Text style={[styles.centerText, { color: theme.text }]}>🎫 {t.mesTickets}</Text>
      <Text style={[styles.centerSubText, { color: theme.textSecondary }]}>{t.aucunTicket || 'Aucun ticket pour le moment'}</Text>
    </View>
  );
}

// ─── ÉCRAN PRINCIPAL AVEC NAVIGATION ─────────────────────────────────────────
export default function MainApp({ user, onLogout, navigation }) {
  const [isDark, setIsDark] = useState(false);
  const [lang, setLang] = useState('fr');
  const [activeNav, setActiveNav] = useState('home');
  const [showLangModal, setShowLangModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const theme = isDark ? darkTheme : lightTheme;
  const t = traductions[lang] ?? traductions.fr;
  const isRTL = lang === 'ar';

  const renderScreen = () => {
    switch(activeNav) {
      case 'home':
        return <HomeScreen 
          theme={theme} 
          t={t} 
          isDark={isDark} 
          isRTL={isRTL} 
          onOpenSettings={() => setShowSettings(true)}
          navigation={navigation}
        />;
      case 'search':
        return <SearchScreen theme={theme} t={t} />;
      case 'tickets':
        return <TicketsScreen theme={theme} t={t} />;
      case 'profile':
        return <ProfilScreen 
          theme={theme}
          t={t}
          user={user}
          onLogout={onLogout}
          onThemeChange={(mode) => setIsDark(mode === 'dark')}
          currentLang={lang}
          onLangChange={setLang}
        />;
      default:
        return <HomeScreen 
          theme={theme} 
          t={t} 
          isDark={isDark} 
          isRTL={isRTL} 
          onOpenSettings={() => setShowSettings(true)}
          navigation={navigation}
        />;
    }
  };

  const NAV_ITEMS = [
    { key: 'home',    icon: '🏠', label: t.accueil },
    { key: 'search',  icon: '🔍', label: t.recherche },
    { key: 'tickets', icon: '🎫', label: t.mesTickets },
    { key: 'profile', icon: '👤', label: t.profil },
  ];

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.hero }}>
        <StatusBar barStyle="light-content" backgroundColor={theme.hero} />

        {/* MODAL : CHOIX DE LANGUE */}
        <Modal visible={showLangModal} transparent animationType="slide" onRequestClose={() => setShowLangModal(false)}>
          <View style={[styles.modalOverlay, { backgroundColor: theme.modalOverlay }]}>
            <View style={[styles.modalCard, { backgroundColor: theme.modalBg, borderColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>{t.langue}</Text>
              {LANGUAGES.map(l => (
                <TouchableOpacity key={l.code} onPress={() => { setLang(l.code); setShowLangModal(false); }} style={[styles.langItem, { borderBottomColor: theme.separator }, lang === l.code && { backgroundColor: theme.primaryLight }]}>
                  <Text style={styles.langFlag}>{l.flag}</Text>
                  <Text style={[styles.langLabel, { color: theme.text }]}>{l.label}</Text>
                  {lang === l.code && <Text style={{ color: theme.primary, fontSize: 18 }}>✓</Text>}
                </TouchableOpacity>
              ))}
              <TouchableOpacity onPress={() => setShowLangModal(false)} style={[styles.modalCloseBtn, { borderColor: theme.border }]}>
                <Text style={{ color: theme.textSecondary, fontSize: 15 }}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* MODAL : PARAMÈTRES */}
        <Modal visible={showSettings} transparent animationType="slide" onRequestClose={() => setShowSettings(false)}>
          <View style={[styles.modalOverlay, { backgroundColor: theme.modalOverlay }]}>
            <View style={[styles.modalCard, { backgroundColor: theme.modalBg, borderColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>{t.theme}</Text>
              <View style={[styles.settingRow, { borderBottomColor: theme.separator }]}>
                <Text style={[styles.settingLabel, { color: theme.text }]}>{isDark ? t.sombre : t.clair}</Text>
                <Switch value={isDark} onValueChange={setIsDark} trackColor={{ false: theme.border, true: theme.primary }} thumbColor="#FFFFFF" />
              </View>
              <TouchableOpacity onPress={() => { setShowSettings(false); setShowLangModal(true); }} style={[styles.settingRow, { borderBottomColor: theme.separator }]}>
                <Text style={[styles.settingLabel, { color: theme.text }]}>{t.langue}</Text>
                <Text style={{ color: theme.primary, fontSize: 15 }}>{LANGUAGES.find(l => l.code === lang)?.flag} {LANGUAGES.find(l => l.code === lang)?.label} ›</Text>
              </TouchableOpacity>
              <Text style={[styles.versionText, { color: theme.textMuted }]}>{t.version}</Text>
              <TouchableOpacity onPress={() => setShowSettings(false)} style={[styles.modalCloseBtn, { borderColor: theme.border }]}>
                <Text style={{ color: theme.textSecondary, fontSize: 15 }}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <View style={{ flex: 1 }}>{renderScreen()}</View>

        <View style={[styles.bottomNav, { backgroundColor: theme.navBg, borderTopColor: theme.navBorder }]}>
          {NAV_ITEMS.map(item => (
            <TouchableOpacity key={item.key} onPress={() => setActiveNav(item.key)} style={styles.navItem}>
              <Text style={{ fontSize: 22, color: activeNav === item.key ? theme.navActive : theme.navInactive }}>{item.icon}</Text>
              <Text style={[styles.navLabel, { color: activeNav === item.key ? theme.navActive : theme.navInactive }]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  hero: { paddingTop: 16, paddingHorizontal: 20, paddingBottom: 32 },
  heroTop: { justifyContent: 'space-between', alignItems: 'center' },
  heroGreeting: { color: '#B5D4F4', fontSize: 13 },
  heroName: { color: '#FFFFFF', fontSize: 20, fontWeight: '600', marginTop: 2 },
  iconBtn: { width: 38, height: 38, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  searchCard: { marginHorizontal: 16, marginTop: -18, borderRadius: 16, padding: 16, borderWidth: 0.5, zIndex: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 4 },
  searchTitle: { fontSize: 14, fontWeight: '500', marginBottom: 12 },
  fieldRow: { gap: 8, marginBottom: 8 },
  field: { borderRadius: 10, padding: 10, borderWidth: 0.5 },
  fieldLabel: { fontSize: 11, marginBottom: 3 },
  fieldValue: { fontSize: 14, fontWeight: '500' },
  swapBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  searchBtn: { borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 4 },
  searchBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  content: { padding: 16 },
  promoCard: { borderRadius: 14, padding: 16, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  promoText: { color: '#FFFFFF', fontSize: 13, fontWeight: '500' },
  promoBtn: { borderRadius: 50, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  promoBtnText: { fontSize: 18, fontWeight: '700' },
  sectionHeader: { justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '500' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 50, borderWidth: 0.5 },
  chipDot: { width: 8, height: 8, borderRadius: 4 },
  chipText: { fontSize: 13, fontWeight: '500' },
  tripCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 0.5 },
  tripLogo: { width: 42, height: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tripLogoText: { fontSize: 13, fontWeight: '600' },
  tripInfo: { flex: 1 },
  tripRoute: { fontSize: 14, fontWeight: '500' },
  tripMeta: { fontSize: 12, marginTop: 2 },
  badge: { alignSelf: 'flex-start', borderRadius: 50, paddingHorizontal: 8, paddingVertical: 2, marginTop: 5 },
  badgeText: { fontSize: 11, fontWeight: '500' },
  tripPrice: { fontSize: 14, fontWeight: '600' },
  paymentRow: { gap: 8, marginBottom: 8 },
  payChip: { borderRadius: 12, padding: 12, alignItems: 'center', gap: 6 },
  payChipText: { fontSize: 11, fontWeight: '500', textAlign: 'center' },
  footer: { textAlign: 'center', fontSize: 11, padding: 20 },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', borderTopWidth: 0.5, paddingBottom: 16, paddingTop: 10 },
  navItem: { flex: 1, alignItems: 'center', gap: 3 },
  navLabel: { fontSize: 10, fontWeight: '500' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, borderWidth: 0.5 },
  modalTitle: { fontSize: 17, fontWeight: '600', marginBottom: 16, textAlign: 'center' },
  langItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 0.5 },
  langFlag: { fontSize: 24 },
  langLabel: { flex: 1, fontSize: 16 },
  modalCloseBtn: { marginTop: 16, padding: 12, borderRadius: 12, borderWidth: 0.5, alignItems: 'center' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 0.5 },
  settingLabel: { fontSize: 16 },
  versionText: { textAlign: 'center', fontSize: 12, marginTop: 12, marginBottom: 4 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  centerText: { fontSize: 24, fontWeight: 'bold' },
  centerSubText: { fontSize: 14, marginTop: 10 },
  passagerBtn: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  passagerValue: { fontSize: 32, fontWeight: 'bold', marginHorizontal: 20, minWidth: 60, textAlign: 'center' },
});