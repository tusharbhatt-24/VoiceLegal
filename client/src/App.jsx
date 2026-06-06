import { useState, useCallback } from 'react';
import { LangProvider } from './context/LangContext';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ChatInterface from './components/ChatInterface';
import KnowledgeCards from './components/KnowledgeCards';
import LegalAidMap from './components/LegalAidMap';
import HelplineSection from './components/HelplineSection';
import Footer from './components/Footer';
import './index.css';

export default function App() {
  // Lifted state: pending question from KnowledgeCards → ChatInterface
  const [pendingQuestion, setPendingQuestion] = useState(null);

  const handleAskQuestion = useCallback((question) => {
    setPendingQuestion(question);
    // Scroll to chat
    setTimeout(() => {
      document.getElementById('assistant')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  }, []);

  return (
    <LangProvider>
      <div style={{ minHeight: '100vh' }}>
        {/* Animated background mesh */}
        <div className="bg-mesh" />

        <Navbar />
        <HeroSection />
        <ChatInterface
          pendingQuestion={pendingQuestion}
          onPendingConsumed={() => setPendingQuestion(null)}
        />
        <KnowledgeCards onAskQuestion={handleAskQuestion} />
        <LegalAidMap />
        <HelplineSection />
        <Footer />
      </div>
    </LangProvider>
  );
}
