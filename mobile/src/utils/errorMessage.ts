import { ApiError, type ApiErrorKind } from '../api/client';

type ErrorMessage = { title: string; description: string };

const messages: Record<ApiErrorKind, ErrorMessage> = {
  network: {
    title: 'Bağlantı kurulamadı',
    description: 'İnternet bağlantını kontrol edip tekrar dene.',
  },
  server: {
    title: 'Bir sorun oluştu',
    description: 'Sunucu şu anda cevap veremiyor. Biraz sonra tekrar dene.',
  },
  closed: {
    title: 'Bu ilan yayından kaldırıldı',
    description: 'İlan artık başvuruya açık değil.',
  },
  notFound: {
    title: 'İlan bulunamadı',
    description: 'Aradığın ilan mevcut değil.',
  },
};

export function getErrorMessage(error: unknown): ErrorMessage {
  return messages[error instanceof ApiError ? error.kind : 'server'];
}
