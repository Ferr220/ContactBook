import { View } from 'react-native';
import ContactCard from '../components/contactcard.js';
import { useContactsContext } from '../context/contactscontex.js';

const ContactViewScreen = ({ navigation, route }) => {
  const { contacts, isOnline, isSyncing, syncPendingChanges } = useContactsContext();
  const { contact } = route.params;
  const currentContact = contacts.find(item => item.id === contact.id) || contact;

  return (
    <View style={{ flex: 1 }}>
      <ContactCard
        contact={currentContact}
        isOnline={isOnline}
        isSyncing={isSyncing}
        onSync={syncPendingChanges}
      />
    </View>
  );
};

export default ContactViewScreen;