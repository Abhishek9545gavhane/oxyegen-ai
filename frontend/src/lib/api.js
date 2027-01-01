const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim();
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');
export const API_DISPLAY_URL = API_BASE_URL || '/api';

export async function checkApiHealth(signal) {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Health check returned ${response.status}`);
  }

  return response.json();
}

export async function submitApplication(formData) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/applications`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData,
    });
  } catch {
    throw new Error(
      `Could not reach the application server (${API_DISPLAY_URL}). Make sure the backend is running or email us directly.`
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const detail = payload?.detail;
    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(' ')
      : typeof detail === 'string'
        ? detail
        : `Submission failed (${response.status}). Please review your entries and try again.`;
    throw new Error(message);
  }

  return payload;
}
