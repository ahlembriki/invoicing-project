import React from 'react';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import Application from '@/components/Application';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { menuItems } from '../components/layout/MenuItems';
import { ThemeProvider } from '@/components/theme-provider';
import nextI18nextConfig from '../../next-i18next.config';
import { appWithTranslation } from 'next-i18next';
import { AuthProvider } from '@/context/AuthContext';
import ChatPopup from '@/components/chat/ChatPopup'; // Import ChatPopup
import { ChatProvider } from '@/context/ChatContext';
import { ChatSessionProvider } from '@/context/ChatSessionContext'; // Import ChatSessionProvider
import '@/styles/globals.css';
import '@/styles/chatpopup.css'; // Add this css file for popup chat
import '@/styles/fullscreen-chat.css'; // New CSS file for full-screen chat
import '@/styles/history.css';
const queryClient = new QueryClient();
//theme provider
const App = ({ Component, pageProps }: AppProps) => {
  return (
    <>
      <Head>
        <title>ZC-Invoice</title>
        <meta name="description" content="ZC-Invoice" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider
            attribute="class"
            defaultTheme="white"
            enableSystem
            disableTransitionOnChange>
            {
              <ChatProvider>
                <Application Component={Component} pageProps={pageProps} items={menuItems} />
                <ChatPopup />
              </ChatProvider>}
          </ThemeProvider>
        </QueryClientProvider>

      </AuthProvider>
    </>
  );
};

export default appWithTranslation(App, nextI18nextConfig);