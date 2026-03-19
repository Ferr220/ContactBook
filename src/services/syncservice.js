import {
  getPendingOperationsRealm,
  markContactSyncErrorRealm,
  markContactSyncedRealm,
  purgeDeletedContactRealm,
  requeueContactRealm,
} from '../db/realm';
import { applyContactOperation, isSyncAdapterConfigured } from './contactsyncadapter';

export const syncPendingContacts = async () => {
  const operations = getPendingOperationsRealm();

  if (operations.length === 0) {
    return { syncedCount: 0 };
  }

  let syncedCount = 0;

  for (const operation of operations) {
    try {
      requeueContactRealm(operation.contactId);

      if (!isSyncAdapterConfigured()) {
        if (operation.type === 'delete') {
          purgeDeletedContactRealm(operation.contactId);
        } else {
          markContactSyncedRealm(operation.contactId, operation.payload?.remoteId);
        }

        syncedCount += 1;
        continue;
      }

      if (operation.type === 'delete') {
        await applyContactOperation(operation);
        purgeDeletedContactRealm(operation.contactId);
        syncedCount += 1;
        continue;
      }

      const response = await applyContactOperation(operation);
      markContactSyncedRealm(operation.contactId, response?.remoteId);
      syncedCount += 1;
    } catch (error) {
      markContactSyncErrorRealm(
        operation.contactId,
        error?.message || 'Ocurrio un error al sincronizar el contacto.',
      );
    }
  }

  return { syncedCount };
};