import React from 'react';
import { useRouter } from 'next/router';

const ChatIcon = ({ onClick, isOpen }: { onClick: () => void; isOpen: boolean }) => {
    const router = useRouter();

    // Hide the chat icon on the full-screen chat page
    if (router.pathname === '/chat') {
        return null;
    }

    return (
        <button
            className="chat-icon"
            onClick={onClick}
            style={{ backgroundColor: '#2a3e81', color: 'white' }}
        >
            {isOpen ? '✖' : '💬'}
        </button>
    );
};

export default ChatIcon;