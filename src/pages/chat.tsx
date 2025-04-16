import React, { useState } from 'react';
import axios from 'axios';
import { useTheme } from 'next-themes'; // Import useTheme

const FullScreenChat = () => {
  const [messages, setMessages] = useState<{ sender: string; message: string }[]>([]);
  const [input, setInput] = useState('');
  const { theme } = useTheme(); // Get the current theme

  // Determine the opposite theme
  const chatTheme = theme === 'dark' ? 'light' : 'dark';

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

  return (
    <div className={`fullscreen-chat ${chatTheme}`}>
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
  );
};

export default FullScreenChat;