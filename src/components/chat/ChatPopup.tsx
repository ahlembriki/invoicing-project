import React, { useState, useEffect, useRef } from 'react';
import ChatIcon from './ChatIcon';
import { useRouter } from 'next/router';
import axios from 'axios';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import { api } from '@/api';
import { Bot, Maximize, SendHorizontal, X, Mic, History as HistoryIcon, FilePlus } from 'lucide-react';
import { useChatToggle } from '@/context/ChatContext';
import History from './History';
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

const ChatPopup = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [listening, setListening] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [historyUpdated, setHistoryUpdated] = useState(false);
    const { t: tCommon } = useTranslation('common');
    const inputRef = useRef<HTMLInputElement>(null);
    const recognitionRef = useRef<any>(null);
    const chatHistoryRef = useRef<HTMLDivElement>(null); // ✅ Auto-scroll ref
    const router = useRouter();
    const { theme } = useTheme();
    const { chatEnabled } = useChatToggle();
    const chatClass = theme === 'dark' ? 'chat-light' : 'chat-dark';
    const isBrowser = typeof window !== 'undefined';
    const accessToken = isBrowser ? localStorage.getItem('access_token') : null;
    const [isClosing, setIsClosing] = useState(false);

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

    useEffect(() => {
        if (!chatEnabled && isOpen) setIsOpen(false);
    }, [chatEnabled]);


    useEffect(() => {
        if (isOpen && chatHistoryRef.current) {
            // Delay scroll until DOM updates
            setTimeout(() => {
                chatHistoryRef.current?.scrollTo({
                    top: chatHistoryRef.current.scrollHeight,
                    behavior: 'instant', // Other options: 'auto', 'instant' , 'smooth'
                });
            }, 0);
        }
    }, [isOpen, messages]);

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
        if (isBrowser) localStorage.setItem('chatHistory', JSON.stringify(updatedMessages));
        setInput('');
        setLoading(true);

        try {
            const res = await axios.post('http://localhost:5005/webhooks/rest/webhook', {
                sender: 'user',
                message: messageToSend,
                metadata: { token: accessToken }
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
        } catch (error) {
            console.error('Error communicating with Rasa:', error);
            const errorMessage: Message = {
                sender: 'bot',
                message: tCommon('ZedneyAI.error'),
                timestamp: Date.now()
            };
            const updatedMessagesWithError = [...updatedMessages, errorMessage];
            setMessages(updatedMessagesWithError);
            localStorage.setItem('chatHistory', JSON.stringify(updatedMessagesWithError));
        } finally {
            setLoading(false);
        }
    };

    const toggleChat = () => {
        if (isOpen) {
            setIsClosing(true);
            setTimeout(() => {
                setIsOpen(false);
                setIsClosing(false);
            }, 300);
        } else {
            setIsOpen(true);
        }
    };

    const expandChat = () => {
        setIsOpen(false);
        router.push('/chat');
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
                recognition.lang = 'fr-FR';
                recognition.lang = 'en-US';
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
                recognition.onend = () => {
                    setListening(false);
                };

                recognition.onend = () => {
                    setListening(false);
                };

                recognitionRef.current = recognition;
            }
        }
    }, []);

    if (router.pathname === '/chat') return null;

    return (
        <>
            <ChatIcon onClick={toggleChat} isOpen={isOpen} />
            {isOpen && (
                <div className={`chat-popup ${chatClass} ${isClosing ? 'closing' : ''}`}>
                    <div className="chat-header relative flex items-center justify-between">
                        <div className="flex gap-2">
                            <button
                                onClick={() => setShowHistory(!showHistory)}
                                title="Toggle history"
                                className={`ml-2 ${showHistory ? 'text-blue-500' : ''}`}
                            >
                                <HistoryIcon size={18} strokeWidth={2.5} />
                            </button>
                            <button
                                onClick={() => setMessages([])}
                                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                                title="New conversation"
                            >
                                <FilePlus size={18} strokeWidth={2.5} />
                            </button>
                        </div>

                        <span className="chat-title absolute left-1/2 -translate-x-1/2 flex items-center">
                            {tCommon('menu.Zc-AI')} <Bot className="mx-2" />
                        </span>

                        <div className="chat-header-buttons flex gap-2 mr-2">
                            <button onClick={expandChat} title="Open full screen">
                                <Maximize size={18} strokeWidth={3} />
                            </button>
                            <button onClick={toggleChat} title="Close chat">
                                <X size={22} strokeWidth={3} />
                            </button>
                        </div>
                    </div>

                    {showHistory && (
                        <div className="absolute left-0 right-0 top-12 bottom-20 bg-white dark:bg-gray-800 border-t dark:border-gray-700 overflow-y-auto">
                            <History key={historyUpdated ? 'updated' : 'default'} />
                        </div>
                    )}

                    <div className="chat-history overflow-y-auto" ref={chatHistoryRef}>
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
                            placeholder={tCommon('ZedneyAI.placeholder')}
                            className="input-field"
                        />
                        <div className="flex gap-2">
                            <button
                                onClick={handleVoiceInput}
                                className={`voice-button ${listening ? 'recording' : ''}`}
                                title="Voice input"
                            >
                                <Mic />
                            </button>
                            <button
                                onClick={handleSendMessage}
                                className="send-button"
                                disabled={!input.trim()}
                            >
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
