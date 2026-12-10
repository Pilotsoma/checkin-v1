import { actionUrl } from '../links';

test('call links use tel:', () => {
  expect(actionUrl({ kind: 'call', number: '988' })).toBe('tel:988');
});

test('text links use sms:, with a body where needed', () => {
  expect(actionUrl({ kind: 'text', number: '988' })).toBe('sms:988');
  expect(actionUrl({ kind: 'text', number: '741741', body: 'HOME' }, 'android')).toBe('sms:741741?body=HOME');
  expect(actionUrl({ kind: 'text', number: '741741', body: 'HOME' }, 'ios')).toBe('sms:741741&body=HOME');
});
