import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useTheme } from 'next-themes';
import { useBreadcrumb } from 'C:/Users/MSI/Desktop/PFE/invoicing-sys-pfe/invoicing-sys/src/components/layout/BreadcrumbContext';
import router from 'next/router';


const FullScreenChat = () => {
  const [messages, setMessages] = useState<{ sender: string; message: string }[]>([]);
  const [input, setInput] = useState('');
  const { theme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    setRoutes([
      { title: 'Zc-AI ☻', href: '/chat' },
    ]);
  }, [router.locale]);

  const chatClass = theme === 'light' ? 'chat-light' : 'chat-dark';

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { sender: 'user', message: input };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await axios.post('http://localhost:5005/webhooks/rest/webhook', {
        sender: 'user',
        message: input,
      });

      const botText = res.data?.[0]?.text || 'No response received';

      if (botText.startsWith('http')) {
        window.location.href = botText;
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
    }

    setInput('');
  };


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
      <div className="chat-header">
        <h1>Zc-Invoice's Helper ☻</h1>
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
        <button onClick={handleSendMessage} className="send-button">➤</button>
      </div>
    </div>
  );
};

export default FullScreenChat;
