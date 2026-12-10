import { Platform } from 'react-native';

import type { ResourceAction } from './content-schema';

/** Build the tel:/sms: link for a crisis line action from content/safety/resources.json. */
export function actionUrl(a: Pick<ResourceAction, 'kind' | 'number' | 'body'>, os: string = Platform.OS) {
  if (a.kind === 'call') return `tel:${a.number}`;
  if (!a.body) return `sms:${a.number}`;
  // iOS wants "&body=", Android and web want "?body=".
  const sep = os === 'ios' ? '&' : '?';
  return `sms:${a.number}${sep}body=${encodeURIComponent(a.body)}`;
}
