import { Redirect } from 'expo-router';
import { Bookmark, Moon, Settings, Sun } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { HeartMark } from '@/components/HeartMark';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { DraftTag, Tag } from '@/components/Tag';
import { Text } from '@/components/Text';
import {
  ThemeProvider,
  colors,
  fontSize,
  palette,
  radii,
  useStyles,
  useTheme,
  type ColorScheme,
  type TextVariant,
  type Theme,
} from '@/theme';

/** Hidden screen (dev builds only): every token and core component in one place. */
export default function StyleguideRoute() {
  const [scheme, setScheme] = useState<ColorScheme>('light');
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <ThemeProvider forceScheme={scheme}>
      <Styleguide scheme={scheme} toggle={() => setScheme(scheme === 'light' ? 'dark' : 'light')} />
    </ThemeProvider>
  );
}

const variants: TextVariant[] = [
  'display',
  'title',
  'heading',
  'reply',
  'lead',
  'body',
  'bodyStrong',
  'writing',
  'label',
  'small',
  'caption',
];

function Styleguide({ scheme, toggle }: { scheme: ColorScheme; toggle: () => void }) {
  const t = useTheme();
  const s = useStyles(styles);
  const [picked, setPicked] = useState<string[]>(['Friends']);
  const togglePick = (l: string) => setPicked((p) => (p.includes(l) ? p.filter((x) => x !== l) : [...p, l]));

  return (
    <Screen back>
      <View style={s.stack}>
        <View style={s.titleRow}>
          <View style={s.flex}>
            <Text variant="overline" color="textSoft">
              DEV
            </Text>
            <Text variant="title" accessibilityRole="header">
              Styleguide
            </Text>
          </View>
          <IconButton icon={scheme === 'light' ? Moon : Sun} label="Toggle dark mode" onPress={toggle} outlined />
        </View>

        <Section title="Brand palette">
          <View style={s.swatches}>
            {Object.entries(palette).map(([name, hex]) => (
              <Swatch key={name} name={name} hex={hex} />
            ))}
          </View>
        </Section>

        <Section title={`Semantic colors (${scheme})`}>
          <View style={s.swatches}>
            {Object.entries(colors[scheme]).map(([name, hex]) => (
              <Swatch key={name} name={name} hex={hex} />
            ))}
          </View>
        </Section>

        <Section title="Type">
          <View style={s.typeList}>
            {variants.map((v) => (
              <View key={v} style={s.typeRow}>
                <Text variant="caption" color="textSoft">
                  {v} · {t.text[v].fontSize}
                </Text>
                <Text variant={v}>{v === 'display' || v === 'title' ? 'Hey Sai.' : "How's tonight going?"}</Text>
              </View>
            ))}
            <Text variant="caption" color="textSoft">
              Scale: {Object.values(fontSize).join(' / ')}
            </Text>
          </View>
        </Section>

        <Section title="Buttons">
          <View style={s.wrap}>
            <Button label="Start" onPress={() => {}} />
            <Button label="Save it" variant="secondary" icon={Bookmark} onPress={() => {}} />
            <Button label="Not now" variant="quiet" onPress={() => {}} />
            <Button label="Disabled" disabled onPress={() => {}} />
          </View>
          <Button label="Block primary" block onPress={() => {}} />
          <View style={s.wrap}>
            <IconButton icon={Settings} label="Settings" onPress={() => {}} />
            <IconButton icon={Bookmark} label="Bookmark" outlined onPress={() => {}} />
          </View>
        </Section>

        <Section title="Chips">
          <View style={s.wrap}>
            {['School stress', 'Friends', 'Family', 'Feeling anxious', 'Can’t sleep'].map((l) => (
              <Chip key={l} label={l} selected={picked.includes(l)} onToggle={() => togglePick(l)} />
            ))}
          </View>
        </Section>

        <Section title="Cards & tags">
          <Card>
            <View style={s.cardInner}>
              <View style={s.wrap}>
                <Tag label="Breathing" />
                <Tag label="2 min" tone="outline" />
                <Tag label="CBT" tone="outline" />
                <DraftTag status="draft" />
              </View>
              <Text variant="heading">Breathe in a square</Text>
              <Text color="textSoft">In, hold, out, hold. Four counts each.</Text>
            </View>
          </Card>
          <Card raised>
            <Text variant="heading">Raised card</Text>
            <Text color="textSoft">The single soft shadow token. Used rarely.</Text>
          </Card>
          <Card tinted>
            <Text variant="reply">yeah, that would get to me too.</Text>
          </Card>
        </Section>

        <Section title="Heart mark">
          <View style={s.wrap}>
            <View style={s.heartTile}>
              <HeartMark size={88} />
            </View>
            <HeartMark size={56} />
            <HeartMark size={32} strokeWidth={8} />
          </View>
        </Section>

        <Section title="Radii & spacing">
          <View style={s.wrap}>
            {Object.entries(radii).map(([name, r]) => (
              <View key={name} style={[s.radius, { borderRadius: Math.min(r, 32) }]}>
                <Text variant="caption">{name}</Text>
              </View>
            ))}
          </View>
          <View style={s.spaceList}>
            {Object.entries(t.spacing).map(([name, v]) => (
              <View key={name} style={s.spaceRow}>
                <Text variant="caption" color="textSoft" style={s.spaceLabel}>
                  {name} {v}
                </Text>
                <View style={[s.spaceBar, { width: v }]} />
              </View>
            ))}
          </View>
        </Section>
      </View>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const s = useStyles(styles);
  return (
    <View style={s.section}>
      <Text variant="overline" color="textSoft">
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

function Swatch({ name, hex }: { name: string; hex: string }) {
  const s = useStyles(styles);
  return (
    <View style={s.swatch}>
      <View style={[s.chipColor, { backgroundColor: hex }]} />
      <Text variant="caption">{name}</Text>
      <Text variant="caption" color="textSoft">
        {hex}
      </Text>
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    stack: { gap: t.spacing.section },
    titleRow: { flexDirection: 'row', alignItems: 'flex-end' },
    section: { gap: t.spacing.md },
    swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.md },
    swatch: { width: 96, gap: t.spacing.xxs },
    chipColor: {
      height: 56,
      borderRadius: t.radii.chip,
      borderWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
    },
    typeList: { gap: t.spacing.md },
    typeRow: { gap: t.spacing.xxs },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.xs, alignItems: 'center' },
    cardInner: { gap: t.spacing.xs },
    heartTile: {
      backgroundColor: t.palette.sky,
      borderRadius: t.radii.card + t.spacing.xxs,
      padding: t.spacing.md,
    },
    radius: {
      width: 72,
      height: 56,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.colors.surfaceTint,
    },
    spaceList: { gap: t.spacing.xxs },
    spaceRow: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
    spaceLabel: { width: 88 },
    spaceBar: { height: t.spacing.xs, backgroundColor: t.colors.accent, borderRadius: t.radii.pill },
  });
