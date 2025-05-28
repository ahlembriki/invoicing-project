import { TFunction } from 'i18next';
import { AxiosError } from 'axios';

type getErrorMessageProps = {
    namespace: string;
  error: AxiosError<any>;
  fallbackKey: string;
  t: TFunction;
};

export function getErrorMessage({
  error,
  namespace,
  fallbackKey,
  t
}: getErrorMessageProps): string {
  const rawMessage = error?.response?.data?.message;
  const messageKey = Array.isArray(rawMessage) ? rawMessage[0] : rawMessage;

  if (!messageKey || typeof messageKey !== 'string') {
    return t(`${namespace}:${fallbackKey}`);
  }

  const translated = t(`${namespace}:${messageKey}`);

  if (
    !translated ||
    translated === messageKey ||
    translated.trim() === ''
  ) {
    return t(`${namespace}:${fallbackKey}`);
  }

  return translated;
}