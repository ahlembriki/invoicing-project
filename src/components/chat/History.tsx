import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

const History = () => {
  const [history, setHistory] = useState<{ sender: string; message: string }[]>([]);
  const router = useRouter();

  useEffect(() => {
    const loadHistory = () => {
      const saved = localStorage.getItem('chatHistory');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setHistory(parsed);
        } catch (e) {
          console.error('Error parsing chat history:', e);
        }
      }
    };

    loadHistory();
    // Add event listener for storage changes
    window.addEventListener('storage', loadHistory);
    return () => window.removeEventListener('storage', loadHistory);
  }, []);

  return (
    <div className={`p-4 h-full overflow-y-auto`}>
      <h2 className={`text-lg font-bold mb-3 ${router.pathname === '/chat' ? 'text-gray-800 dark:text-white' : 'text-gray-700 dark:text-gray-200'}`}>
        Conversation History
      </h2>

      {history.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-sm">No history available</p>
      ) : (
        <div className="space-y-2">
          {history.map((msg, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-lg text-sm ${msg.sender === 'user'
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-100'
                  : 'bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-200'
                } ${router.pathname !== '/chat' ? 'border border-gray-200 dark:border-gray-700' : ''
                }`}
            >
              <strong className={`block text-xs mb-1 ${msg.sender === 'user'
                  ? 'text-blue-600 dark:text-blue-300'
                  : 'text-gray-600 dark:text-gray-400'
                }`}>
                {msg.sender === 'user' ? 'You' : 'Assistant'}
              </strong>
              <p className="whitespace-pre-wrap">{msg.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;