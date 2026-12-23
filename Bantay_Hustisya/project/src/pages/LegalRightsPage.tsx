import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mic, Square, Volume2 } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { useLanguage } from '../contexts/LanguageContext';
import { findTopic, legalRightsData, rightsOf } from '../lib/legalRights';
import { canListen, canSpeak, listen, speak } from '../lib/speech';

const LegalRightsPage: React.FC = () => {
  const { t, language } = useLanguage();
  const [topicId, setTopicId] = useState<number>(useLocation().state?.topicId ?? legalRightsData[0].id);
  const [question, setQuestion] = useState('');
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const stopListening = useRef<(() => void) | null>(null);
  const answer = useRef<HTMLElement>(null);

  const topic = legalRightsData.find(item => item.id === topicId)!;
  const rights = rightsOf(topic, language);
  const topicQuestion = language === 'en' ? topic.question : topic.questionFil;

  useEffect(() => () => {
    stopListening.current?.();
    if (canSpeak()) window.speechSynthesis.cancel();
  }, []);

  const showTopic = (id: number) => {
    setTopicId(id);
    setMessage('');
    // On a phone the answer sits below the list of situations
    if (window.innerWidth < 1024) requestAnimationFrame(() => answer.current?.scrollIntoView({ block: 'start' }));
  };

  const ask = (text: string) => {
    const found = findTopic(text);
    if (found) {
      showTopic(found.id);
      return;
    }
    setMessage(
      t(
        "I can't answer that one. I only cover the five situations below. For anything else, ask a lawyer or the Public Attorney's Office.",
        "Hindi ko iyan masasagot. Ang limang sitwasyon lang sa ibaba ang saklaw ko. Para sa iba pa, magtanong sa abogado o sa Public Attorney's Office."
      )
    );
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopListening.current?.();
      return;
    }
    setMessage('');
    setIsRecording(true);
    stopListening.current = listen(language, {
      onText: text => {
        setQuestion(text);
        ask(text);
      },
      onError: () => setMessage(t('Could not hear you. Try again or type your question.', 'Hindi kita marinig. Subukan muli o i-type ang tanong.')),
      onEnd: () => setIsRecording(false)
    });
  };

  return (
    <>
      <PageHeader
        title={t('Know your rights before you answer', 'Alamin ang karapatan mo bago sumagot')}
        intro={t('Ask in English or Filipino, or choose your situation.', 'Magtanong sa Filipino o Ingles, o piliin ang sitwasyon mo.')}
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            if (question.trim()) ask(question);
          }}
          className="sheet mt-8 flex max-w-2xl items-center gap-2 p-2 pl-4"
        >
          <label htmlFor="question" className="sr-only">{t('Your question', 'Ang tanong mo')}</label>
          <input
            id="question"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            autoComplete="off"
            placeholder={t('Can they search my phone?', 'Puwede ba nilang halughugin ang phone ko?')}
            className="min-h-[44px] w-full min-w-0 font-typed text-lg placeholder:text-ink-soft/70 focus:outline-none"
          />
          {canListen() && (
            <button
              type="button"
              onClick={toggleRecording}
              aria-label={isRecording ? t('Stop recording', 'Ihinto') : t('Ask by voice', 'Magtanong gamit ang boses')}
              className={`flex h-11 w-11 flex-none items-center justify-center ${isRecording ? 'bg-stamp text-white' : 'text-ink hover:bg-ink-wash'}`}
            >
              {isRecording ? <Square className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
          )}
          <button type="submit" className="btn-ink flex-none">{t('Ask', 'Itanong')}</button>
        </form>
        <p role="status" className="mt-3 max-w-2xl font-semibold text-stamp-dark empty:hidden">{message}</p>
        <p className="mt-3 max-w-2xl text-sm">
          {t(
            'Typed questions stay on your device. If you use the microphone, your browser may send your voice to its speech service.',
            'Nananatili sa device mo ang tina-type na tanong. Kung gagamitin ang mikropono, maaaring ipadala ng browser ang boses mo sa speech service nito.'
          )}
        </p>
      </PageHeader>

      <div className="page grid gap-8 py-12 lg:grid-cols-[1fr_2fr] lg:gap-14">
        <ul className="self-start border-t-2 border-ink">
          {legalRightsData.map(item => (
            <li key={item.id} className="border-b border-ink-line">
              <button
                type="button"
                aria-pressed={item.id === topicId}
                onClick={() => showTopic(item.id)}
                className={`min-h-[56px] w-full px-3 py-3 text-left text-lg font-bold ${item.id === topicId ? 'bg-ink text-white' : 'text-ink hover:bg-ink-wash'}`}
              >
                {item.title[language]}
              </button>
            </li>
          ))}
        </ul>

        <article ref={answer} className="scroll-mt-4" aria-live="polite">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="max-w-xl">{topicQuestion}</h2>
            {canSpeak() && (
              <button type="button" onClick={() => speak([topicQuestion, ...rights].join('. '), language)} className="btn">
                <Volume2 className="h-5 w-5" />
                {t('Listen', 'Pakinggan')}
              </button>
            )}
          </div>
          <ol className="mt-6">
            {rights.map((right, index) => (
              <li key={right} className="grid grid-cols-[3rem_1fr] items-baseline border-t border-ink-line py-4 sm:grid-cols-[4.5rem_1fr]">
                <span className="display text-4xl text-stamp sm:text-5xl">{index + 1}</span>
                <span className="max-w-[58ch] text-lg">{right}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 bg-yellow-light p-5">
            <p className="mr-auto max-w-[44ch] font-semibold">
              {t('Were these rights ignored? Write it down while you remember.', 'Hindi ba sinunod ang mga ito? Isulat habang naaalala mo pa.')}
            </p>
            <Link to="/report-incident" className="btn-stamp">{t('Report it', 'Isumbong')}</Link>
            <Link to="/legal-aid-map" className="link">{t('Find a lawyer', 'Humanap ng abogado')}</Link>
          </div>
        </article>
      </div>
    </>
  );
};

export default LegalRightsPage;
