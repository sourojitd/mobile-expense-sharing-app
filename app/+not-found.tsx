import { Link, Stack } from 'expo-router';
import { View, Text } from 'react-native';
import { COLORS } from '../src/utils/constants';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: COLORS.foreground }}>
          This screen doesn't exist.
        </Text>
        <Link href="/" style={{ marginTop: 15, paddingVertical: 15 }}>
          <Text style={{ fontSize: 14, color: COLORS.indigo }}>Go to home screen</Text>
        </Link>
      </View>
    </>
  );
}
