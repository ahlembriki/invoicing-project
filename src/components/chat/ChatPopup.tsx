import React, { useState } from 'react';
import ChatIcon from './ChatIcon';
import { useRouter } from 'next/router';
import axios from 'axios';
import { useTheme } from 'next-themes';

const ChatPopup = () => {
    const [messages, setMessages] = useState<{ sender: string; message: string }[]>([]);
    const [input, setInput] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();
    const { theme } = useTheme(); // Get the current theme

    // Determine the appropriate class based on the app's theme
    const chatClass = theme === 'dark' ? 'chat-light' : 'chat-dark';

    const handleSendMessage = async () => {
        if (!input.trim()) return;

        const userMsg = { sender: 'user', message: input };
        setMessages((prevMessages) => [...prevMessages, userMsg]);

        try {
            const response = await axios.post(`${process.env.REACT_APP_RASA_SERVER}/webhooks/rest/webhook`, {
                sender: 'user',
                message: input,
            });

            const botMsg =
                response.data && response.data.length > 0 && response.data[0].text
                    ? { sender: 'bot', message: response.data[0].text }
                    : { sender: 'bot', message: 'No response received' };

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
        setIsOpen(false); // Close the popup chat
        router.push('/chat'); // Navigate to the full-screen chat page
    };

    return (
        <>
            <ChatIcon onClick={toggleChat} isOpen={isOpen} />
            {isOpen && (
                <div className={`chat-popup ${chatClass}`}>
                    <div className="chat-header">
                        <span className="chat-title">Zc-AI</span>
                        <div className="chat-header-buttons">
                            <button className="chat-expand-button" onClick={expandChat}>
                                ⛶
                            </button>
                            <button className="chat-close-button" onClick={toggleChat}>
                                ✖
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
                    </div>
                    <div className="chat-input">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your message..."
                            className="input-field"
                        />
                        <button onClick={handleSendMessage} className="send-button">
                            Send
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatPopup;