import Realm from 'realm';

const SYNC_STATUS = {
    synced: 'synced',
    pendingCreate: 'pending_create',
    pendingUpdate: 'pending_update',
    pendingDelete: 'pending_delete',
    syncError: 'sync_error',
};

const ContactSchema = {
    name: 'Contact',
    primaryKey: '_id',
    properties: {
        _id: 'int',
        remoteId: 'string?',
        name: 'string',
        phone: 'string',
        email: 'string?',
        syncStatus: { type: 'string', default: SYNC_STATUS.synced },
        lastModified: { type: 'int', default: 0 },
        lastSyncedAt: { type: 'int', default: 0 },
        syncError: 'string?',
        isDeleted: { type: 'bool', default: false },
    },
};

const SyncOperationSchema = {
    name: 'SyncOperation',
    primaryKey: '_id',
    properties: {
        _id: 'string',
        contactId: 'int',
        type: 'string',
        payload: 'string?',
        updatedAt: 'int',
        retryCount: { type: 'int', default: 0 },
        lastError: 'string?',
    },
};

let realm;

const getRealm = () => {
    if (!realm) {
        throw new Error('Realm no esta inicializado.');
    }

    return realm;
};

const serializeContact = contact => ({
    id: contact._id,
    remoteId: contact.remoteId || null,
    name: contact.name,
    phone: contact.phone,
    email: contact.email || '',
    syncStatus: contact.syncStatus,
    lastModified: contact.lastModified,
    lastSyncedAt: contact.lastSyncedAt,
    syncError: contact.syncError || '',
    isDeleted: contact.isDeleted,
});

const buildOperationPayload = contact =>
    JSON.stringify({
        id: contact._id,
        remoteId: contact.remoteId || null,
        name: contact.name,
        phone: contact.phone,
        email: contact.email || null,
        lastModified: contact.lastModified,
        syncStatus: contact.syncStatus,
    });

const parseOperationPayload = payload => {
    if (!payload) {
        return null;
    }

    return JSON.parse(payload);
};

const upsertSyncOperation = (currentRealm, contactId, type, payload) => {
    currentRealm.create(
        'SyncOperation',
        {
            _id: String(contactId),
            contactId,
            type,
            payload,
            updatedAt: Date.now(),
            retryCount: 0,
            lastError: null,
        },
        Realm.UpdateMode.Modified,
    );
};

const removeSyncOperation = (currentRealm, contactId) => {
    const operation = currentRealm.objectForPrimaryKey('SyncOperation', String(contactId));

    if (operation) {
        currentRealm.delete(operation);
    }
};

export const openRealm = async () => {
    if (realm && !realm.isClosed) {
        return realm;
    }

    realm = await Realm.open({
        path: 'contactsRealm.realm',
        schema: [ContactSchema, SyncOperationSchema],
        schemaVersion: 2,
        onMigration: (oldRealm, newRealm) => {
            if (oldRealm.schemaVersion < 2) {
                const oldContacts = oldRealm.objects('Contact');
                const newContacts = newRealm.objects('Contact');
                const migratedAt = Date.now();

                for (let index = 0; index < oldContacts.length; index += 1) {
                    newContacts[index].remoteId = null;
                    newContacts[index].syncStatus = SYNC_STATUS.synced;
                    newContacts[index].lastModified = migratedAt;
                    newContacts[index].lastSyncedAt = migratedAt;
                    newContacts[index].syncError = null;
                    newContacts[index].isDeleted = false;
                }
            }
        },
    });

    return realm;
};

export const createContactRealm = newData => {
    const currentRealm = getRealm();
    let createdContact;

    currentRealm.write(() => {
        const maxId = currentRealm.objects('Contact').max('_id');
        const newId = typeof maxId === 'number' ? maxId + 1 : 1;
        const timestamp = Date.now();

        createdContact = currentRealm.create('Contact', {
            _id: newId,
            remoteId: null,
            name: newData.name,
            phone: newData.phone,
            email: newData.email || null,
            syncStatus: SYNC_STATUS.pendingCreate,
            lastModified: timestamp,
            lastSyncedAt: 0,
            syncError: null,
            isDeleted: false,
        });

        upsertSyncOperation(
            currentRealm,
            newId,
            'create',
            buildOperationPayload(createdContact),
        );
    });

    return serializeContact(createdContact);
};

export const readAllContacts = () => {
    const currentRealm = getRealm();
    const contacts = currentRealm
        .objects('Contact')
        .filtered('isDeleted == false')
        .sorted('lastModified', true);

    return Array.from(contacts, serializeContact);
};

