import { Alert } from 'react-native';
import { Card, Text, Avatar, Button, IconButton } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useContactsContext } from '../context/contactscontex.js';

const statusLabels = {
  synced: 'Sincronizado',
  pending_create: 'Pendiente de alta',
  pending_update: 'Pendiente de actualizacion',
  pending_delete: 'Pendiente de eliminacion',
  sync_error: 'Error de sincronizacion',
};

const ContactCard = ({ contact, isOnline, isSyncing, onSync }) => {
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
        <Text style={{ marginTop: 8 }}>
          Estado: {statusLabels[contact.syncStatus] || 'Sin estado'}
        </Text>
        <Text>Ultima modificacion: {new Date(contact.lastModified).toLocaleString('es-CO')}</Text>
        {contact.lastSyncedAt ? (
          <Text>Ultima sincronizacion: {new Date(contact.lastSyncedAt).toLocaleString('es-CO')}</Text>
        ) : (
          <Text>Aun no se ha sincronizado.</Text>
        )}
        {contact.syncError ? (
          <Text style={{ marginTop: 8, color: '#b91c1c' }}>{contact.syncError}</Text>
        ) : null}
      </Card.Content>
      <Card.Actions>
        <Button
          mode="outlined"
          onPress={onSync}
          disabled={!isOnline || isSyncing || contact.syncStatus === 'synced'}
        >
          Intentar sync
        </Button>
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