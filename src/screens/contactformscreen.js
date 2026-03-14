import { View } from 'react-native';
import ContactForm from '../components/contactform.js';
import { useContactsContext } from '../context/contactscontex';

const ContactFormScreen = ({ navigation, route }) => {
  // route.params may be undefined when creating a new contact, so
  // provide a default empty object.  downstream we check for an
  // `id` property to determine whether we're editing or adding.
  const { contact = {} } = route.params || {};

  const { addContact, editContact } = useContactsContext();

  const onSubmit = ({ name, phone, email }) => {
    // Build the payload that our context expects.  When editing we
    // merge the new values with the existing contact (in case other
    // fields are added in the future); when creating we just pass the
    // values directly.
    const payload = { name, phone, email };

    if (contact.id !== undefined) {
      // existing contact -> update
      editContact(contact.id, { ...contact, ...payload });
    } else {
      // new contact -> add
      addContact(payload);
    }

    // once the context has been notified we simply go back to the
    // previous screen rather than hard-coding the list route; this
    // handles both add and edit flows uniformly.
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1 }}>
      <ContactForm contact={contact} onSubmit={onSubmit} />
    </View>
  );
};

export default ContactFormScreen;