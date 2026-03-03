'use client';

import React, { createContext, useContext } from 'react';

type Locale = string;

const LocaleContext = createContext<Locale | undefined>(undefined);

export function LocaleProvider({ children, locale = 'en' }: { children: React.ReactNode; locale?: string }) {
  return (
    <LocaleContext.Provider value={locale}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): Locale {
  const locale = useContext(LocaleContext);
  if (locale === undefined) {
    throw new Error('useLocale must be used within LocaleProvider');
  }
  return locale;
}
