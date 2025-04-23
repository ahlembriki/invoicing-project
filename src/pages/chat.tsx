import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useTheme } from 'next-themes';
import router from 'next/router';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import { Bot, Mic, SendHorizontal } from 'lucide-react';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const TypingDots = () => {
  return (
    <span className="typing-dots">
      <span>.</span>
      <span>.</span>
      <span>.</span>
    </span>
  );
};

const FullScreenChat = () => {
  const [messages, setMessages] = useState<{ sender: string; message: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const { setRoutes } = useBreadcrumb();
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  React.useEffect(() => {
    setRoutes([{ title: `Zc-AI ☻`, href: '/chat' }]);
  }, [router.locale]);

  const chatClass = theme === 'light' ? 'chat-light' : 'chat-dark';

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const messageToSend = input; // store input before clearing
    setMessages((prev) => [...prev, { sender: 'user', message: messageToSend }]);
    setInput(''); // clear immediately
    setLoading(true); // set loading immediately

    try {
      const res = await axios.post('http://localhost:5005/webhooks/rest/webhook', {
        sender: 'user',
        message: messageToSend, // send the stored message
      });

      const botText = res.data?.[0]?.text || 'No response received';

      if (botText.startsWith('http')) {
        router.prefetch(botText).then(() => router.push(botText));
        return;
      }

      const botMsg = { sender: 'bot', message: botText };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error('Error communicating with Rasa:', err);
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', message: 'Error communicating with Rasa.' },
      ]);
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
      <div className="chat-header flex">
        <h1>Zc-Invoice's Helper </h1> <Bot className='mx-2' />
      </div>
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
            className={`fullscreen-voice-button ${listening ? 'recording' : ''}`}
          >
            <Mic />
          </button>
          <button onClick={handleSendMessage} className="send-button">
            <SendHorizontal size={22} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FullScreenChat;
