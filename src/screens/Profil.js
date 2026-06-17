import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal
} from 'react-native';

export default function ProfilScreen({ theme, t, user, onLogout, onThemeChange, currentLang, onLangChange }) {
  const [isEditing, setIsEditing] = useState(false);
  const [newNom, setNewNom] = useState(user?.nom || '');
  const [showLangModal, setShowLangModal] = useState(false);
  const [langue, setLangue] = useState(currentLang || 'fr');
  
  const estSombre = theme?.mode === 'dark';
  const styles = getStyles(estSombre);

  const langues = [
    { code: 'fr', nom: 'Français', drapeau: '🇫🇷' },
    { code: 'sg', nom: 'Sango', drapeau: '🇨🇫' },
    { code: 'en', nom: 'English', drapeau: '🇬🇧' },
    { code: 'ar', nom: 'العربية', drapeau: '🇸🇦' },
    { code: 'ru', nom: 'Русский', drapeau: '🇷🇺' }
  ];

  const handleEditProfile = () => setIsEditing(true);

  const handleSaveProfile = () => {
    if (newNom.trim()) {
      Alert.alert('Succès', 'Profil modifié avec succès !');
      setIsEditing(false);
    } else {
      Alert.alert('Erreur', 'Le nom ne peut pas être vide');
    }
  };

  const handleDeconnexion = () => {
    Alert.alert('Déconnexion', 'Voulez-vous vraiment vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnecter', onPress: () => onLogout && onLogout() }
    ]);
  };

  const handleThemeChange = (mode) => {
    if (onThemeChange) onThemeChange(mode);
  };

  const handleLangChange = (code) => {
    setLangue(code);
    if (onLangChange) onLangChange(code);
    setShowLangModal(false);
  };

  const getInitiales = (nom) => {
    if (!nom) return '?';
    return nom.charAt(0).toUpperCase();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* En-tête du profil */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatar}>{getInitiales(user?.nom)}</Text>
        </View>
        <Text style={styles.userName}>{user?.nom || 'Utilisateur'}</Text>
        <Text style={styles.userPhone}>{user?.telephone || '---'}</Text>
        <TouchableOpacity style={styles.editBtn} onPress={handleEditProfile}>
          <Text style={styles.editBtnText}>✏️ Modifier le profil</Text>
        </TouchableOpacity>
      </View>

      {/* Modal d'édition du profil */}
      <Modal visible={isEditing} transparent animationType="slide" onRequestClose={() => setIsEditing(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: estSombre ? '#1e1e1e' : 'white' }]}>
            <Text style={[styles.modalTitle, { color: estSombre ? 'white' : '#333' }]}>Modifier mon profil</Text>
            <Text style={[styles.modalLabel, { color: estSombre ? '#aaa' : '#666' }]}>Nom complet</Text>
            <TextInput style={[styles.modalInput, { backgroundColor: estSombre ? '#333' : '#f5f5f5', color: estSombre ? 'white' : '#333', borderColor: estSombre ? '#444' : '#ddd' }]} value={newNom} onChangeText={setNewNom} placeholder="Votre nom" placeholderTextColor={estSombre ? '#888' : '#999'} />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalBtn, styles.modalBtnCancel]} onPress={() => setIsEditing(false)}><Text style={styles.modalBtnText}>Annuler</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.modalBtnSave]} onPress={handleSaveProfile}><Text style={styles.modalBtnText}>Enregistrer</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Section Paramètres */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Paramètres</Text>
        
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}><Text style={styles.settingIcon}>🌓</Text><Text style={styles.settingLabel}>{t.theme}</Text></View>
          <View style={styles.settingRight}>
            <View style={styles.themeButtons}>
              <TouchableOpacity style={[styles.themeOption, !estSombre && styles.themeActive]} onPress={() => handleThemeChange('light')}>
                <Text style={styles.themeText}>☀️ {t.clair}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.themeOption, estSombre && styles.themeActive]} onPress={() => handleThemeChange('dark')}>
                <Text style={styles.themeText}>🌙 {t.sombre}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.settingRow} onPress={() => setShowLangModal(true)}>
          <View style={styles.settingLeft}><Text style={styles.settingIcon}>🌍</Text><Text style={styles.settingLabel}>{t.langue}</Text></View>
          <View style={styles.settingRight}>
            <Text style={styles.settingValue}>{langues.find(l => l.code === langue)?.drapeau} {langues.find(l => l.code === langue)?.nom}</Text>
            <Text style={styles.settingArrow}>›</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Modal de sélection de langue */}
      <Modal visible={showLangModal} transparent animationType="slide" onRequestClose={() => setShowLangModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: estSombre ? '#1e1e1e' : 'white' }]}>
            <Text style={[styles.modalTitle, { color: estSombre ? 'white' : '#333' }]}>Choisir votre langue</Text>
            {langues.map((lang) => (
              <TouchableOpacity key={lang.code} style={[styles.langItem, { borderBottomColor: estSombre ? '#333' : '#eee' }, langue === lang.code && styles.langItemActive]} onPress={() => handleLangChange(lang.code)}>
                <Text style={styles.langFlag}>{lang.drapeau}</Text>
                <Text style={[styles.langName, { color: estSombre ? 'white' : '#333' }]}>{lang.nom}</Text>
                {langue === lang.code && <Text style={styles.langCheck}>✓</Text>}
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => setShowLangModal(false)} style={[styles.modalCloseBtn, { borderColor: estSombre ? '#444' : '#ddd' }]}>
              <Text style={{ color: estSombre ? '#aaa' : '#666' }}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Section Informations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ℹ️ À propos</Text>
        <View style={styles.infoRow}><Text style={styles.infoLabel}>Version</Text><Text style={styles.infoValue}>BusRCA 1.0.0</Text></View>
        <View style={styles.infoRow}><Text style={styles.infoLabel}>Date d'inscription</Text><Text style={styles.infoValue}>{user?.dateInscription ? new Date(user.dateInscription).toLocaleDateString() : '---'}</Text></View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleDeconnexion}>
        <Text style={styles.logoutBtnText}>🚪 {t.deconnexion}</Text>
      </TouchableOpacity>
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const getStyles = (estSombre) => {
  const isDark = estSombre === true;
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#121212' : '#f5f5f5' },
    scrollContent: { paddingBottom: 20 },
    header: { alignItems: 'center', padding: 30, backgroundColor: '#0d47a1', borderBottomLeftRadius: 25, borderBottomRightRadius: 25 },
    avatarContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    avatar: { fontSize: 40, fontWeight: 'bold', color: 'white' },
    userName: { fontSize: 22, fontWeight: 'bold', color: 'white', marginBottom: 4 },
    userPhone: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginBottom: 16 },
    editBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20 },
    editBtnText: { color: 'white', fontSize: 14, fontWeight: '500' },
    section: { backgroundColor: isDark ? '#1e1e1e' : 'white', margin: 15, marginTop: 15, padding: 15, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: isDark ? 'white' : '#333' },
    settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: isDark ? '#333' : '#eee' },
    settingLeft: { flexDirection: 'row', alignItems: 'center' },
    settingIcon: { fontSize: 20, marginRight: 12 },
    settingLabel: { fontSize: 16, color: isDark ? 'white' : '#333' },
    settingRight: { flexDirection: 'row', alignItems: 'center' },
    settingValue: { fontSize: 14, color: isDark ? '#aaa' : '#666', marginRight: 8 },
    settingArrow: { fontSize: 18, color: isDark ? '#aaa' : '#666' },
    themeButtons: { flexDirection: 'row', gap: 10 },
    themeOption: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, backgroundColor: isDark ? '#333' : '#e0e0e0' },
    themeActive: { backgroundColor: '#0d47a1' },
    themeText: { fontSize: 14, color: isDark ? 'white' : '#333' },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
    infoLabel: { fontSize: 14, color: isDark ? '#aaa' : '#666' },
    infoValue: { fontSize: 14, fontWeight: '500', color: isDark ? 'white' : '#333' },
    logoutBtn: { backgroundColor: '#dc3545', marginHorizontal: 15, marginTop: 15, marginBottom: 10, padding: 15, borderRadius: 12, alignItems: 'center' },
    logoutBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    bottomSpacer: { height: 80 },
    modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalCard: { borderRadius: 20, padding: 20, width: '85%', borderWidth: 0.5 },
    modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
    modalLabel: { fontSize: 14, marginBottom: 5 },
    modalInput: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 16, marginBottom: 20 },
    modalButtons: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
    modalBtn: { flex: 1, padding: 12, borderRadius: 10, alignItems: 'center' },
    modalBtnCancel: { backgroundColor: '#dc3545' },
    modalBtnSave: { backgroundColor: '#0d47a1' },
    modalBtnText: { color: 'white', fontWeight: 'bold' },
    langItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 0.5 },
    langItemActive: { backgroundColor: isDark ? '#0c2744' : '#e6f1fb', borderRadius: 10, paddingHorizontal: 10 },
    langFlag: { fontSize: 24, marginRight: 12 },
    langName: { flex: 1, fontSize: 16 },
    langCheck: { fontSize: 18, color: '#0d47a1' },
    modalCloseBtn: { marginTop: 16, padding: 12, borderRadius: 12, borderWidth: 0.5, alignItems: 'center' },
  });
};