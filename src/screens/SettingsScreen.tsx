import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors } from '../theme/colors';
import type { RootStackParamList } from '../types/navigation';
import { LANGUAGE_OPTIONS } from '../i18n/languages';
import type { LanguageCode, LanguageOption } from '../i18n/languages';
import { setLanguage } from '../i18n';
import { saveLanguage } from '../i18n/storage';
import { CheckIcon, ChevronLeftIcon } from '../components/icons';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const [selected, setSelected] = useState<string>(
    i18n.resolvedLanguage ?? i18n.language,
  );

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleSelect = useCallback((code: LanguageCode) => {
    setSelected(code);
    setLanguage(code);
    saveLanguage(code);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: LanguageOption }) => {
      const active = item.code === selected;
      return (
        <Pressable
          onPress={() => handleSelect(item.code)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          accessibilityRole="radio"
          accessibilityState={{ selected: active }}
          accessibilityLabel={item.label}
        >
          <Text style={[styles.rowLabel, active && styles.rowLabelActive]}>
            {item.label}
          </Text>
          {active && <CheckIcon size={18} color={Colors.accent} />}
        </Pressable>
      );
    },
    [handleSelect, selected],
  );

  const keyExtractor = useCallback((item: LanguageOption) => item.code, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.pressed,
          ]}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t('player.back')}
        >
          <ChevronLeftIcon size={20} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>{t('settings.title')}</Text>
      </View>

      <Text style={styles.sectionTitle}>{t('settings.language')}</Text>

      <FlatList
        data={LANGUAGE_OPTIONS}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  headerTitle: {
    flex: 1,
    marginLeft: 12,
    fontSize: 21,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  sectionTitle: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  list: {
    flexGrow: 0,
  },
  listContent: {
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 54,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.separator,
  },
  rowLabel: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  rowLabelActive: {
    color: Colors.accent,
    fontWeight: '600',
  },
});
