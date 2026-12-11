export type AuthSource = 'env' | 'claimed' | 'static' | 'firebase';
export type AuthMode = 'server' | 'static';

interface StaticAuthRecord {
  salt: string;
  hash: string;
  iterations: number;
}

const STATIC_AUTH_KEY = 'sipm_qa_static_auth_v1';

// Salted PBKDF2-SHA256 digest (100,000 iterations) used only when deployed as static hosting without Express /api/auth
const DEFAULT_STATIC_AUTH: StaticAuthRecord = {
  salt: '2c833974dbdc195abf3e824dca7d7c20',
  hash: 'bde056faed85729bd96a43bcd86ebcf6eaffbec3c93caa3088680bdccd17ef5a',
  iterations: 100000,
};

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function constantTimeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function derivePbkdf2Hex(
  password: string,
  saltHex: string,
  iterations: number
): Promise<string> {
  if (!window.crypto?.subtle) {
    throw new Error('Browser tidak mendukung WebCrypto API (HTTPS diperlukan).');
  }
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const saltBytes = hexToBytes(saltHex);
  const derivedBuffer = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(derivedBuffer));
}

function loadStaticAuthRecord(): StaticAuthRecord {
  try {
    const raw = localStorage.getItem(STATIC_AUTH_KEY);
    if (!raw) return DEFAULT_STATIC_AUTH;
    const parsed = JSON.parse(raw) as Partial<StaticAuthRecord>;
    if (
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      typeof parsed.iterations === 'number' &&
      parsed.salt.length >= 16 &&
      parsed.hash.length === 64
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        iterations: parsed.iterations,
      };
    }
    return DEFAULT_STATIC_AUTH;
  } catch {
    return DEFAULT_STATIC_AUTH;
  }
}

export async function checkAuthEnvironment(): Promise<{
  mode: AuthMode;
  configured: boolean;
}> {
  try {
    const res = await fetch('/api/auth/status');
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return { mode: 'static', configured: true };
    }
    const json = (await res.json()) as {
      status?: string;
      data?: { configured?: boolean };
    };
    if (json.status === 'success' && json.data) {
      return {
        mode: 'server',
        configured: Boolean(json.data.configured),
      };
    }
    return { mode: 'static', configured: true };
  } catch {
    return { mode: 'static', configured: true };
  }
}

export async function authenticatePortal(
  mode: AuthMode,
  configured: boolean,
  password: string
): Promise<{ token: string; source: AuthSource }> {
  if (mode === 'server') {
    const endpoint = configured ? '/api/auth/login' : '/api/auth/setup';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const json = (await res.json()) as {
        status?: string;
        message?: string;
        data?: { token?: string; source?: 'env' | 'claimed' };
      };
      if (!res.ok || json.status !== 'success' || !json.data?.token) {
        throw new Error(json.message || 'Password yang Anda masukkan salah.');
      }
      return {
        token: json.data.token,
        source: json.data.source || 'claimed',
      };
    }
    // If server route was absent on static host, fall through to static verification
  }

  const record = loadStaticAuthRecord();
  const derivedHex = await derivePbkdf2Hex(password, record.salt, record.iterations);
  if (!constantTimeHexEqual(derivedHex, record.hash)) {
    throw new Error('Password yang Anda masukkan salah.');
  }

  const randomBytes = new Uint8Array(16);
  window.crypto.getRandomValues(randomBytes);
  return {
    token: `static-${bytesToHex(randomBytes)}`,
    source: 'static',
  };
}

export async function changePortalPassword(
  authSource: AuthSource,
  authToken: string | null,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (authSource === 'static') {
    const currentRecord = loadStaticAuthRecord();
    const currentDerived = await derivePbkdf2Hex(
      currentPassword,
      currentRecord.salt,
      currentRecord.iterations
    );
    if (!constantTimeHexEqual(currentDerived, currentRecord.hash)) {
      throw new Error('Password saat ini tidak cocok.');
    }
    const newSaltBytes = new Uint8Array(16);
    window.crypto.getRandomValues(newSaltBytes);
    const newSaltHex = bytesToHex(newSaltBytes);
    const newHashHex = await derivePbkdf2Hex(newPassword, newSaltHex, 100000);
    localStorage.setItem(
      STATIC_AUTH_KEY,
      JSON.stringify({ salt: newSaltHex, hash: newHashHex, iterations: 100000 })
    );
    return;
  }

  if (!authToken) {
    throw new Error('Sesi login tidak ditemukan.');
  }
  const res = await fetch('/api/auth/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const json = (await res.json()) as { status?: string; message?: string };
  if (!res.ok || json.status !== 'success') {
    throw new Error(json.message || 'Gagal memperbarui password.');
  }
}
