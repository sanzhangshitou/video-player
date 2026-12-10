/**
 * Noir — OLED Dark Video Player
 *
 * @format
 */

import { useEffect, useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { I18nextProvider } from 'react-i18next';
import AppNavigator from './src/navigation/AppNavigator';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { LibraryProvider } from './src/context/LibraryContext';
import { Colors } from './src/theme/colors';
import i18n, { setLanguage } from './src/i18n';
import { loadSavedLanguage } from './src/i18n/storage';

const NavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.background,
    card: Colors.surface,
    text: Colors.textPrimary,
    border: Colors.separator,
    primary: Colors.accent,
    notification: Colors.accent,
  },
};

export default function App() {
  const [languageReady, setLanguageReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadSavedLanguage()
      .then(code => (code && mounted ? setLanguage(code) : undefined))
      .catch(e => console.warn('[i18n] Failed to restore saved language:', e))
      .finally(() => {
        if (mounted) {
          setLanguageReady(true);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (!languageReady) {
    return <View style={styles.boot} />;
  }

  return (
    <ErrorBoundary>
      <I18nextProvider i18n={i18n}>
        <LibraryProvider>
          <SafeAreaProvider>
            <StatusBar
              barStyle="light-content"
              backgroundColor="transparent"
              translucent
            />
            <NavigationContainer theme={NavigationTheme}>
              <AppNavigator />
            </NavigationContainer>
          </SafeAreaProvider>
        </LibraryProvider>
      </I18nextProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
