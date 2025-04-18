import React from 'react';
import { useRouter } from 'next/router';
import { useTheme } from 'next-themes';



const ChatIcon = ({ onClick, isOpen }: { onClick: () => void; isOpen: boolean }) => {
    const router = useRouter();
    const { theme } = useTheme();
    const iconClass = theme === 'dark' ? 'chat-icon-light' : 'chat-icon-dark';

    if (router.pathname === '/chat') return null;


    return (
        <button className={`chat-icon ${iconClass}`} onClick={onClick}>
            {isOpen ? '✖' : '💬'}
        </button>
    );
};

export default ChatIcon;
