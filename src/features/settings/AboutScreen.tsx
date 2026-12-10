import Constants from 'expo-constants';
import { StyleSheet, View } from 'react-native';

import { CrisisResources } from '@/components/CrisisResources';
import { FadeInRise } from '@/components/FadeInRise';
import { HeartMark } from '@/components/HeartMark';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { reviewers } from '@/lib/content';
import { copy, fill } from '@/lib/copy';
import { useStyles, type Theme } from '@/theme';

export function AboutScreen() {
  const s = useStyles(styles);
  const people = reviewers();

  const sections = [
    { title: copy.about.notTherapyTitle, body: copy.about.notTherapy },
    { title: copy.about.privacyTitle, body: copy.about.privacy },
  ];

  return (
    <Screen back>
      <View style={s.stack}>
        <FadeInRise index={0} style={s.head}>
          <View style={s.mark}>
            <HeartMark size={56} strokeWidth={6} />
          </View>
          <Text variant="title" accessibilityRole="header">
            {copy.about.title}
          </Text>
          <Text variant="lead">{copy.about.mission}</Text>
        </FadeInRise>

        {sections.map((sec, i) => (
          <FadeInRise key={sec.title} index={i + 1} style={s.section}>
            <Text variant="heading" accessibilityRole="header">
              {sec.title}
            </Text>
            <Text>{sec.body}</Text>
          </FadeInRise>
        ))}

        <FadeInRise index={3} style={s.section}>
          <Text variant="heading" accessibilityRole="header">
            {copy.about.resourcesTitle}
          </Text>
          <CrisisResources />
        </FadeInRise>

        <FadeInRise index={4} style={s.section}>
          <Text variant="heading" accessibilityRole="header">
            {copy.about.creditsTitle}
          </Text>
          {people.length ? (
            <>
              <Text>{copy.about.creditsIntro}</Text>
              {people.map((p) => (
                <Text key={p} variant="bodyStrong">
                  {p}
                </Text>
              ))}
            </>
          ) : (
            <Text>{copy.about.creditsNone}</Text>
          )}
        </FadeInRise>

        <Text variant="caption" color="textSoft">
          {fill(copy.about.version, { version: Constants.expoConfig?.version ?? '0.1.0' })}
        </Text>
      </View>
    </Screen>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    stack: { gap: t.spacing.section },
    head: { gap: t.spacing.md },
    mark: { marginLeft: -t.spacing.xs },
    section: { gap: t.spacing.sm },
  });
