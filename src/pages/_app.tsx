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
import ChatPopup from '@/components/chat/ChatPopup';
import { ChatProvider } from '@/context/ChatContext';
import { ChatSessionProvider } from '@/context/ChatSessionContext';
import { useRouter } from 'next/router'; // 👉 Import this
import '@/styles/globals.css';
import '@/styles/chatpopup.css';
import '@/styles/fullscreen-chat.css';
import '@/styles/history.css';

const queryClient = new QueryClient();

const App = ({ Component, pageProps }: AppProps) => {
  const router = useRouter(); // 👈 Get current route
  const noLayoutRoutes = ['/reset-password']; // 👈 Routes without layout

  const isLayoutDisabled = noLayoutRoutes.includes(router.pathname);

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
            disableTransitionOnChange
          >
            <ChatProvider>
              {isLayoutDisabled ? (
                <Component {...pageProps} />
              ) : (
                <>
                  <Application Component={Component} pageProps={pageProps} items={menuItems} />
                  <ChatPopup />
                </>
              )}
            </ChatProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </AuthProvider>
    </>
  );
};

export default appWithTranslation(App, nextI18nextConfig);
