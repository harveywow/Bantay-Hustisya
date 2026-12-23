import type { Language } from '../contexts/LanguageContext';

type SpeechRecognitionLike = {
  lang: string;
  onresult: ((event: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const speechLocale = (language: Language) => (language === 'fil' ? 'fil-PH' : 'en-PH');

const getRecognitionClass = () => {
  const speechWindow = window as SpeechWindow;
  return speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
};

export const canListen = () => !!getRecognitionClass();
export const canSpeak = () => 'speechSynthesis' in window;

// Starts listening and returns a function that stops it.
export const listen = (
  language: Language,
  handlers: { onText: (text: string) => void; onError: () => void; onEnd: () => void }
) => {
  const Recognition = getRecognitionClass();
  if (!Recognition) throw new Error('Speech recognition is not supported');
  const recognition = new Recognition();
  recognition.lang = speechLocale(language);
  recognition.onresult = event => handlers.onText(event.results[0][0].transcript);
  recognition.onerror = handlers.onError;
  recognition.onend = handlers.onEnd;
  recognition.start();
  return () => recognition.stop();
};

export const speak = (text: string, language: Language) => {
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = speechLocale(language);
  window.speechSynthesis.speak(utterance);
};
