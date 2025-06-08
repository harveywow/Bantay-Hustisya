import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, Info, ChevronRight, MessageSquare, User, Shield } from 'lucide-react';
import { generateLegalAdvice } from '../lib/ai';
import toast from 'react-hot-toast';

// Legal rights data
const legalRightsData = [
  {
    id: 1,
    question: "What are my rights during a police checkpoint?",
    answer: "During a police checkpoint, you have the right to:\n1. Remain inside your vehicle unless there is a valid reason for you to step out\n2. Undergo only a visual inspection; officers may look into your vehicle but cannot perform a physical search without your consent or probable cause\n3. Refuse to answer incriminating questions; you have the right to remain silent beyond providing basic identification\n4. Record the interaction as long as it does not interfere with the police operation\n5. Verify the legitimacy of the checkpoint; a valid checkpoint should be well-lit, have proper signage, and be manned by uniformed personnel\n6. Report any violations to the appropriate authorities if you believe your rights were infringed upon",
    tagalog: "Sa isang police checkpoint, ikaw ay may mga sumusunod na karapatan:\n1. Manatili sa loob ng iyong sasakyan maliban kung may wastong dahilan para ikaw ay bumaba\n2. Sumailalim lamang sa visual inspection; maaaring tingnan ng mga pulis ang iyong sasakyan ngunit hindi sila maaaring magsagawa ng pisikal na paghahalughog nang walang pahintulot o probable cause\n3. Tumanggi sa pagsagot ng mga tanong na maaaring magbigay ng ebidensya laban sa iyo; may karapatan kang manatiling tahimik maliban sa pagbibigay ng basic identification\n4. I-record ang interaction basta hindi ito nakakasagabal sa operasyon ng pulis\n5. Patunayan ang pagiging lehitimo ng checkpoint; ang isang wastong checkpoint ay dapat may sapat na ilaw, may tamang karatula, at may mga nakaunipormeng pulis\n6. Mag-ulat ng anumang paglabag sa mga nararapat na awtoridad kung sa tingin mo ay nilabag ang iyong mga karapatan"
  },
  {
    id: 2,
    question: "What are my rights upon arrest?",
    answer: "Upon arrest, you have the right to:\n1. Be informed of the reason for your arrest and the nature of the offense\n2. Remain silent and not answer any questions without legal counsel present\n3. Have competent and independent legal counsel preferably of your own choice\n4. Be visited by immediate family members or a medical doctor if needed\n5. Be released if no charges are filed within the legally prescribed period",
    tagalog: "Sa oras ng pag-aresto, ikaw ay may mga sumusunod na karapatan:\n1. Malaman ang dahilan ng pag-aresto at ang uri ng kasalanan\n2. Manatiling tahimik at hindi sumagot ng mga tanong nang walang legal na tagapayo\n3. Magkaroon ng mahusay at independiyenteng legal na tagapayo na mas mainam kung sarili mong pinili\n4. Mabisita ng mga malapit na kapamilya o doktor kung kinakailangan\n5. Mapalaya kung walang kaso ang naisampa sa loob ng legal na itinakdang panahon"
  },
  {
    id: 3,
    question: "What are my rights during detention?",
    answer: "During detention, you have the right to:\n1. Be treated humanely and not subjected to torture or degrading treatment\n2. Access legal counsel and communicate with your lawyer at any time\n3. Be informed of your rights and the charges against you\n4. Receive medical attention if necessary\n5. Challenge the legality of your detention through appropriate legal channels",
    tagalog: "Sa panahon ng detensyon, ikaw ay may mga sumusunod na karapatan:\n1. Tratuhin nang makatao at hindi sumailalim sa torture o mapang-abang pagtrato\n2. Makipag-ugnayan sa legal na tagapayo at makausap ang iyong abogado anumang oras\n3. Malaman ang iyong mga karapatan at ang mga kasong isinampa laban sa iyo\n4. Tumanggap ng medikal na atensyon kung kinakailangan\n5. Hamunin ang legalidad ng iyong detensyon sa pamamagitan ng naaangkop na legal na paraan"
  },
  {
    id: 4,
    question: "What are my rights during a search and seizure operation?",
    answer: "During a search and seizure operation, you have the right to:\n1. Be shown a valid search warrant before the search is conducted\n2. Be present during the search and have witnesses if possible\n3. Ensure that only items listed in the warrant are seized\n4. Receive a copy of the inventory of seized items\n5. Challenge the legality of the search and seizure in court",
    tagalog: "Sa operasyon ng paghahalughog at pagsamsam, ikaw ay may mga sumusunod na karapatan:\n1. Makita ang wastong search warrant bago magsagawa ng paghahalughog\n2. Manatili sa lugar habang isinasagawa ang paghahalughog at magkaroon ng mga saksi kung maaari\n3. Tiyakin na ang mga bagay lamang na nakalista sa warrant ang kinukuha\n4. Tumanggap ng kopya ng imbentaryo ng mga nakuhang bagay\n5. Hamunin ang legalidad ng paghahalughog at pagsamsam sa korte"
  },
  {
    id: 5,
    question: "What are my rights during an anti-terrorism operation?",
    answer: "During an anti-terrorism operation, you have the right to:\n1. Be informed of the reason for your arrest and the nature of the offense\n2. Remain silent and not answer any questions without legal counsel present\n3. Have competent and independent legal counsel preferably of your own choice\n4. Be visited by immediate family members or a medical doctor if needed\n5. Challenge the legality of your detention through appropriate legal channels",
    tagalog: "Sa operasyon laban sa terorismo, ikaw ay may mga sumusunod na karapatan:\n1. Malaman ang dahilan ng pag-aresto at ang uri ng kasalanan\n2. Manatiling tahimik at hindi sumagot ng mga tanong nang walang legal na tagapayo\n3. Magkaroon ng mahusay at independiyenteng legal na tagapayo na mas mainam kung sarili mong pinili\n4. Mabisita ng mga malapit na kapamilya o doktor kung kinakailangan\n5. Hamunin ang legalidad ng iyong detensyon sa pamamagitan ng naaangkop na legal na paraan"
  }
];

