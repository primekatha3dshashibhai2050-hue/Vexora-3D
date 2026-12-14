/** Verifies active internet connectivity via navigator.onLine and a live reachability ping. */
export async function checkInternetConnectivity(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }

  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return true;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 2500);

  try {
    const url = `${window.location.origin}/?connectivity_check=${Date.now()}`;
    const res = await fetch(url, {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    });
    return res.ok || res.status < 500;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
