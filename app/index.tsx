import { Link } from 'expo-router';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';

export default function Home() {
  return (
    <Screen>
      <Text variant="display">Check-In</Text>
      <Link href="/dev/styleguide">
        <Text>Styleguide</Text>
      </Link>
    </Screen>
  );
}
