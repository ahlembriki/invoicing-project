import React, { useState, useEffect, useRef } from 'react';
import ChatIcon from './ChatIcon';
import { useRouter } from 'next/router';
import axios from 'axios';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import { api } from '@/api';
import { Bot, Maximize, SendHorizontal, X, Mic } from 'lucide-react';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const ChatPopup = () => {
  const [messages, setMessages] = useState<{ sender: string; message: string }[]>([]);
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const router = useRouter();
  const { theme } = useTheme();
  const chatClass = theme === 'dark' ? 'chat-light' : 'chat-dark';

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const messageToSend = input;
    setMessages((prev) => [...prev, { sender: 'user', message: messageToSend }]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5005/webhooks/rest/webhook', {
        sender: 'user',
        message: messageToSend,
      });

      const botText = res.data?.[0]?.text || 'No response received';

      if (botText.startsWith('http://localhost:3001/en/buying/invoice')) {
        const invoiceNumber = botText.split('/').pop();
        if (invoiceNumber) {
          try {
            const invoice = await api.buyingInvoice.findOne(invoiceNumber);
            if (invoice) {
              router.prefetch(`/en/buying/invoice/${invoiceNumber}`).then(() => {
                router.push(`/en/buying/invoice/${invoiceNumber}`);
              });
            } else {
              toast.error('Invoice not found.');
            }
          } catch (error) {
            toast.error('Error fetching invoice.');
          }
        }
        return;
      }

      if (botText.startsWith('http://localhost:3001/en/selling/invoice')) {
        const invoiceNumber = botText.split('/').pop();
        if (invoiceNumber) {
          try {
            const invoice = await api.invoice.findOne(invoiceNumber);
            if (invoice) {
              router.prefetch(`/en/selling/invoice/${invoice}`).then(() => {
                router.push(`/en/selling/invoice/${invoice}`);
              });
            } else {
              toast.error('Invoice not found.');
            }
          } catch (error) {
            toast.error('Error fetching invoice.');
          }
        }
        return;
      }

      if (botText.startsWith('http')) {
        router.prefetch(botText).then(() => router.push(botText));
        return;
      }

      const botMsg = { sender: 'bot', message: botText };
      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      console.error('Error communicating with Rasa:', error);
      setMessages((prev) => [...prev, { sender: 'bot', message: 'Error communicating with Rasa.' }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleChat = () => setIsOpen((prev) => !prev);

  const expandChat = () => {
    setIsOpen(false);
    router.push('/chat');
  };

  const handleVoiceInput = () => {
    if (recognitionRef.current) {
      setListening(true);
      recognitionRef.current.start();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && isOpen && input.trim()) {
        e.preventDefault();
        handleSendMessage();
      }
      if (e.key === 'Escape' && isOpen) {
        toggleChat();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [input, isOpen]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.lang = 'fr-FR';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onresult = (event: any) => {
          const text = event.results[0][0].transcript;
          setInput(text);
          setListening(false);
          setTimeout(() => handleSendMessage(), 500);
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, []);

  return (
    <>
      <ChatIcon onClick={toggleChat} isOpen={isOpen} />
      {isOpen && (
        <div className={`chat-popup ${chatClass}`}>
          <div className="chat-header">
            <span className="chat-title flex">Zc-AI <Bot className="mx-2" /></span>
            <div className="chat-header-buttons">
              <button className="chat-expand-button" onClick={expandChat}>
                <Maximize size={18} strokeWidth={3} />
              </button>
              <button className="chat-close-button" onClick={toggleChat}>
                <X size={22} strokeWidth={3} />
              </button>
            </div>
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
              <div className="chat-bubble bot-bubble typing-dots">
                <span>.</span><span>.</span><span>.</span>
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
            <div className="flex gap-2">
              <button
                onClick={handleVoiceInput}
                className={`voice-button ${listening ? 'recording' : ''}`}
              >
                <Mic />
              </button>
              <button onClick={handleSendMessage} className="send-button">
                <SendHorizontal size={22} strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatPopup;
