import { Alert } from 'react-native';
import { Card, Text, Avatar, IconButton } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useContactsContext } from '../context/contactscontex.js';

const ContactCard = ({ contact }) => {
  const navigation = useNavigation();
  const { removeContact } = useContactsContext();

  const handleDelete = () => {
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
            navigation.navigate('contactlist');
          },
        },
      ],
    );
  };

  return (
    <Card style={{ margin: 8 }}>
      <Card.Title
        title={contact.name}
        subtitle={contact.phone}
        left={props => <Avatar.Text {...props} label={contact.name?.[0] || '?'} />}
      />
      <Card.Content>
        {contact.email && <Text>Email: {contact.email}</Text>}
      </Card.Content>
      <Card.Actions>
        <IconButton
          icon="pencil"
          size={20}
          accessibilityLabel="Edit contact"
          onPress={() => navigation.navigate('contactform', { contact })}
        />
        <IconButton
          icon="delete"
          size={20}
          accessibilityLabel="Remove contact"
          onPress={handleDelete}
        />
      </Card.Actions>
    </Card>
  );
};

export default ContactCard;