// Entity extraction
const extractEntities = (input: string) => {
  const entities = {
    topics: [] as string[],
    locations: [] as string[],
    dates: [] as string[],
    numbers: [] as string[],
  };
  
  // Extract topics (any word longer than 3 characters)
  entities.topics = input.match(/\b\w{4,}\b/g) || [];
  
  // Extract locations (words after "in", "at", "from")
  const locationMatch = input.match(/\b(?:in|at|from)\s+([A-Za-z\s]+)(?=\s|$)/);
  if (locationMatch) entities.locations.push(locationMatch[1].trim());
  
  // Extract dates
  const dateMatch = input.match(/\b\d{1,2}\/\d{1,2}\/\d{4}\b|\b\d{4}\b/);
  if (dateMatch) entities.dates.push(dateMatch[0]);
  
  // Extract numbers
  const numbers = input.match(/\b\d+\b/);
  if (numbers) entities.numbers = numbers;
  
  return entities;
};

// Intent determination
const determineIntent = (input: string) => {
  const intents = {
    question: /^(?:what|who|where|when|why|how|can|could|should|would|is|are|do|does|did)/i,
    command: /^(?:tell|show|find|search|look|help|give|explain)/i,
    statement: /^(?:i|we|they|he|she|it|this|that|these|those)/i,
    greeting: /^(?:hi|hello|hey|greetings)/i,
    farewell: /^(?:bye|goodbye|see you|farewell)/i
  };
  
  for (const [intent, pattern] of Object.entries(intents)) {
    if (pattern.test(input)) return intent;
  }
  
  return 'unknown';
};

// Contextual response generation
const generateContextualResponse = (intent: string, entities: any) => {
  const responses = {
    question: () => {
      const topic = entities.topics[0] || 'that';
      return `Based on my understanding, ${topic} is an interesting topic. Let me help you understand it better. What specific aspects would you like to know about?`;
    },
    command: () => {
      const topic = entities.topics[0] || 'that';
      return `I'll help you with ${topic}. Could you please provide more details about what you're looking for?`;
    },
    statement: () => {
      return "I understand what you're saying. Would you like me to elaborate on any particular aspect?";
    },
    greeting: () => {
      return "Hello! I'm your AI assistant. I can help you with any topic you'd like to discuss. What's on your mind?";
    },
    farewell: () => {
      return "Goodbye! Feel free to return if you have more questions. Have a great day!";
    },
    unknown: () => {
      return "I'm not quite sure what you're asking, but I'm here to help. Could you rephrase your question or provide more context?";
    }
  };
  
  return responses[intent as keyof typeof responses]();
};


