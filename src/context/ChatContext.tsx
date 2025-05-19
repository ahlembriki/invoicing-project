import React, { createContext, useContext, useState } from 'react';

const ChatContext = createContext<{
  chatEnabled: boolean;
  toggleChat: () => void;
}>({
  chatEnabled: false,
  toggleChat: () => { },
});

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
  const [chatEnabled, setChatEnabled] = useState(false);
  const toggleChat = () => setChatEnabled(prev => !prev);

  return (
    <ChatContext.Provider value={{ chatEnabled, toggleChat }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChatToggle = () => useContext(ChatContext);
