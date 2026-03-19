import { View } from 'react-native';
import ContactForm from '../components/contactform.js';
import { useContactsContext } from '../context/contactscontex';

const ContactFormScreen = ({ navigation, route }) => {
  const { contact = {} } = route.params || {};

  const { addContact, editContact, isOnline } = useContactsContext();

  const onSubmit = ({ name, phone, email }) => {
    const payload = { name, phone, email };

    if (contact.id !== undefined) {
      editContact(contact.id, { ...contact, ...payload });
    } else {
      addContact(payload);
    }

    navigation.goBack();
  };

  return (
    <View style={{ flex: 1 }}>
      <ContactForm contact={contact} onSubmit={onSubmit} isOnline={isOnline} />
    </View>
  );
};

export default ContactFormScreen;