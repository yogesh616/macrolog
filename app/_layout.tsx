import '../global.css';
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#18181b' },   // zinc-900
        headerTintColor: '#f4f4f5',                     // zinc-100
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: '#09090b' },   // zinc-950
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: 'MacroLog' }}
      />
      <Stack.Screen
        name="log"
        options={{ title: 'Add Meal', presentation: 'modal' }}
      />
    </Stack>
  );
}
