import { Stack } from 'expo-router';
import { headerFonts, useTheme } from '@/theme/theme';

export default function AuthLayout() {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        ...headerFonts(theme),
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="connect" options={{ title: '', headerShown: false }} />
      <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
    </Stack>
  );
}
