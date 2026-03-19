const CONNECTIVITY_CHECK_URL = 'https://clients3.google.com/generate_204';
const CONNECTIVITY_TIMEOUT_MS = 4000;
const CONNECTIVITY_POLL_INTERVAL_MS = 15000;

const probeConnectivity = async () => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CONNECTIVITY_TIMEOUT_MS);

  try {
    const response = await fetch(CONNECTIVITY_CHECK_URL, {
      method: 'GET',
      signal: controller.signal,
      cache: 'no-store',
    });

    return response.ok;
  } catch (error) {
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const checkConnectivityNow = probeConnectivity;

export const watchConnectivity = onChange => {
  let disposed = false;

  const publishStatus = async () => {
    const isOnline = await probeConnectivity();

    if (!disposed) {
      onChange(isOnline);
    }
  };

  publishStatus();
  const intervalId = setInterval(publishStatus, CONNECTIVITY_POLL_INTERVAL_MS);

  return () => {
    disposed = true;
    clearInterval(intervalId);
  };
};