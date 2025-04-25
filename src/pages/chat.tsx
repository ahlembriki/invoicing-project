import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useTheme } from 'next-themes';
import router from 'next/router';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import { Bot, Mic, SendHorizontal, History as HistoryIcon, X } from 'lucide-react';
import History from 'C:/Users/MSI/Desktop/PFE/invoicing-sys-pfe/invoicing-sys/src/components/chat/History';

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
  const inputRef = useRef<HTMLInputElement>(null);
  const { setRoutes } = useBreadcrumb();
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    setRoutes([{ title: `Zc-AI ☻`, href: '/chat' }]);
  }, [router.locale]);

  const chatClass = theme === 'light' ? 'chat-light' : 'chat-dark';

  useEffect(() => {
    const saved = localStorage.getItem('chatHistory');
    if (saved) setMessages(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('chatHistory', JSON.stringify(messages));
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const messageToSend = input;
    const userMessage: Message = {
      sender: 'user',
      message: messageToSend,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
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
      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      console.error('Error communicating with Rasa:', err);
      const errorMessage: Message = {
        sender: 'bot',
        message: 'Error communicating with Rasa.',
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (recognitionRef.current) {
      setListening(true);
      recognitionRef.current.start();
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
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
      {/* Sliding history panel - now wider (w-80 instead of w-64) */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-white dark:bg-gray-900 shadow-lg transition-transform duration-300 z-40 ${showHistory ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h2 className="text-lg font-semibold dark:text-white">Chat History</h2>
          <button
            onClick={() => setShowHistory(false)}
            className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <X size={20} className="text-gray-600 dark:text-gray-300" />
          </button>
        </div>
        <History />
      </div>

      {/* Top bar */}
      <div className="chat-header">
        <button
          onClick={() => setShowHistory(prev => !prev)}
          className={`history-button ${showHistory ? 'text-blue-500' : ''}`}
        >
          <HistoryIcon size={24} />
        </button>
        <h1 className="text-xl font-bold flex items-center">
          Zc-Invoice's Helper <Bot className="mx-2" />
        </h1>
      </div>

      {/* Main chat display */}
      <div className="chat-history">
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
          placeholder="Type your message..."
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