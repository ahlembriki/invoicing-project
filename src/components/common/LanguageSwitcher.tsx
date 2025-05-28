import React from 'react';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/button';

interface LanguageSwitcherProps {
  className?: string;
  size?: 'min' | 'max';
}

export const LanguageSwitcher = ({ className, size = 'max' }: LanguageSwitcherProps) => {
  const router = useRouter();
  const { i18n, t } = useTranslation();

  const onToggleLanguageClick = (newLocale: string) => {
    const { pathname, asPath, query } = router;
    router.push({ pathname, query }, asPath, { locale: newLocale }).then(() => {
      localStorage.setItem('locale', newLocale);
    });
  };

  if (size === 'max') {
    return (
      <div className={cn(className)}>
        <Select value={i18n.language} onValueChange={(value) => onToggleLanguageClick(value)}>
          <SelectTrigger className="dark:bg-transparent">
            <SelectValue placeholder={t('languages.word')} />
          </SelectTrigger>
          <SelectContent className="dark:bg-transparent">
            <SelectItem value="fr">{t('languages.fr')}</SelectItem>
            <SelectItem value="en">{t('languages.en')}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    );
  }

  if (size === 'min') {
    const active = i18n.language;

    const items = [
      { value: 'fr', label: t('fr') },
      { value: 'en', label: t('en') },
    ];

    const handleSwitch = (locale: string) => {
      if (locale !== active) {
        onToggleLanguageClick(locale);
      }
    };

    return (
      <div className={cn("flex w-fit h-fit my-auto mx-5 bg-muted rounded-lg border shadow bg-transparent dark:bg-transparent", className)}>
        {items.map((item) => (
          <Button
            key={item.value}
            variant={active === item.value ? "default" : "ghost"}
            size="default"
            className={cn("rounded-lg px-4 text-sm", active === item.value && `bg-gray-400 dark:bg-gray-400 hover:bg-gray-400 hover:dark:bg-gray-400  text-slate-50
               border-slate-200 dark:text-slate-50 dark:border-slate-200 shadow-sm`)}
            onClick={() => handleSwitch(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>
    );
  }

  return null;
};
