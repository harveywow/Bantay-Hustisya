import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, Info, ChevronRight, MessageSquare, Shield } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Language } from '../contexts/LanguageContext';
import { answerQuestion, legalRightsData } from '../lib/legalRights';
import { canListen, canSpeak, listen, speak } from '../lib/speech';
import toast from 'react-hot-toast';

type Message = { type: 'user' | 'bot'; text: string; language: Language };

const greeting = {
  en: "Hello! I'm your Legal Rights Assistant. You can ask me about your rights during checkpoints, arrests, detention or searches.",
  fil: 'Kumusta! Ako ang iyong Legal Rights Assistant. Magtanong tungkol sa iyong mga karapatan sa checkpoint, pag-aresto, detensyon o paghahalughog.'
};

const LegalRightsPage: React.FC = () => {
  const [userInput, setUserInput] = useState('');
  const { language, toggleLanguage } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'faq'>('chat');
  const stopListening = useRef<(() => void) | null>(null);
  const shownMessages: Message[] = [{ type: 'bot', text: greeting[language], language }, ...messages];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages]);

  useEffect(() => () => {
    stopListening.current?.();
    if (canSpeak()) window.speechSynthesis.cancel();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const question = userInput.trim();
    if (!question) return;
    setMessages(prev => [
      ...prev,
      { type: 'user', text: question, language },
      { type: 'bot', text: answerQuestion(question, language), language }
    ]);
    setUserInput('');
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopListening.current?.();
      return;
    }
    setIsRecording(true);
    stopListening.current = listen(language, {
      onText: setUserInput,
      onError: () => toast.error(language === 'en' ? 'Could not hear you. Please try again.' : 'Hindi kita marinig. Pakisubukan muli.'),
      onEnd: () => setIsRecording(false)
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-6 bg-blue-700 text-white">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            {language === 'en' ? 'Alam Mo Ba? Legal Rights Assistant' : 'Alam Mo Ba? Katuwang sa Karapatan'}
          </h1>
          <p className="text-blue-100">
            {language === 'en' 
              ? 'Ask about your rights during checkpoints, arrests, detention and searches.' 
              : 'Magtanong tungkol sa iyong mga karapatan sa checkpoint, pag-aresto, detensyon at paghahalughog.'}
          </p>
        </div>
        
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              className={`px-6 py-3 font-medium text-sm flex items-center ${
                activeTab === 'chat' 
                  ? 'border-b-2 border-blue-600 text-blue-600' 
                  : 'text-gray-500 hover:text-blue-600'
              }`}
              onClick={() => setActiveTab('chat')}
            >
              <MessageSquare size={18} className="mr-2" />
              {language === 'en' ? 'Chat Assistant' : 'Chat Assistant'}
            </button>
            <button
              className={`px-6 py-3 font-medium text-sm flex items-center ${
                activeTab === 'faq' 
                  ? 'border-b-2 border-blue-600 text-blue-600' 
                  : 'text-gray-500 hover:text-blue-600'
              }`}
              onClick={() => setActiveTab('faq')}
            >
              <Info size={18} className="mr-2" />
              {language === 'en' ? 'Common Questions' : 'Mga Karaniwang Tanong'}
            </button>
            <div className="ml-auto flex items-center px-4">
              <button
                onClick={toggleLanguage}
                className="flex items-center text-sm font-medium text-gray-500 hover:text-blue-600"
              >
                {language === 'en' ? 'Filipino' : 'English'}
              </button>
            </div>
          </div>
        </div>
        
        {activeTab === 'chat' ? (
          <>
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto" style={{height: '60vh'}}>
              <div className="space-y-4">
                {shownMessages.map((msg, index) => (
                  <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`
                      max-w-xs md:max-w-md p-3 rounded-lg 
                      ${msg.type === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-none' 
                        : 'bg-gray-100 text-gray-800 rounded-bl-none'}
                    `}>
                      <div className="flex items-start mb-1">
                        {msg.type === 'bot' && (
                          <Shield className="h-5 w-5 mr-1 text-blue-600" />
                        )}
                        <span className="text-xs font-semibold">
                          {msg.type === 'user' ? 'You' : 'Legal Assistant'}
                        </span>
                      </div>
                      <p className="text-sm whitespace-pre-line">{msg.text}</p>
                      {msg.type === 'bot' && canSpeak() && (
                        <button
                          type="button"
                          onClick={() => speak(msg.text, msg.language)}
                          className="mt-2 text-xs text-blue-600 hover:text-blue-800 flex items-center">
                          <Volume2 size={14} className="mr-1" />
                          {language === 'en' ? 'Listen' : 'Pakinggan'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>
            
            <div className="border-t border-gray-200 p-4">
              <form onSubmit={handleSubmit} className="flex items-center">
                {canListen() && <button 
                  type="button"
                  aria-label={isRecording ? 'Stop recording' : 'Ask by voice'}
                  className={`p-2 rounded-full ${isRecording ? 'text-red-600 bg-red-100' : 'text-gray-500 hover:text-blue-600'}`}
                  onClick={toggleRecording}
                >
                  {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>}
                <input
                  type="text"
                  placeholder={language === 'en' ? "Type your question here..." : "I-type ang iyong tanong dito..."}
                  className="flex-1 border-0 focus:ring-0 px-4 py-2 placeholder-gray-400 text-gray-600"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                />
                <button
                  type="submit"
                  aria-label="Send"
                  className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
                  disabled={!userInput.trim()}
                >
                  <Send className="h-5 w-5" />
                </button>
              </form>
              <div className="mt-2 text-xs text-gray-500 flex items-center">
                <Info className="h-3 w-3 mr-1" />
                {language === 'en' 
                  ? 'Typed questions stay on your device. Voice input may be processed by your browser\'s speech service. This is general information, not legal advice.' 
                  : 'Nananatili sa iyong device ang mga tina-type na tanong. Maaaring iproseso ng speech service ng iyong browser ang boses. Pangkalahatang impormasyon ito, hindi legal na payo.'}
              </div>
            </div>
          </>
        ) : (
          <div className="p-6 divide-y divide-gray-200">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                {language === 'en' ? 'Frequently Asked Questions' : 'Mga Karaniwang Tanong'}
              </h2>
              <p className="text-gray-600">
                {language === 'en' 
                  ? 'Browse common questions about your legal rights in the Philippines.' 
                  : 'Mag-browse ng mga karaniwang tanong tungkol sa iyong mga legal na karapatan sa Pilipinas.'}
              </p>
            </div>
            
            {legalRightsData.map(item => (
              <div key={item.id} className="py-6">
                <h3 className="text-lg font-medium text-gray-900 mb-3">
                  {language === 'en' ? item.question : item.questionFil}
                </h3>
                <p className="text-gray-600 whitespace-pre-line">
                  {language === 'en' ? item.answer : item.answerFil}
                </p>
                <button 
                  onClick={() => {
                    setActiveTab('chat');
                    setMessages(prev => [
                      ...prev, 
                      { type: 'user', text: language === 'en' ? item.question : item.questionFil, language },
                      { type: 'bot', text: language === 'en' ? item.answer : item.answerFil, language }
                    ]);
                  }}
                  className="mt-4 inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
                >
                  {language === 'en' ? 'Ask in chat' : 'Itanong sa chat'}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};


export default LegalRightsPage;
