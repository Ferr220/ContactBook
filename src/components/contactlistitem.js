import { List, Avatar, IconButton } from 'react-native-paper';

const ContactListItem = ({ contact, onPress, onEdit, onDelete }) => {
  const { name, phone } = contact;

  return (
    <List.Item
      title={name}
      description={phone}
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