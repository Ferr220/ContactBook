import React, { useContext, useState, useEffect, createContext } from 'react';
import { checkConnectivityNow, watchConnectivity } from '../services/connectivityservice';
import {
  openRealm,
  createContactRealm,
  readAllContacts,
  updateContactRealm,
  deleteContactRealm,
  getPendingSyncCountRealm,
} from '../db/realm';
import { syncPendingContacts } from '../services/syncservice';

export const ContactsContext = createContext();

export const ContactsProvider = ({ children }) => {
  const [contacts, setContacts] = useState([]);
  const [isReady, setIsReady] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSyncAt, setLastSyncAt] = useState(null);
  const [syncError, setSyncError] = useState('');

  const ensureRealmReady = async () => {
    await openRealm();
  };

  const refreshContacts = async () => {
    await ensureRealmReady();
    const allContacts = readAllContacts();
    setContacts(allContacts);
    setPendingCount(getPendingSyncCountRealm());
  };

  const syncPendingChanges = async () => {
    if (!isOnline || isSyncing) {
      return;
    }

    setIsSyncing(true);
    setSyncError('');

    try {
      const result = await syncPendingContacts();
      await refreshContacts();

      if (result.syncedCount > 0) {
        setLastSyncAt(Date.now());
      }
    } catch (error) {
      setSyncError(error?.message || 'No fue posible sincronizar los cambios.');
      await refreshContacts();
    } finally {
      setIsSyncing(false);
    }
  };

  // initialize realm and load existing contacts when provider mounts
  useEffect(() => {
    const init = async () => {
      await ensureRealmReady();
      await refreshContacts();
      setIsOnline(await checkConnectivityNow());
      setIsReady(true);
    };

    init();
  }, []);

  useEffect(() => watchConnectivity(setIsOnline), []);

  useEffect(() => {
    if (isReady && isOnline && pendingCount > 0) {
      syncPendingChanges();
    }
  }, [isOnline, isReady, pendingCount]);

  const addContact = async contact => {
    await ensureRealmReady();
    createContactRealm(contact);
    await refreshContacts();

    if (isOnline) {
      await syncPendingChanges();
    }
  };

  const getContacts = async () => {
    await ensureRealmReady();
    await refreshContacts();
  };

  const editContact = async (id, newData) => {
    await ensureRealmReady();
    updateContactRealm(id, newData);
    await refreshContacts();

    if (isOnline) {
      await syncPendingChanges();
    }
  };

  const removeContact = async id => {
    await ensureRealmReady();
    deleteContactRealm(id);
    await refreshContacts();

    if (isOnline) {
      await syncPendingChanges();
    }
  };

  const value = {
    contacts,
    setContacts,
    addContact,
    editContact,
    removeContact,
    getContacts,
    isReady,
    isOnline,
    isSyncing,
    pendingCount,
    lastSyncAt,
    syncError,
    syncPendingChanges,
  };

  return (
    <ContactsContext.Provider value={value}>
      {children}
    </ContactsContext.Provider>
  );
};

export const useContactsContext = () => useContext(ContactsContext);