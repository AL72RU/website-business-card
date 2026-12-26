/**
 * @typedef {Object} KanjiItem
 * @property {number} id
 * @property {string} character
 * @property {string[]} onyomi
 * @property {string[]} kunyomi
 * @property {string[]} meaning
 */

/** @type {KanjiItem[]} */
export const KANJI_LIST = [
  { id: 0, character: '私', onyomi: [], kunyomi: ['わたし'], meaning: ['Я', 'Личный'] },
  { id: 1, character: '学', onyomi: [], kunyomi: ['がく'], meaning: ['Учёба'] },
  { id: 2, character: '生', onyomi: [], kunyomi: ['せい'], meaning: ['Жизнь', 'Рождение'] },
];

/**
 * @typedef {Object} JapaneseWord
 * @property {number} id
 * @property {string} word
 * @property {string} transcription
 * @property {string[]} translation
 */

/** @type {JapaneseWord[]} */
export const JAPANESE_WORDS = [
  { id: 0, word: '私', transcription: 'wa-ta-shi', translation: ['Я'] },
  { id: 1, word: 'はじめまして', transcription: 'ha-ji-me-ma-shi-te', translation: ['Приятно познакомиться'] },
  { id: 2, word: 'です', transcription: 'de-su', translation: ['Частица вежливости'] },
  { id: 3, word: 'よろしく', transcription: 'yo-ro-shi-ku', translation: ['Благосклонно', 'Хорошо'] },
  { id: 4, word: 'お願いします', transcription: 'o-ne-ga-i-shi-ma-su', translation: ['Пожалуйста (просьба)', 'Прошу', 'Рассчитываю на вас'] },
  { id: 5, word: 'こちらこそ', transcription: 'ko-chi-ra-ko-so', translation: ['Мне тоже', 'Взаимно'] },
  { id: 6, word: '学生', transcription: 'ga-ku-se-i', translation: ['Студент', 'Учащийся'] },
];
