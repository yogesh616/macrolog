import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center bg-zinc-950 px-6">
      <Text className="text-4xl font-bold text-zinc-100 mb-2">MacroLog</Text>
      <Text className="text-zinc-400 text-base mb-12">
        Track your calories & macros.
      </Text>

      <Pressable
        onPress={() => router.push('/log')}
        className="bg-emerald-500 active:bg-emerald-600 w-full py-4 rounded-2xl items-center"
      >
        <Text className="text-white font-semibold text-base">+ Add Meal</Text>
      </Pressable>
    </View>
  );
}
