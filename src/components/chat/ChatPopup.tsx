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

    const inputRef = useRef<HTMLInputElement>(null);
    const recognitionRef = useRef<any>(null);
    const router = useRouter();
    const { theme } = useTheme();
    const { chatEnabled } = useChatToggle();
    const chatClass = theme === 'dark' ? 'chat-light' : 'chat-dark';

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
                message: 'Error communicating with Rasa.',
                timestamp: Date.now()
            };
            const updatedMessagesWithError = [...updatedMessages, errorMessage];
            setMessages(updatedMessagesWithError);
            localStorage.setItem('chatHistory', JSON.stringify(updatedMessagesWithError));
        } finally {
            setLoading(false);
        }
    };

    const toggleChat = () => setIsOpen(prev => !prev);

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

    if (router.pathname === '/chat') return null;

    return (
        <>
            <ChatIcon onClick={toggleChat} isOpen={isOpen} />
            {isOpen && (
                <div className={`chat-popup ${chatClass}`}>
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
                            Zc-AI <Bot className="mx-2" />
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