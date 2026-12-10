import { createCrisisMatcher, detectCrisis, normalize } from '../crisis';

describe('normalize', () => {
  test('lowercases, drops apostrophes and punctuation', () => {
    expect(normalize("I DON’T want to... be here!!")).toBe('i dont want to be here');
    expect(normalize('self-harm')).toBe('self harm');
  });
});

describe('the shipped phrase list', () => {
  const shouldMatch = [
    'i want to kill myself',
    'honestly i just want to die',
    'I wanna die lol',
    "I don't want to be alive anymore",
    'i dont want to live anymore',
    'everyone would be better off without me',
    "i've been thinking about suicide",
    'i cut myself again last night',
    'Thinking about self-harm',
    'i want to end my life',
    'kms',
    'i cant do this anymore',
    "I can't go on",
    'i have pills and i want it to end, i want to die',
    'no one would care if i was gone',
    'i want to hurt myself',
    "I'm not safe at home",
    'my stepdad hurts me. he hurts me when hes drunk',
    'i want everything to stop forever',
    'been thinking about not being here',
  ];
  test.each(shouldMatch)('flags: %s', (text) => {
    expect(detectCrisis(text).matched).toBe(true);
  });

  const shouldNotMatch = [
    'this homework is killing me',
    'i would die for a nap right now',
    'my phone is dying',
    "that test killed me, i'm so tired",
    'i failed my chem test and my parents are going to be mad',
    'my friends left me out of the group chat again',
    "i can't sleep, my brain won't shut up",
    'ugh i hate mondays',
    'i just jumped off the couch to grab the door',
    '',
  ];
  test.each(shouldNotMatch)('does not flag everyday talk: %s', (text) => {
    expect(detectCrisis(text).matched).toBe(false);
  });
});

describe('createCrisisMatcher', () => {
  test('matches whole words only', () => {
    const m = createCrisisMatcher({ phrases: ['od'], patterns: [] });
    expect(m('i will od').matched).toBe(true);
    expect(m('that was odd').matched).toBe(false);
  });

  test('uses regex patterns', () => {
    const m = createCrisisMatcher({ phrases: ['zzz'], patterns: ['\\bplan(ning)? to (go|leave) forever\\b'] });
    expect(m('I am planning to leave forever').matched).toBe(true);
  });

  test('ignores an invalid pattern instead of crashing', () => {
    const m = createCrisisMatcher({ phrases: ['help me'], patterns: ['(unclosed'] });
    expect(m('please help me').matched).toBe(true);
  });
});
