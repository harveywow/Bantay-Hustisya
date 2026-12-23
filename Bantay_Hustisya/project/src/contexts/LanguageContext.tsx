import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'en' | 'fil';

type LanguageContextType = {
  language: Language;
  toggleLanguage: () => void;
  t: (english: string, filipino: string) => string;
};

const STORAGE_KEY = 'bantay-hustisya-language';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem(STORAGE_KEY) === 'fil' ? 'fil' : 'en'
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => setLanguage(prev => (prev === 'en' ? 'fil' : 'en'));
  const t = (english: string, filipino: string) => (language === 'en' ? english : filipino);

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
