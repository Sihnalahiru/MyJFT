export function canSpeakJapanese(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakJapanese(text: string, rate = 0.9, onEnd?: () => void): void {
  if (!canSpeakJapanese() || !text.trim()) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const cleanText = text.replace(/\[([^\]]+)\]/g, '$1').replace(/^[A-Za-z上司\u3040-\u30ff\u4e00-\u9faf]+:\s*/gm, '');
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'ja-JP';
  utterance.rate = rate;

  const voices = window.speechSynthesis.getVoices();
  const jpVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
  if (jpVoice) {
    utterance.voice = jpVoice;
  }

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (canSpeakJapanese()) {
    window.speechSynthesis.cancel();
  }
}
