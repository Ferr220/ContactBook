const SYNC_BASE_URL = '';

export const isSyncAdapterConfigured = () => Boolean(SYNC_BASE_URL.trim());

const ensureConfigured = () => {
  if (!isSyncAdapterConfigured()) {
    throw new Error(
      'No hay backend de sincronizacion configurado. Define la URL base en src/services/contactsyncadapter.js.',
    );
  }
};

const buildHeaders = () => ({
  Accept: 'application/json',
  'Content-Type': 'application/json',
});

const parseResponse = async response => {
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || 'La API de sincronizacion respondio con error.');
  }

  return data;
};

export const applyContactOperation = async operation => {
  ensureConfigured();

  if (operation.type === 'create') {
    const response = await fetch(`${SYNC_BASE_URL}/contacts`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(operation.payload),
    });

    return parseResponse(response);
  }

  if (operation.type === 'update') {
    const response = await fetch(`${SYNC_BASE_URL}/contacts/${operation.contactId}`, {
      method: 'PUT',
      headers: buildHeaders(),
      body: JSON.stringify(operation.payload),
    });

    return parseResponse(response);
  }

  if (operation.type === 'delete') {
    const response = await fetch(`${SYNC_BASE_URL}/contacts/${operation.contactId}`, {
      method: 'DELETE',
      headers: buildHeaders(),
    });

    await parseResponse(response);
    return null;
  }

  throw new Error(`Tipo de operacion no soportado: ${operation.type}`);
};