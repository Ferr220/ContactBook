import React, { useContext, useState, useEffect, createContext } from 'react';
import {
  openRealm,
  createContactRealm,
  readAllContacts,
  updateContactRealm,
  deleteContactRealm,
} from '../db/realm';

export const ContactsContext = createContext();

export const ContactsProvider = ({ children }) => {
  const [contacts, setContacts] = useState([]);

  // initialize realm and load existing contacts when provider mounts
  useEffect(() => {
    const init = async () => {
      await openRealm();
      await getContacts();
    };

    init();
  }, []);

  const addContact = async contact => {
    // ensure realm is open and create the record; the helper returns the
    // generated id so that we can mirror it in state.
    const newId = createContactRealm(contact);
    setContacts(prev => [...prev, { ...contact, id: newId }]);
  };

  const getContacts = async () => {
    const allContacts = readAllContacts();
    setContacts(allContacts);
  };

  const editContact = async (id, newData) => {
    // Update in realm first, then update local state to stay in sync.
    updateContactRealm(id, newData);
    setContacts(prev => prev.map(c => (c.id === id ? { ...c, ...newData } : c)));
  };

  const removeContact = async id => {
    deleteContactRealm(id);
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  const value = { contacts, setContacts, addContact, editContact, removeContact };

  return (
    <ContactsContext.Provider value={value}>
      {children}
    </ContactsContext.Provider>
  );
};

export const useContactsContext = () => useContext(ContactsContext);