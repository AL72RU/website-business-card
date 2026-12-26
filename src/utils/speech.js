export function speakJapanese(text, rate = 0.9) {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech Synthesis is not supported in this browser');
    return;
  }

  // Останавливаем текущую озвучку, если пользователь нажал на кнопку несколько раз подряд
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = rate; // 0.9 — чуть медленнее обычного, чтобы чётче слышать слоги

  // Пробуем выбрать качественный японский голос, если он установлен в системе
  const voices = window.speechSynthesis.getVoices();
  const jpVoice = voices.find((v) => v.lang.includes('ja'));
  if (jpVoice) {
    utterance.voice = jpVoice;
  }

  window.speechSynthesis.speak(utterance);
}