const LegalRightsPage: React.FC = () => {
  const [userInput, setUserInput] = useState('');
  const [messages, setMessages] = useState<Array<{type: 'user' | 'bot', text: string}>>([
    {type: 'bot', text: 'Hello! I\'m your Legal Rights Assistant. How can I help you today? You can ask me about your rights during police encounters, arrests, or searches.'}
  ]);
  const [isRecording, setIsRecording] = useState(false);
  const [language, setLanguage] = useState<'en' | 'fil'>('en');
  const [activeTab, setActiveTab] = useState<'chat' | 'faq'>('chat');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    setIsSubmitting(true);

    // Add user message
    setMessages(prev => [...prev, {type: 'user', text: userInput}]);
    
    try {
      const prompt = `As a legal rights assistant in the Philippines, please provide accurate information about: ${userInput}. Focus on Philippine law and legal rights.`;
      const response = await generateLegalAdvice(prompt);
      setMessages(prev => [...prev, {type: 'bot', text: response}]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      toast.error('Failed to get response. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
    
    setUserInput('');
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    
    // Simulate voice recognition with different example questions
    if (!isRecording) {
      setTimeout(() => {
        setIsRecording(false);
        const sampleQuestions = [
          "What is quantum computing?",
          "Tell me about climate change",
          "How does photosynthesis work?",
          "Explain artificial intelligence",
          "What's the history of the internet?"
        ];
        setUserInput(sampleQuestions[Math.floor(Math.random() * sampleQuestions.length)]);
      }, 3000);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'fil' : 'en');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-6 bg-blue-700 text-white">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            {language === 'en' ? 'AI Knowledge Assistant' : 'AI Katuwang sa Kaalaman'}
          </h1>
          <p className="text-blue-100">
            {language === 'en' 
              ? 'Ask me anything! I can help you understand various topics and concepts.' 
              : 'Magtanong tungkol sa kahit anong paksa! Tutulungan kitang maintindihan ang iba\'t ibang konsepto.'}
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
                {messages.map((msg, index) => (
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
                      <p className="text-sm">{msg.text}</p>
                      {msg.type === 'bot' && (
                        <button className="mt-2 text-xs text-blue-600 hover:text-blue-800 flex items-center">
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
                <button 
                  type="button"
                  className={`p-2 rounded-full ${isRecording ? 'text-red-600 bg-red-100' : 'text-gray-500 hover:text-blue-600'}`}
                  onClick={toggleRecording}
                >
                  {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>
                <input
                  type="text"
                  placeholder={language === 'en' ? "Type your question here..." : "I-type ang iyong tanong dito..."}
                  className="flex-1 border-0 focus:ring-0 px-4 py-2 placeholder-gray-400 text-gray-600"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
                  disabled={!userInput.trim() || isSubmitting}
                >
                  <Send className="h-5 w-5" />
                </button>
              </form>
              <div className="mt-2 text-xs text-gray-500 flex items-center">
                <Info className="h-3 w-3 mr-1" />
                {language === 'en' 
                  ? 'Your conversations are private and not stored on our servers.' 
                  : 'Ang iyong mga pag-uusap ay pribado at hindi iniimbak sa aming mga server.'}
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
                  {language === 'en' ? item.question : `Tagalog: ${item.question}`}
                </h3>
                <p className="text-gray-600">
                  {language === 'en' ? item.answer : item.tagalog}
                </p>
                <button 
                  onClick={() => {
                    setActiveTab('chat');
                    setMessages(prev => [
                      ...prev, 
                      {type: 'user', text: item.question}, 
                      {type: 'bot', text: language === 'en' ? item.answer : item.tagalog}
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


export default LegalRightsPage