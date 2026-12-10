import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { FadeInRise } from '@/components/FadeInRise';
import { useHelp } from '@/components/Help';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { Toggle } from '@/components/Toggle';
import { copy } from '@/lib/copy';
import { detectCrisis } from '@/lib/crisis';
import { useStore } from '@/lib/store';
import type { ThemePreference } from '@/lib/storage';
import { useStyles, useTheme, type Theme } from '@/theme';

export function SettingsScreen() {
  const t = useTheme();
  const s = useStyles(styles);
  const { settings, updateSettings, deleteEverything } = useStore();
  const { openHelp } = useHelp();
  const [name, setName] = useState(settings.name);
  const [confirming, setConfirming] = useState(false);

  const saveName = () => {
    const clean = name.trim();
    if (clean && detectCrisis(clean).matched) {
      openHelp();
      return;
    }
    if (clean !== settings.name) updateSettings({ name: clean });
  };

  return (
    <Screen back>
      <View style={s.stack}>
        <FadeInRise index={0}>
          <Text variant="title" accessibilityRole="header">
            {copy.settings.title}
          </Text>
        </FadeInRise>

        <FadeInRise index={1} style={s.group}>
          <Text variant="bodyStrong">{copy.settings.name}</Text>
          <TextField
            value={name}
            onChangeText={setName}
            onBlur={saveName}
            onSubmitEditing={saveName}
            placeholder={copy.onboarding.namePlaceholder}
            accessibilityLabel={copy.settings.name}
            accessibilityHint={copy.settings.nameHint}
            autoCapitalize="words"
            maxLength={40}
            returnKeyType="done"
          />
          <Text variant="small" color="textSoft">
            {copy.settings.nameHint}
          </Text>
        </FadeInRise>

        <FadeInRise index={2} style={s.rows}>
          <Toggle
            label={copy.settings.voice}
            hint={copy.settings.voiceHint}
            value={settings.voice}
            onChange={(voice) => updateSettings({ voice })}
          />
          <View style={s.divider} />
          <Toggle
            label={copy.settings.haptics}
            hint={copy.settings.hapticsHint}
            value={settings.haptics}
            onChange={(haptics) => updateSettings({ haptics })}
          />
        </FadeInRise>

        <FadeInRise index={3} style={s.group}>
          <Text variant="bodyStrong">{copy.settings.theme}</Text>
          <Segmented<ThemePreference>
            accessibilityLabel={copy.settings.theme}
            value={settings.theme}
            onChange={(theme) => updateSettings({ theme })}
            options={[
              { value: 'system', label: copy.settings.themeSystem },
              { value: 'light', label: copy.settings.themeLight },
              { value: 'dark', label: copy.settings.themeDark },
            ]}
          />
        </FadeInRise>

        <FadeInRise index={4} style={s.group}>
          <PressableScale
            accessibilityRole="link"
            accessibilityLabel={copy.settings.about}
            onPress={() => router.push('/about')}
            style={s.link}
          >
            <Text variant="bodyStrong">{copy.settings.about}</Text>
            <ArrowRight size={t.icon.size.sm} color={t.colors.textSoft} strokeWidth={t.icon.strokeWidth} />
          </PressableScale>
          <Text variant="small" color="textSoft">
            {copy.settings.privacy}
          </Text>
        </FadeInRise>

        <FadeInRise index={5} style={s.group}>
          <Button label={copy.settings.deleteAll} variant="secondary" onPress={() => setConfirming(true)} />
          <Text variant="small" color="textSoft">
            {copy.settings.deleteAllHint}
          </Text>
        </FadeInRise>
      </View>

      <ConfirmDialog
        visible={confirming}
        title={copy.settings.deleteConfirmTitle}
        body={copy.settings.deleteConfirmBody}
        confirmLabel={copy.settings.deleteConfirm}
        onCancel={() => setConfirming(false)}
        onConfirm={async () => {
          setConfirming(false);
          await deleteEverything();
          if (router.canDismiss()) router.dismissAll();
          router.replace('/onboarding');
        }}
      />
    </Screen>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    stack: { gap: t.spacing.section },
    group: { gap: t.spacing.xs },
    rows: {
      borderTopWidth: t.borderWidth.hairline,
      borderBottomWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
    },
    divider: { height: t.borderWidth.hairline, backgroundColor: t.colors.line },
    link: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: t.hitTarget + t.spacing.xs,
      borderBottomWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
    },
  });
