import { API_URL } from './config';

const TIMEOUT_MS = 10_000;

/**
 * network  : API'ye ulaşılamadı
 * server   : API cevap verdi ama hata döndü
 * notFound : ilan hiç yok (404)
 * closed   : ilan yayından kaldırıldı (410)
 */
export type ApiErrorKind = 'network' | 'server' | 'notFound' | 'closed';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;

  constructor(kind: ApiErrorKind) {
    super(`API hatası: ${kind}`);
    this.name = 'ApiError';
    this.kind = kind;
  }
}

/** İlan kapanmış ya da hiç yoksa tekrar denemek sonucu değiştirmez. */
export function isJobUnavailable(error: unknown): boolean {
  return error instanceof ApiError && (error.kind === 'closed' || error.kind === 'notFound');
}

function kindFromStatus(status: number): ApiErrorKind {
  if (status === 404) return 'notFound';
  if (status === 410) return 'closed';
  return 'server';
}

/** Bütün API istekleri buradan geçer. `signal`, artık gerekmeyen isteği iptal etmek içindir. */
export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, TIMEOUT_MS);
  signal?.addEventListener('abort', abort);
  if (signal?.aborted) abort();

  try {
    const response = await fetch(`${API_URL}${path}`, { signal: controller.signal });
    if (!response.ok) throw new ApiError(kindFromStatus(response.status));
    return (await response.json()) as T;
  } catch (error) {
    // Bizim iptal ettiğimiz istek, kullanıcıya gösterilecek bir bağlantı hatası değildir.
    if (error instanceof ApiError || signal?.aborted) throw error;
    throw new ApiError('network');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}
