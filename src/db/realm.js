import Realm from 'realm';
// Define the Contact schema
const ContactSchema = {
    name: 'Contact',
    properties: {
        _id: 'int', // primary key
        name: 'string',
        phone: 'string',
        email: 'string?' // ? means optional
    },
    primaryKey: '_id',
};
let realm;
export const openRealm = async () => {
    realm = await Realm.open({
        path: 'contactsRealm.realm',
        schema: [ContactSchema],
        // sync: {
        // Assuming you have authenticated a user with Realm
        // user: app.currentUser,
        // Adjust this based on your sync config
        // partitionValue: "your_partition_key",
        // },
    });
};

export const createContactRealm = newData => {
    let newId;
    realm.write(() => {
        const maxId = realm.objects('Contact').max('_id');
        newId = maxId ? maxId + 1 : 1;
        realm.create('Contact', { ...newData, _id: newId });
    });
    return newId;
};

export const readAllContacts = () => {
    const contacts = realm.objects('Contact');
    // this returns a Results object (like an array)
    // You can convert to plain JS array if needed:
    return contacts.map(c => ({ 
        id: c._id,  // CHANGED: _id to id for consistency
        name: c.name, 
        phone: c.phone, 
        email: c.email 
    }));
};

export const updateContactRealm = (id, newData) => {
    realm.write(() => {
        let contact = realm.objectForPrimaryKey('Contact', id);
        if (contact) {
            // update fields
            contact.name = newData.name;
            contact.phone = newData.phone;
            contact.email = newData.email;
        }
    });
};

export const deleteContactRealm = (id) => {
    realm.write(() => {
        let contact = realm.objectForPrimaryKey('Contact', id);
        if (contact) {
            realm.delete(contact);
        }
    });
};