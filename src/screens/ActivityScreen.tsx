import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ActivityScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Actividad</Text>
      <Text>Acá va la pregunta/juego diario.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f7f9fc' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
});
