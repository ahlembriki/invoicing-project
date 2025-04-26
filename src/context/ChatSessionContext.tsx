import React, { createContext, useContext, useState, useEffect } from 'react';

type Message = {
  sender: 'user' | 'bot';
  message: string;
  timestamp?: number;
};

type Session = {
  id: string;
  createdAt: number;
  messages: Message[];
};

type ChatContextType = {
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  sessions: Session[];
  startNewSession: () => void;
  selectSession: (id: string) => void;
  currentSessionId: string;
};

const ChatSessionContext = createContext<ChatContextType | undefined>(undefined);

export const ChatSessionProvider = ({ children }: { children: React.ReactNode }) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');

  useEffect(() => {
    const savedSessions = localStorage.getItem('chatSessions');
    if (savedSessions) {
      const parsed = JSON.parse(savedSessions);
      setSessions(parsed);
      const last = parsed[parsed.length - 1];
      setMessages(last.messages);
      setCurrentSessionId(last.id);
    } else {
      startNewSession();
    }
  }, []);

  useEffect(() => {
    const updated = sessions.map(session =>
      session.id === currentSessionId ? { ...session, messages } : session
    );
    setSessions(updated);
    localStorage.setItem('chatSessions', JSON.stringify(updated));
  }, [messages]);

  const startNewSession = () => {
    const newId = Date.now().toString();
    const newSession = { id: newId, createdAt: Date.now(), messages: [] };
    const updatedSessions = [...sessions, newSession];
    setSessions(updatedSessions);
    setMessages([]);
    setCurrentSessionId(newId);
    localStorage.setItem('chatSessions', JSON.stringify(updatedSessions));
  };

  const selectSession = (id: string) => {
    const session = sessions.find(s => s.id === id);
    if (session) {
      setCurrentSessionId(id);
      setMessages(session.messages);
    }
  };

  return (
    <ChatSessionContext.Provider value={{ messages, setMessages, sessions, startNewSession, selectSession, currentSessionId }}>
      {children}
    </ChatSessionContext.Provider>
  );
};

export const useChatSession = () => {
  const context = useContext(ChatSessionContext);
  if (!context) throw new Error('useChatSession must be used within ChatProvider');
  return context;
};
