import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useTheme } from 'next-themes';
import router from 'next/router';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import { Bot, Mic, SendHorizontal, History as HistoryIcon, X, FilePlus, Eraser } from 'lucide-react';
import History from '@/components/chat/History';
import { useTranslation } from 'react-i18next';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type Message = {
  sender: 'user' | 'bot';
  message: string;
  timestamp?: number;
};

const TypingDots = () => (
  <span className="typing-dots">
    <span>.</span><span>.</span><span>.</span>
  </span>
);

const FullScreenChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const { theme } = useTheme();
  const { t: tCommon } = useTranslation('common');
  const inputRef = useRef<HTMLInputElement>(null);
  const chatHistoryRef = useRef<HTMLDivElement>(null); // ✅ Added ref for auto-scroll
  const { setRoutes } = useBreadcrumb();
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [historyUpdated, setHistoryUpdated] = useState(false);

  useEffect(() => {
    setRoutes([{ title: tCommon('menu.Zc-AI'), href: '/chat' }]);
  }, [router.locale]);

  const chatClass = theme === 'light' ? 'chat-light' : 'chat-dark';

  useEffect(() => {
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
      const parsed = JSON.parse(saved);
      setMessages(parsed);
      setHistoryUpdated(prev => !prev);
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('chatHistory', JSON.stringify(messages));
      setHistoryUpdated(prev => !prev);
    }
  }, [messages]);

  // ✅ Auto-scroll effect
  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTo({
        top: chatHistoryRef.current.scrollHeight,
        behavior: 'instant',
      });
    }
  }, [messages, loading]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const messageToSend = input;
    const userMessage: Message = {
      sender: 'user',
      message: messageToSend,
      timestamp: Date.now()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    localStorage.setItem('chatHistory', JSON.stringify(updatedMessages));
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5005/webhooks/rest/webhook', {
        sender: 'user',
        message: messageToSend,
      });

      const botText = res.data?.[0]?.text || 'No response received';

      if (botText.startsWith('http')) {
        router.prefetch(botText).then(() => router.push(botText));
        return;
      }

      const botMessage: Message = {
        sender: 'bot',
        message: botText,
        timestamp: Date.now()
      };
      const updatedMessagesWithBot = [...updatedMessages, botMessage];
      setMessages(updatedMessagesWithBot);
      localStorage.setItem('chatHistory', JSON.stringify(updatedMessagesWithBot));
    } catch (err) {
      console.error(tCommon('ZedneyAI.error'), err);
      const errorMessage: Message = {
        sender: 'bot',
        message: (tCommon('ZedneyAI.error')),
        timestamp: Date.now()
      };
      const updatedMessagesWithError = [...updatedMessages, errorMessage];
      setMessages(updatedMessagesWithError);
      localStorage.setItem('chatHistory', JSON.stringify(updatedMessagesWithError));
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    localStorage.removeItem('chatHistory');
    setHistoryUpdated(prev => !prev);
    setMessages([]);
  };

  const handleVoiceInput = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    if (listening) {
      recognition.stop(); // ⛔ Arrêter l'enregistrement
      setListening(false);
    } else {
      setListening(true);
      recognition.start(); // ▶️ Démarrer l'enregistrement
    }
  };


  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'fr-FR';
        recognition.lang = 'en-EN';
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.onresult = (event: any) => {
          const text = event.results[0][0].transcript;
          setInput(text);
          setListening(false);
          handleSendMessage();
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setListening(false);
        };
        recognition.onend = () => {
          setListening(false);
        };
        recognitionRef.current = recognition;
      }
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && input.trim()) {
        e.preventDefault();
        handleSendMessage();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [input]);

  return (
    <div className={`fullscreen-chat ${chatClass}`}>
      {/* Sliding history panel */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-white dark:bg-gray-900 shadow-lg transition-transform duration-300 z-40 ${showHistory ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h2 className="text-lg font-semibold dark:text-white">{tCommon('ZedneyAI.ConvoHistory')}</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={clearHistory}
              className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
              title="Clear all history"
            >
              <Eraser size={20} className="text-gray-600 dark:text-gray-300" />
            </button>
            <button
              onClick={() => setShowHistory(false)}
              className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <X size={20} className="text-gray-600 dark:text-gray-300" />
            </button>
          </div>
        </div>
        <History key={historyUpdated ? 'updated' : 'default'} />
      </div>

      {/* Top bar */}
      <div className="chat-header">
        <div className="flex items-center">
          <button
            onClick={() => setShowHistory(prev => !prev)}
            className={`history-button ${showHistory ? 'text-blue-500' : ''}`}
          >
            <HistoryIcon size={24} />
          </button>
          <button
            onClick={() => setMessages([])}
            className="new-button hover:bg-gray-200 dark:hover:bg-gray-700"
            title="New conversation"
          >
            <FilePlus size={20} />
          </button>
        </div>

        <h1 className="text-xl font-bold flex items-center">
          {tCommon('menu.FS-AI')} <Bot className="mx-2" />
        </h1>
      </div>

      {/* Main chat display */}
      <div
        ref={chatHistoryRef}
        className="chat-history"
        style={{ height: 'calc(100vh - 180px)' }}
      >
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`chat-bubble ${msg.sender === 'bot' ? 'bot-bubble' : 'user-bubble'}`}
          >
            {msg.message}
          </div>
        ))}

        {loading && (
          <div className="chat-bubble bot-bubble">
            <TypingDots />
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="chat-input">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={tCommon('ZedneyAI.placeholder')}
          className="input-field"
        />
        <div className="button-container">
          <button
            onClick={handleVoiceInput}
            className={`voice-button ${listening ? 'recording' : ''}`}
            title="Voice input"
          >
            <Mic size={20} />
          </button>
          <button
            onClick={handleSendMessage}
            className="send-button"
            disabled={!input.trim()}
          >
            <SendHorizontal size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FullScreenChat;
