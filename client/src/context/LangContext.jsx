import { createContext, useContext, useState } from 'react';

const LangContext = createContext();

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState('en');
  const toggle = () => setLang(l => l === 'en' ? 'hi' : 'en');
  const t = (en, hi) => lang === 'hi' ? hi : en;

  return (
    <LangContext.Provider value={{ lang, setLang, toggle, t }}>
      <div className={lang === 'hi' ? 'lang-hi' : ''}>
        {children}
      </div>
    </LangContext.Provider>
  );
};

export const useLang = () => useContext(LangContext);
