'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  LogIn,
  LogOut,
  Trash2,
  Check,
  ShieldCheck,
  Inbox,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '@/lib/firebase';
import { COMMISSION_SERVICES, type Locale } from '@/lib/monograph-data';
import { COMMISSION_LIMITS } from '@/lib/statistics';
import { soundEngine } from '@/lib/sound-engine';

export type CommissionStatus = 'new' | 'reviewed' | 'archived';

interface CommissionRecord {
  id: string;
  referenceId: string;
  name: string;
  email: string;
  services: string[];
  budget: string;
  brief: string;
  locale: 'en' | 'id';
  status: CommissionStatus;
  adminNote: string;
  createdAt?: Timestamp | null;
}

interface StudioLedgerDrawerProps {
  open: boolean;
  locale: Locale;
  onClose: () => void;
}

const STATUS_OPTIONS: CommissionStatus[] = ['new', 'reviewed', 'archived'];

function formatRecordDate(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just logged';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Makassar',
    }).format(ts.toDate()) + ' WITA';
  } catch {
    return ts.toDate().toISOString().slice(0, 16);
  }
}

export function StudioLedgerDrawer({
  open,
  locale,
  onClose,
}: StudioLedgerDrawerProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [records, setRecords] = useState<CommissionRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | CommissionStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const isStudioAdmin = Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !authReady || !isStudioAdmin) {
      return;
    }

    const commissionsPath = 'commissions';
    const q = query(
      collection(db, commissionsPath),
      orderBy('createdAt', 'desc')
    );

    const startTimer = window.setTimeout(() => setLoadingRecords(true), 0);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: CommissionRecord[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            referenceId: String(data.referenceId ?? snap.id),
            name: String(data.name ?? ''),
            email: String(data.email ?? ''),
            services: Array.isArray(data.services) ? data.services.map(String) : [],
            budget: String(data.budget ?? ''),
            brief: String(data.brief ?? ''),
            locale: data.locale === 'id' ? 'id' : 'en',
            status: (data.status as CommissionStatus) ?? 'new',
            adminNote: String(data.adminNote ?? ''),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });
        setRecords(next);
        setLoadingRecords(false);
      },
      (error) => {
        setLoadingRecords(false);
        try {
          handleFirestoreError(error, OperationType.LIST, commissionsPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );

    return () => {
      window.clearTimeout(startTimer);
      unsubscribe();
    };
  }, [open, authReady, isStudioAdmin]);

  const handleSignIn = async () => {
    soundEngine.playMechanicalClick();
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    }
  };

  const handleSignOut = async () => {
    soundEngine.playMechanicalClick();
    setRecords([]);
    await signOut(auth);
  };

  const handleUpdateRecord = async (
    record: CommissionRecord,
    nextStatus: CommissionStatus,
    nextNote: string
  ) => {
    soundEngine.playMechanicalClick();
    const safeNote = nextNote.slice(0, COMMISSION_LIMITS.adminNoteMax);
    const path = `commissions/${record.id}`;
    setSavingId(record.id);
    try {
      await updateDoc(doc(db, 'commissions', record.id), {
        status: nextStatus,
        adminNote: safeNote,
        updatedAt: serverTimestamp(),
      });
      setSavedId(record.id);
      window.setTimeout(() => {
        setSavedId((prev) => (prev === record.id ? null : prev));
      }, 1800);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    soundEngine.playMechanicalClick();
    const path = `commissions/${recordId}`;
    try {
      await deleteDoc(doc(db, 'commissions', recordId));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  };

  const getServiceLabel = (id: string) => {
    const found = COMMISSION_SERVICES.find((s) => s.id === id);
    if (!found) return id;
    return locale === 'en' ? found.en : found.idLabel;
  };

  const filteredRecords =
    statusFilter === 'all'
      ? records
      : records.filter((r) => r.status === statusFilter);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="studio-ledger-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="no-print fixed inset-0 z-50 flex justify-end bg-[#1C1B19]/60"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-2xl flex-col border-l border-[#1C1B19]/25 bg-[#F5F2EA] text-[#1C1B19]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#1C1B19]/[0.15] px-6 py-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A7B4F]">
                  FIRESTORE ARCHIVE · PRIVATE ACCESS
                </p>
                <h2
                  id="studio-ledger-title"
                  className="mt-0.5 font-serif text-2xl text-[#1C1B19]"
                >
                  {locale === 'en'
                    ? 'Studio Commission Ledger'
                    : 'Buku Besar Komisi Studio'}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  onClose();
                }}
                aria-label="Close studio commission ledger"
                className="inline-flex h-8 w-8 items-center justify-center border border-[#1C1B19]/25 text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {!authReady ? (
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5C5852]">
                  {locale === 'en' ? 'CHECKING CREDENTIALS...' : 'MEMERIKSA AKSES...'}
                </p>
              ) : !user ? (
                <div className="border border-[#1C1B19]/[0.16] bg-[#FAF8F3] p-6 sm:p-8">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9A7B4F]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {locale === 'en'
                        ? 'STUDIO OWNER AUTHENTICATION'
                        : 'OTENTIKASI PEMILIK STUDIO'}
                    </span>
                  </div>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-[#5C5852]">
                    {locale === 'en'
                      ? 'Client commission inquiries are encrypted in Firestore and readable exclusively by the verified studio owner account.'
                      : 'Permintaan komisi klien tersimpan di Firestore dan hanya dapat dibaca oleh akun pemilik studio yang terverifikasi.'}
                  </p>
                  {authError && (
                    <p role="alert" className="mt-3 text-xs text-[#9E2A2B]">
                      {authError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleSignIn}
                    className="mt-6 inline-flex items-center gap-2.5 bg-[#1C1B19] px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F2EA] transition-colors hover:bg-[#9A7B4F] cursor-pointer"
                  >
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {locale === 'en'
                        ? 'SIGN IN WITH GOOGLE'
                        : 'MASUK DENGAN GOOGLE'}
                    </span>
                  </button>
                </div>
              ) : !isStudioAdmin ? (
                <div className="border border-[#1C1B19]/[0.16] bg-[#FAF8F3] p-6">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9E2A2B]">
                    ACCESS RESTRICTED
                  </p>
                  <p className="mt-2 font-sans text-sm leading-relaxed text-[#5C5852]">
                    {locale === 'en'
                      ? `Signed in as ${user.email ?? 'unknown account'}. Only the verified studio administrator (${ADMIN_EMAIL}) can inspect client commission records.`
                      : `Masuk sebagai ${user.email ?? 'akun tidak dikenal'}. Hanya administrator studio terverifikasi (${ADMIN_EMAIL}) yang dapat melihat daftar komisi klien.`}
                  </p>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="mt-5 inline-flex items-center gap-2 border border-[#1C1B19] px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#1C1B19] hover:border-[#9A7B4F] hover:text-[#9A7B4F] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === 'en' ? 'SIGN OUT' : 'KELUAR'}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Admin bar & filter */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C1B19]/[0.14] pb-4">
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#5C5852]">
                      <span className="text-[#1C1B19] font-medium">{user.email}</span>
                      <span className="mx-2">·</span>
                      <span className="tabular-nums text-[#9A7B4F]">
                        {records.length} {locale === 'en' ? 'ENTRIES' : 'ENTRI'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852] hover:text-[#1C1B19] cursor-pointer"
                    >
                      <LogOut className="h-3 w-3" aria-hidden="true" />
                      <span>{locale === 'en' ? 'SIGN OUT' : 'KELUAR'}</span>
                    </button>
                  </div>

                  {/* Status Filter Strip */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(['all', ...STATUS_OPTIONS] as const).map((st) => {
                      const active = statusFilter === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            soundEngine.playMechanicalClick();
                            setStatusFilter(st);
                          }}
                          className={`border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F5F2EA]'
                              : 'border-[#1C1B19]/20 text-[#5C5852] hover:border-[#9A7B4F] hover:text-[#1C1B19]'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>

                  {/* Records List */}
                  {loadingRecords ? (
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5C5852]">
                      {locale === 'en'
                        ? 'SYNCING FIRESTORE LEDGER...'
                        : 'MENYINKRONKAN FIRESTORE...'}
                    </p>
                  ) : filteredRecords.length === 0 ? (
                    <div className="border border-dashed border-[#1C1B19]/20 bg-[#FAF8F3]/70 p-8 text-center">
                      <Inbox
                        className="mx-auto h-6 w-6 text-[#9A7B4F]/70"
                        aria-hidden="true"
                      />
                      <p className="mt-3 font-serif text-lg text-[#1C1B19]">
                        {locale === 'en'
                          ? 'No commission slips in this view yet.'
                          : 'Belum ada lembar komisi pada filter ini.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredRecords.map((rec) => {
                        const draftNote =
                          noteDrafts[rec.id] !== undefined
                            ? noteDrafts[rec.id]
                            : rec.adminNote;
                        return (
                          <article
                            key={rec.id}
                            className="border border-[#1C1B19]/[0.18] bg-[#FAF8F3] p-5 space-y-4"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1C1B19]/[0.12] pb-3">
                              <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em]">
                                <span className="font-semibold tabular-nums text-[#9A7B4F]">
                                  {rec.referenceId}
                                </span>
                                <span className="text-[#1C1B19]/30">·</span>
                                <span className="tabular-nums text-[#5C5852]">
                                  {formatRecordDate(rec.createdAt)}
                                </span>
                              </div>

                              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#1C1B19]">
                                {rec.budget}
                              </span>
                            </div>

                            <div>
                              <h3 className="font-serif text-xl text-[#1C1B19]">
                                {rec.name}
                              </h3>
                              <a
                                href={`mailto:${rec.email}?subject=Re:%20Commission%20${rec.referenceId}`}
                                className="font-mono text-xs text-[#9A7B4F] hover:underline"
                              >
                                {rec.email}
                              </a>
                              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#5C5852]">
                                {rec.services.map(getServiceLabel).join(' · ')}
                              </p>
                              <p className="mt-3 font-sans text-sm leading-relaxed text-[#1C1B19]/90 whitespace-pre-wrap">
                                {rec.brief}
                              </p>
                            </div>

                            {/* Status & Private Note Controls */}
                            <div className="border-t border-[#1C1B19]/[0.12] pt-3.5 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  {STATUS_OPTIONS.map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      disabled={savingId === rec.id}
                                      onClick={() =>
                                        handleUpdateRecord(rec, st, draftNote)
                                      }
                                      className={`border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                                        rec.status === st
                                          ? 'border-[#9A7B4F] bg-[#9A7B4F]/15 text-[#9A7B4F] font-semibold'
                                          : 'border-[#1C1B19]/20 text-[#5C5852] hover:border-[#1C1B19]'
                                      }`}
                                    >
                                      {st}
                                    </button>
                                  ))}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteRecord(rec.id)}
                                  aria-label={`Delete commission ${rec.referenceId}`}
                                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#9E2A2B]/80 hover:text-[#9E2A2B] cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{locale === 'en' ? 'Delete' : 'Hapus'}</span>
                                </button>
                              </div>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  maxLength={COMMISSION_LIMITS.adminNoteMax}
                                  value={draftNote}
                                  onChange={(e) =>
                                    setNoteDrafts((prev) => ({
                                      ...prev,
                                      [rec.id]: e.target.value,
                                    }))
                                  }
                                  placeholder={
                                    locale === 'en'
                                      ? 'Private studio triage note...'
                                      : 'Catatan internal studio...'
                                  }
                                  className="flex-1 border-b border-[#1C1B19]/25 bg-transparent py-1 text-xs text-[#1C1B19] placeholder:text-[#5C5852]/55 focus:border-[#9A7B4F] focus:outline-none"
                                />
                                <button
                                  type="button"
                                  disabled={savingId === rec.id}
                                  onClick={() =>
                                    handleUpdateRecord(rec, rec.status, draftNote)
                                  }
                                  className="inline-flex items-center gap-1 border border-[#1C1B19]/25 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#1C1B19] hover:border-[#9A7B4F] hover:text-[#9A7B4F] cursor-pointer"
                                >
                                  {savedId === rec.id ? (
                                    <>
                                      <Check className="h-3 w-3 text-[#9A7B4F]" aria-hidden="true" />
                                      <span>{locale === 'en' ? 'Saved' : 'Tersimpan'}</span>
                                    </>
                                  ) : (
                                    <span>{locale === 'en' ? 'Save Note' : 'Simpan'}</span>
                                  )}
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
