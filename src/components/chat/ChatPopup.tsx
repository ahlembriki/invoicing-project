import React, { useState, useEffect, useRef } from 'react';
import ChatIcon from './ChatIcon';
import { useRouter } from 'next/router';
import axios from 'axios';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import { api } from '@/api';

const ChatPopup = () => {
    const [messages, setMessages] = useState<{ sender: string; message: string }[]>([]);
    const [input, setInput] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();
    const { theme } = useTheme();
    const inputRef = useRef<HTMLInputElement>(null);

    const chatClass = theme === 'dark' ? 'chat-light' : 'chat-dark';

    const handleSendMessage = async () => {
        if (!input.trim()) return;

        const userMsg = { sender: 'user', message: input };
        setMessages((prevMessages) => [...prevMessages, userMsg]);

        try {
            const response = await axios.post('http://localhost:5005/webhooks/rest/webhook', {
                sender: 'user',
                message: input,
            });

            const botText = response.data?.[0]?.text || 'No response received';

            if (botText.startsWith('http://localhost:3001/en/buying/invoice')) {
                const invoiceNumber = botText.split('/').pop();
                if (invoiceNumber) {
                    try {
                        const invoice = await api.buyingInvoice.findOne(invoiceNumber);
                        if (invoice) {
                            router.push(`/en/buying/invoice/${invoiceNumber}`);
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
                window.location.href = botText;
                return;
            }

            const botMsg = { sender: 'bot', message: botText };
            setMessages((prevMessages) => [...prevMessages, botMsg]);
        } catch (error) {
            console.error('Error communicating with Rasa:', error);
            setMessages((prevMessages) => [
                ...prevMessages,
                { sender: 'bot', message: 'Error communicating with Rasa.' },
            ]);
        }

        setInput('');
    };

    const toggleChat = () => {
        setIsOpen((prev) => !prev);
    };

    const expandChat = () => {
        setIsOpen(false);
        router.push('/chat');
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

    return (
        <>
            <ChatIcon onClick={toggleChat} isOpen={isOpen} />
            {isOpen && (
                <div className={`chat-popup ${chatClass}`}>
                    <div className="chat-header">
                        <span className="chat-title">Zc-AI ☻</span>
                        <div className="chat-header-buttons">
                            <button className="chat-expand-button" onClick={expandChat}>⛶</button>
                            <button className="chat-close-button" onClick={toggleChat}>✖</button>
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
            )}
        </>
    );
};

export default ChatPopup;
