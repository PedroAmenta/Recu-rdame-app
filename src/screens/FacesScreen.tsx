// src/screens/FacesScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image'; // 👈 expo-image
import { supabase } from '../lib/supabase';

type FaceItem = { id: string; name: string; relationship: string; photo_url: string };

export default function FacesScreen() {
  const [faces, setFaces] = useState<FaceItem[]>([]);
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { loadFaces(); }, []);

  async function loadFaces() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setFaces([]); return; }

      const { data, error } = await supabase
        .from('faces')
        .select('id,name,relationship,photo_url')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.log('DBG loadFaces error:', error.message);
        Alert.alert('Error cargando', error.message);
        return;
      }

      // Cache-bust a cada URL (evita “cuadro en blanco” por caché)
      const withBust = (data || []).map((f: any) => ({
        ...f,
        photo_url: f.photo_url ? `${f.photo_url}${f.photo_url.includes('?') ? '&' : '?'}t=${Date.now()}` : ''
      })) as FaceItem[];

      setFaces(withBust);
    } catch (e: any) {
      console.log('DBG loadFaces catch:', e?.message);
      Alert.alert('Error', e?.message ?? 'No se pudo cargar la lista');
    }
  }

  async function pickAndUpload() {
    try {
      if (!name.trim() || !relationship.trim()) {
        Alert.alert('Faltan datos', 'Completá nombre y parentesco.');
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { Alert.alert('Sesión requerida', 'Iniciá sesión para guardar rostros.'); return; }

      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permiso requerido', 'Necesitamos acceso a tus fotos.'); return; }

      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images, // compatible con tu versión
        quality: 0.8,
      });
      if (res.canceled || !res.assets?.length) return;

      setBusy(true);

      // Subir a Storage
      const asset = res.assets[0];
      const file = await (await fetch(asset.uri)).blob(); // si diera tamaño 0, te paso variante con FileSystem
      const fileName = `face_${user.id}_${Date.now()}.jpg`;

      const { data: up, error: upErr } = await supabase
        .storage
        .from('faces')
        .upload(fileName, file, { contentType: 'image/jpeg' });

      if (upErr) { console.log('DBG upload error:', upErr.message); throw upErr; }

      // URL firmada (24h) + cache-bust
      const { data: signed, error: signErr } = await supabase
        .storage
        .from('faces')
        .createSignedUrl(up.path, 60 * 60 * 24);
      if (signErr) throw signErr;

      const photoUrl = `${signed.signedUrl}&t=${Date.now()}`;
      console.log('SIGNED URL:', photoUrl);

      // Insertar fila cumpliendo RLS
      const { error: dbErr } = await supabase
        .from('faces')
        .insert({ user_id: user.id, name, relationship, photo_url: photoUrl });
      if (dbErr) { console.log('DBG insert error:', dbErr.message); throw dbErr; }

      // Refrescar lista desde DB
      await loadFaces();
      setName(''); setRelationship('');
      Alert.alert('Listo', 'Rostro guardado.');
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo guardar');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rostros</Text>

      <View style={styles.form}>
        <TextInput placeholder="Nombre" value={name} onChangeText={setName} style={styles.input} />
        <TextInput placeholder="Parentesco (madre, amigo, etc.)" value={relationship} onChangeText={setRelationship} style={styles.input} />
        <TouchableOpacity style={[styles.btn, busy && { opacity: 0.6 }]} onPress={pickAndUpload} disabled={busy}>
          <Text style={styles.btnText}>{busy ? 'Subiendo…' : 'Elegir foto y guardar'}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        style={{ marginTop: 16 }}
        data={faces}
        keyExtractor={(i) => i.id}
        extraData={faces}
        renderItem={({ item }) => (
          <View style={styles.card}>
<Image
  source={ item.photo_url ? { uri: item.photo_url } : undefined }
  style={styles.avatar}
  contentFit="cover"
  onError={(err: any) => {
    console.log('IMG ERROR:', item.photo_url, err);
  }}
/>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.rel}>{item.relationship}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text>No hay rostros aún.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f9fc', padding: 16 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  form: { gap: 8 },
  input: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb',
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10
  },
  btn: {
    backgroundColor: '#023e8a', padding: 12, borderRadius: 12,
    alignItems: 'center', marginTop: 4
  },
  btnText: { color: '#fff', fontWeight: '700' },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    padding: 12, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: '#eee'
  },
  avatar: { width: 56, height: 56, borderRadius: 12, marginRight: 12, backgroundColor: '#e5e7eb' },
  name: { fontSize: 16, fontWeight: '700' },
  rel: { fontSize: 14, color: '#5b6b7a' },
});