export const getContactById = id => {
    const currentRealm = getRealm();
    const contact = currentRealm.objectForPrimaryKey('Contact', id);

    if (!contact || contact.isDeleted) {
        return null;
    }

    return serializeContact(contact);
};

export const updateContactRealm = (id, newData) => {
    const currentRealm = getRealm();
    let updatedContact = null;

    currentRealm.write(() => {
        const contact = currentRealm.objectForPrimaryKey('Contact', id);

        if (!contact || contact.isDeleted) {
            return;
        }

        contact.name = newData.name;
        contact.phone = newData.phone;
        contact.email = newData.email || null;
        contact.lastModified = Date.now();
        contact.syncError = null;
        contact.syncStatus =
            contact.syncStatus === SYNC_STATUS.pendingCreate
                ? SYNC_STATUS.pendingCreate
                : SYNC_STATUS.pendingUpdate;

        upsertSyncOperation(
            currentRealm,
            id,
            contact.syncStatus === SYNC_STATUS.pendingCreate ? 'create' : 'update',
            buildOperationPayload(contact),
        );

        updatedContact = serializeContact(contact);
    });

    return updatedContact;
};

export const deleteContactRealm = id => {
    const currentRealm = getRealm();

    currentRealm.write(() => {
        const contact = currentRealm.objectForPrimaryKey('Contact', id);

        if (!contact) {
            return;
        }

        if (contact.syncStatus === SYNC_STATUS.pendingCreate) {
            removeSyncOperation(currentRealm, id);
            currentRealm.delete(contact);
            return;
        }

        contact.isDeleted = true;
        contact.lastModified = Date.now();
        contact.syncError = null;
        contact.syncStatus = SYNC_STATUS.pendingDelete;

        upsertSyncOperation(
            currentRealm,
            id,
            'delete',
            JSON.stringify({ id, remoteId: contact.remoteId || null }),
        );
    });
};

export const getPendingOperationsRealm = () => {
    const currentRealm = getRealm();
    const operations = currentRealm.objects('SyncOperation').sorted('updatedAt');
    return Array.from(operations, operation => ({
        id: operation._id,
        contactId: operation.contactId,
        type: operation.type,
        payload: parseOperationPayload(operation.payload),
        updatedAt: operation.updatedAt,
        retryCount: operation.retryCount,
        lastError: operation.lastError || '',
    }));
};

export const getPendingSyncCountRealm = () => {
    const currentRealm = getRealm();
    return currentRealm.objects('SyncOperation').length;
};

export const markContactSyncedRealm = (id, remoteId) => {
    const currentRealm = getRealm();

    currentRealm.write(() => {
        const contact = currentRealm.objectForPrimaryKey('Contact', id);

        if (!contact) {
            removeSyncOperation(currentRealm, id);
            return;
        }

        contact.remoteId = remoteId || contact.remoteId || `remote-${id}`;
        contact.syncStatus = SYNC_STATUS.synced;
        contact.lastSyncedAt = Date.now();
        contact.syncError = null;
        removeSyncOperation(currentRealm, id);
    });
};

export const requeueContactRealm = id => {
    const currentRealm = getRealm();

    currentRealm.write(() => {
        const contact = currentRealm.objectForPrimaryKey('Contact', id);
        const operation = currentRealm.objectForPrimaryKey('SyncOperation', String(id));

        if (contact && !contact.isDeleted) {
            contact.syncStatus =
                contact.remoteId || contact.lastSyncedAt
                    ? SYNC_STATUS.pendingUpdate
                    : SYNC_STATUS.pendingCreate;
            contact.syncError = null;
        }

        if (operation) {
            operation.lastError = null;
            operation.updatedAt = Date.now();
        }
    });
};

export const markContactSyncErrorRealm = (id, message) => {
    const currentRealm = getRealm();

    currentRealm.write(() => {
        const contact = currentRealm.objectForPrimaryKey('Contact', id);
        const operation = currentRealm.objectForPrimaryKey('SyncOperation', String(id));

        if (contact && !contact.isDeleted) {
            contact.syncStatus = SYNC_STATUS.syncError;
            contact.syncError = message;
        }

        if (operation) {
            operation.retryCount += 1;
            operation.lastError = message;
            operation.updatedAt = Date.now();
        }
    });
};

export const purgeDeletedContactRealm = id => {
    const currentRealm = getRealm();

    currentRealm.write(() => {
        const contact = currentRealm.objectForPrimaryKey('Contact', id);
        removeSyncOperation(currentRealm, id);

        if (contact) {
            currentRealm.delete(contact);
        }
    });
};
