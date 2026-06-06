import { useState, useCallback, useRef } from 'react';
import { streamChat } from '../services/api';

const genId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export const useChat = () => {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const sessionIdRef = useRef(genId());

  const sendMessage = useCallback(async (text, language = 'en') => {
    if (!text.trim() || isStreaming) return;

    setError(null);
    const userMsg = { id: genId(), role: 'user', content: text, language, timestamp: new Date() };
    const aiMsgId = genId();

    setMessages(prev => [
      ...prev,
      userMsg,
      { id: aiMsgId, role: 'assistant', content: '', language, timestamp: new Date(), streaming: true },
    ]);

    setIsStreaming(true);

    // Build history for context
    const history = messages.slice(-8).map(m => ({
      role: m.role,
      content: m.content,
    }));

    await streamChat({
      message: text,
      sessionId: sessionIdRef.current,
      language,
      history,
      onDelta: (delta, fullText) => {
        setMessages(prev =>
          prev.map(m => m.id === aiMsgId ? { ...m, content: fullText } : m)
        );
      },
      onDone: (fullText) => {
        setMessages(prev =>
          prev.map(m => m.id === aiMsgId ? { ...m, content: fullText, streaming: false } : m)
        );
        setIsStreaming(false);
      },
      onError: (err) => {
        setError(err);
        setMessages(prev =>
          prev.map(m =>
            m.id === aiMsgId
              ? { ...m, content: `⚠️ Error: ${err}`, streaming: false, isError: true }
              : m
          )
        );
        setIsStreaming(false);
      },
    });
  }, [messages, isStreaming]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    sessionIdRef.current = genId();
    setError(null);
  }, []);

  return { messages, isStreaming, error, sendMessage, clearMessages, sessionId: sessionIdRef.current };
};
