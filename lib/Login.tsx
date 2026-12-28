import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { supabase } from './supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(mode: 'in' | 'up') {
    setBusy(true);
    const creds = { email: email.trim(), password };
    const { data, error } = mode === 'in'
      ? await supabase.auth.signInWithPassword(creds)
      : await supabase.auth.signUp(creds);
    setBusy(false);
    if (error) Alert.alert('Could not continue', error.message);
    else if (!data.session) Alert.alert('Check your email', 'Confirm your address, then log in.');
  }

  const input = 'rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900';

  return (
    <View className="flex-1 justify-center gap-3 px-6">
      <Text className="mb-4 text-3xl font-bold text-teal-900">Plant Attendance</Text>
      <TextInput className={input} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput className={input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <Pressable disabled={busy} onPress={() => submit('in')} className="items-center rounded-lg bg-teal-800 py-3">
        <Text className="text-base font-semibold text-white">Log in</Text>
      </Pressable>
      <Pressable disabled={busy} onPress={() => submit('up')} className="items-center py-3">
        <Text className="text-base text-teal-800">Create account</Text>
      </Pressable>
    </View>
  );
}
