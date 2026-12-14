import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { DEFAULT_LOGO_URL, sanitizeUserAllowedViews } from '../config/formsCatalog';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { AdminRoleRecord, AppSettings } from '../types/sipm';
import { isAllowedGasUrl } from './gasApi';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'stafsdm.alandalus@gmail.com';
const PORTAL_CONFIG_COLLECTION = 'portalConfig';
const PORTAL_CONFIG_DOC_ID = 'main';
const ADMINS_COLLECTION = 'admins';

export interface CloudPortalConfigResult {
  exists: boolean;
  settings: Partial<AppSettings>;
  updatedAt?: string;
}

export async function checkUserIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `${ADMINS_COLLECTION}/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, ADMINS_COLLECTION, user.uid));
    return snap.exists();
  } catch (err) {
    // Non-admins querying their own missing doc are allowed by rules, so any real failure should be logged safely
    console.warn('Admin check warning:', err, path);
    return false;
  }
}

function parseCloudDoc(data: Record<string, unknown>): CloudPortalConfigResult {
  const rawGas = typeof data.gasUrl === 'string' ? data.gasUrl.trim() : '';
  const rawLogo = typeof data.logoUrl === 'string' ? data.logoUrl.trim() : '';
  const rawTotal = Number(data.totalSantriAktif);
  const rawTahun =
    typeof data.tahunPelajaranDefault === 'string' ? data.tahunPelajaranDefault.trim() : '';
  const rawUnit = typeof data.namaUnitDefault === 'string' ? data.namaUnitDefault.trim() : '';

  let updatedAtIso = '';
  if (data.updatedAt instanceof Timestamp) {
    updatedAtIso = data.updatedAt.toDate().toISOString();
  }

  return {
    exists: true,
    settings: {
      gasUrl: rawGas,
      totalSantriAktif:
        Number.isFinite(rawTotal) && rawTotal >= 1 ? Math.round(rawTotal) : 450,
      logoUrl: rawLogo || DEFAULT_LOGO_URL,
      tahunPelajaranDefault: rawTahun || '2026/2027',
      namaUnitDefault: rawUnit || 'Pesantren Islam Internasional Al-Andalus',
      userAllowedViews: sanitizeUserAllowedViews(data.userAllowedViews),
    },
    updatedAt: updatedAtIso,
  };
}

export async function fetchCloudPortalConfig(): Promise<CloudPortalConfigResult> {
  const path = `${PORTAL_CONFIG_COLLECTION}/${PORTAL_CONFIG_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, PORTAL_CONFIG_COLLECTION, PORTAL_CONFIG_DOC_ID));
    if (!snap.exists()) {
      return { exists: false, settings: {} };
    }
    return parseCloudDoc(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeCloudPortalConfig(
  onUpdate: (result: CloudPortalConfigResult) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `${PORTAL_CONFIG_COLLECTION}/${PORTAL_CONFIG_DOC_ID}`;
  const docRef = doc(db, PORTAL_CONFIG_COLLECTION, PORTAL_CONFIG_DOC_ID);
  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) {
        onUpdate({ exists: false, settings: {} });
        return;
      }
      onUpdate(parseCloudDoc(snap.data() as Record<string, unknown>));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveCloudPortalConfig(
  settings: AppSettings,
  adminUid: string
): Promise<void> {
  const path = `${PORTAL_CONFIG_COLLECTION}/${PORTAL_CONFIG_DOC_ID}`;
  const cleanGas = settings.gasUrl.trim();
  if (cleanGas && !isAllowedGasUrl(cleanGas)) {
    throw new Error(
      'URL Google Apps Script harus diawali https://script.google.com/ atau https://script.googleusercontent.com/.'
    );
  }

  const rawLogo = settings.logoUrl.trim();
  const safeLogo =
    rawLogo.length <= 290000
      ? rawLogo
      : DEFAULT_LOGO_URL;

  const payload = {
    gasUrl: cleanGas.slice(0, 500),
    totalSantriAktif: Math.max(1, Math.min(100000, Math.round(Number(settings.totalSantriAktif) || 450))),
    logoUrl: safeLogo,
    tahunPelajaranDefault: (settings.tahunPelajaranDefault.trim() || '2026/2027').slice(0, 50),
    namaUnitDefault: (
      settings.namaUnitDefault.trim() || 'Pesantren Islam Internasional Al-Andalus'
    ).slice(0, 160),
    userAllowedViews: sanitizeUserAllowedViews(settings.userAllowedViews),
    updatedByUid: adminUid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, PORTAL_CONFIG_COLLECTION, PORTAL_CONFIG_DOC_ID), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listCloudAdmins(): Promise<AdminRoleRecord[]> {
  const path = ADMINS_COLLECTION;
  try {
    const q = query(collection(db, ADMINS_COLLECTION), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        uid: typeof data.uid === 'string' ? data.uid : d.id,
        label: typeof data.label === 'string' ? data.label : 'Admin',
        addedByUid: typeof data.addedByUid === 'string' ? data.addedByUid : '',
        createdAt:
          data.createdAt instanceof Timestamp
            ? data.createdAt.toDate().toISOString()
            : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addCloudAdmin(
  uid: string,
  label: string,
  addedByUid: string
): Promise<void> {
  const cleanUid = uid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('UID Firebase tidak valid (hanya huruf, angka, - atau _).');
  }
  const cleanLabel = label.trim().slice(0, 120);
  if (!cleanLabel) {
    throw new Error('Masukkan nama/jabatan Admin terlebih dahulu.');
  }
  const path = `${ADMINS_COLLECTION}/${cleanUid}`;
  try {
    await setDoc(doc(db, ADMINS_COLLECTION, cleanUid), {
      uid: cleanUid,
      label: cleanLabel,
      addedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeCloudAdmin(uid: string): Promise<void> {
  const cleanUid = uid.trim();
  const path = `${ADMINS_COLLECTION}/${cleanUid}`;
  try {
    await deleteDoc(doc(db, ADMINS_COLLECTION, cleanUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
