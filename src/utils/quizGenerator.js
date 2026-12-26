import { JAPANESE_WORDS, KANJI_LIST } from '../objects/constants';

export const QUESTION_TYPES = [
  { id: 'WORD_JP_TO_RU', label: 'Japanese → Russian' },
  { id: 'WORD_RU_TO_JP', label: 'Russian → Japanese' },
  { id: 'KANJI_TO_KANA', label: 'Kanji → Reading' },
  { id: 'KANA_TO_KANJI', label: 'Reading → Kanji' },
];

export const DEFAULT_SETTINGS = {
  WORD_JP_TO_RU: { input: 'buttons', audio: 'text' },
  WORD_RU_TO_JP: { input: 'buttons', audio: 'text' },
  KANJI_TO_KANA: { input: 'buttons', audio: 'text' },
  KANA_TO_KANJI: { input: 'buttons', audio: 'text' },
};

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getDistractors(pool, excludeList, count = 3) {
  const filtered = pool.filter((item) => !excludeList.includes(item));
  return shuffle(Array.from(new Set(filtered))).slice(0, count);
}

export function generateQuestion(settings = DEFAULT_SETTINGS) {
  const enabledEntries = Object.entries(settings);
  const pool = enabledEntries.length > 0 ? enabledEntries : Object.entries(DEFAULT_SETTINGS);

  const [randomType, config] = pool[Math.floor(Math.random() * pool.length)];

  // Поддержка старого формата из localStorage на случай миграции
  const inputMode = typeof config === 'object' ? config.input : config;
  const audioMode = typeof config === 'object' ? config.audio : 'text';

  const isTyping =
    inputMode === 'typing' || (inputMode === 'random' && Math.random() > 0.5);

  const isListening =
    audioMode === 'audio' || (audioMode === 'random' && Math.random() > 0.5);

  switch (randomType) {
    case 'WORD_JP_TO_RU': {
      const target = JAPANESE_WORDS[Math.floor(Math.random() * JAPANESE_WORDS.length)];
      const allTranslations = JAPANESE_WORDS.flatMap((item) => item.translation);
      const rightOption = target.translation[Math.floor(Math.random() * target.translation.length)];
      const wrongOptions = getDistractors(allTranslations, target.translation, 3);

      return {
        type: randomType,
        isTyping,
        isListening,
        label: isListening
          ? (isTyping ? 'Listen & type in Russian:' : 'Listen & translate to Russian:')
          : (isTyping ? 'Type in Russian:' : 'Translate to Russian:'),
        prompt: target.word,
        audioText: target.word,
        options: isTyping ? [] : shuffle([rightOption, ...wrongOptions]),
        correctAnswers: target.translation,
      };
    }

    case 'WORD_RU_TO_JP': {
      const target = JAPANESE_WORDS[Math.floor(Math.random() * JAPANESE_WORDS.length)];
      const allWords = JAPANESE_WORDS.map((item) => item.word);
      const promptRu = target.translation[Math.floor(Math.random() * target.translation.length)];
      const wrongOptions = getDistractors(allWords, [target.word], 3);

      return {
        type: randomType,
        isTyping,
        isListening,
        label: isListening
          ? (isTyping ? 'Listen & type in Japanese:' : 'Listen & select Japanese:')
          : (isTyping ? 'Type in Japanese:' : 'Translate to Japanese:'),
        prompt: promptRu,
        // Озвучиваем японское слово (если нужно озвучивать русский текст, можно сменить язык, но для изучения лучше JP)
        audioText: target.word,
        options: isTyping ? [] : shuffle([target.word, ...wrongOptions]),
        correctAnswers: [target.word],
      };
    }

    case 'KANJI_TO_KANA': {
      const validKanji = KANJI_LIST.filter((k) => k.onyomi.length > 0 || k.kunyomi.length > 0);
      const target = validKanji[Math.floor(Math.random() * validKanji.length)];
      const targetReadings = [...target.onyomi, ...target.kunyomi];
      const allReadings = validKanji.flatMap((k) => [...k.onyomi, ...k.kunyomi]);

      const rightOption = targetReadings[Math.floor(Math.random() * targetReadings.length)];
      const wrongOptions = getDistractors(allReadings, targetReadings, 2);

      return {
        type: randomType,
        isTyping,
        isListening,
        label: isListening
          ? (isTyping ? 'Listen & type reading:' : 'Listen & select reading:')
          : (isTyping ? 'Type kanji reading:' : 'Select kanji reading:'),
        prompt: target.character,
        audioText: targetReadings[0],
        options: isTyping ? [] : shuffle([rightOption, ...wrongOptions]),
        correctAnswers: targetReadings,
      };
    }

    case 'KANA_TO_KANJI':
    default: {
      const validKanji = KANJI_LIST.filter((k) => k.onyomi.length > 0 || k.kunyomi.length > 0);
      const target = validKanji[Math.floor(Math.random() * validKanji.length)];
      const targetReadings = [...target.onyomi, ...target.kunyomi];
      const promptKana = targetReadings[Math.floor(Math.random() * targetReadings.length)];
      const allCharacters = validKanji.map((k) => k.character);
      const wrongOptions = getDistractors(allCharacters, [target.character], 2);

      return {
        type: 'KANA_TO_KANJI',
        isTyping,
        isListening,
        label: isListening
          ? (isTyping ? 'Listen & type the kanji:' : 'Listen & select the kanji:')
          : (isTyping ? 'Type the kanji:' : 'Select the kanji:'),
        prompt: promptKana,
        audioText: promptKana,
        options: isTyping ? [] : shuffle([target.character, ...wrongOptions]),
        correctAnswers: [target.character],
      };
    }
  }
}
