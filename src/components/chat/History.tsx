import React, { useEffect, useState } from 'react';

const History = () => {
  const [history, setHistory] = useState<{ sender: string; message: string }[]>([]);
  const [isChatUrl, setIsChatUrl] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('chatHistory');
    if (saved) setHistory(JSON.parse(saved));
    setIsChatUrl(window.location.pathname === '/chat');
  }, []);

  return (
    <div
      className={`p-4 max-h-[400px] overflow-y-auto ${
        isChatUrl ? '' : ' text-white dark:text-black'
      }`}
    >
      <h2 className="text-lg font-bold mb-2">Conversation History</h2>
      {history.map((msg, idx) => (
        <div
          key={idx}
          className={`mb-2 p-2 rounded ${
            msg.sender === 'user'
              ? 'bg-blue-100 dark:bg-blue-900'
              : 'bg-gray-200 dark:bg-gray-700'
          }`}
        >
          <strong>{msg.sender}:</strong>{' '}
          <span>{msg.message}</span>
        </div>
      ))}
    </div>
  );
};

export default History;
