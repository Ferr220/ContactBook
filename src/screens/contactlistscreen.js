import { useEffect } from 'react';
import { Alert, FlatList, View } from 'react-native';
import { FAB } from 'react-native-paper';
import ContactListItem from '../components/contactlistitem.js';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useContactsContext } from '../context/contactscontex.js';

const ContactListScreen = ({ navigation }) => {
  // the hook returns the inset values directly, not wrapped in an `insets` object
  const insets = useSafeAreaInsets();
  const { contacts, removeContact } = useContactsContext();

  useEffect(() => {
    // TODO: fetch contacts from database and update context if needed
  }, []);

  const confirmDelete = contact => {
    Alert.alert(
      'Eliminar contacto',
      `Se eliminara a ${contact.name}. Esta accion no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await removeContact(contact.id);
          },
        },
      ],
    );
  };

  const renderItem = ({ item }) => (
    <ContactListItem
      contact={item}
      onPress={() => navigation.navigate('contactview', { contact: item })}
      onEdit={() => navigation.navigate('contactform', { contact: item })}
      onDelete={() => confirmDelete(item)}
    />
  );

  return (
    // guard against undefined just in case the hook hasn't resolved yet
    <View style={{ flex: 1, marginBottom: insets?.bottom ?? 0 }}>
      {/* FlatList to render all contacts */}
      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
      />

      {/* FAB to add a new contact */}
      <FAB
        icon="plus"
        style={{ position: 'absolute', bottom: 16, right: 16 }}
        onPress={() => navigation.navigate('contactform', { contact: {} })}
      />
    </View>
  );
};

export default ContactListScreen;