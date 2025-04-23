import React from 'react';
import { useRouter } from 'next/router';
import { useTheme } from 'next-themes';
import { MessageCircleMore, X } from 'lucide-react';



const ChatIcon = ({ onClick, isOpen }: { onClick: () => void; isOpen: boolean }) => {
    const router = useRouter();
    const { theme } = useTheme();
    const iconClass = theme === 'light' ? 'chat-icon-dark' : 'chat-icon-light';

    if (router.pathname === '/chat') return null;


    return (
        <button className={`chat-icon ${iconClass}`} onClick={onClick}>
            {isOpen ? <X size={35} strokeWidth={2.5} /> : <MessageCircleMore size={35} />}
        </button>
    );
};

export default ChatIcon;
