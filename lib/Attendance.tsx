import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Image, Pressable, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

type CheckIn = { id: number; photo_path: string; checked_in_at: string; url?: string };

export default function Attendance() {
  const [items, setItems] = useState<CheckIn[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('attendance')
      .select('id, photo_path, checked_in_at')
      .order('checked_in_at', { ascending: false })
      .limit(30);
    if (error) return Alert.alert('Could not load check-ins', error.message);
    if (!data.length) return setItems([]);
    const signed = await supabase.storage.from('checkins').createSignedUrls(data.map((d) => d.photo_path), 3600);
    setItems(data.map((d, i) => ({ ...d, url: signed.data?.[i]?.signedUrl ?? undefined })));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function checkIn() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return Alert.alert('Allow camera access to check in');
    const shot = await ImagePicker.launchCameraAsync({ cameraType: ImagePicker.CameraType.front, quality: 0.4 });
    if (shot.canceled) return;

    setBusy(true);
    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error('Please log in again.');
      const path = `${data.user.id}/${Date.now()}.jpg`;
      const photo = await (await fetch(shot.assets[0].uri)).arrayBuffer();
      const upload = await supabase.storage.from('checkins').upload(path, photo, { contentType: 'image/jpeg' });
      if (upload.error) throw upload.error;
      const insert = await supabase.from('attendance').insert({ photo_path: path });
      if (insert.error) throw insert.error;
      await load();
    } catch (e) {
      Alert.alert('Check-in failed', e instanceof Error ? e.message : 'Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View className="flex-1 px-5 pt-4">
      <Pressable onPress={() => supabase.auth.signOut()} className="self-end py-2">
        <Text className="text-teal-800">Log out</Text>
      </Pressable>
      <Pressable disabled={busy} onPress={checkIn} className="mb-5 items-center rounded-2xl bg-teal-800 py-8">
        <Text className="text-2xl font-bold text-white">{busy ? 'Saving…' : 'Check in'}</Text>
      </Pressable>
      <FlatList
        data={items}
        keyExtractor={(c) => String(c.id)}
        onRefresh={load}
        refreshing={false}
        ListEmptyComponent={<Text className="text-slate-500">No check-ins yet.</Text>}
        renderItem={({ item }) => (
          <View className="flex-row items-center gap-3 border-b border-slate-200 py-3">
            <Image source={{ uri: item.url }} style={{ width: 56, height: 56, borderRadius: 8 }} />
            <Text className="text-base text-slate-900">{new Date(item.checked_in_at).toLocaleString('en-IN')}</Text>
          </View>
        )}
      />
    </View>
  );
}
