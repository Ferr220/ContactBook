import { View } from 'react-native';
import { List, Avatar, IconButton, Text } from 'react-native-paper';

const statusLabels = {
  synced: 'Sincronizado',
  pending_create: 'Alta pendiente',
  pending_update: 'Actualizacion pendiente',
  pending_delete: 'Eliminacion pendiente',
  sync_error: 'Error de sync',
};

const ContactListItem = ({ contact, onPress, onEdit, onDelete }) => {
  const { name, phone } = contact;

  return (
    <List.Item
      title={name}
      description={() => (
        <View>
          <Text>{phone}</Text>
          <Text style={{ color: contact.syncStatus === 'sync_error' ? '#b91c1c' : '#4b5563' }}>
            {statusLabels[contact.syncStatus] || 'Sin estado'}
          </Text>
        </View>
      )}
      left={() => <Avatar.Text size={40} label={name ? name[0] : '?'} />}
      right={() => (
        <>
          <IconButton
            icon="pencil"
            accessibilityLabel="Editar contacto"
            onPress={onEdit}
          />
          <IconButton
            icon="delete"
            accessibilityLabel="Eliminar contacto"
            onPress={onDelete}
          />
        </>
      )}
      onPress={onPress}
    />
  );
};

export default ContactListItem;