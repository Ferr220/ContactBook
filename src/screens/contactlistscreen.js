import { Alert, FlatList, View } from 'react-native';
import { ActivityIndicator, Button, FAB, Surface, Text } from 'react-native-paper';
import ContactListItem from '../components/contactlistitem.js';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useContactsContext } from '../context/contactscontex.js';

const ContactListScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const {
    contacts,
    removeContact,
    isOnline,
    isSyncing,
    pendingCount,
    lastSyncAt,
    syncError,
    syncPendingChanges,
  } = useContactsContext();

  const lastSyncLabel = lastSyncAt
    ? new Date(lastSyncAt).toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Sin sincronizaciones aun';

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
    <View style={{ flex: 1, marginBottom: insets?.bottom ?? 0 }}>
      <Surface
        style={{
          margin: 12,
          padding: 14,
          borderRadius: 16,
          backgroundColor: isOnline ? '#ecfccb' : '#fef3c7',
        }}
      >
        <Text variant="titleSmall">
          {isOnline ? 'Modo online' : 'Modo offline'}
        </Text>
        <Text style={{ marginTop: 4 }}>
          {isOnline
            ? 'Hay conectividad disponible. Los cambios pendientes pueden consolidarse en Realm o enviarse a un backend si luego lo configuras.'
            : 'No hay conectividad disponible. Los cambios quedan guardados en Realm y marcados como pendientes.'}
        </Text>
        <Text style={{ marginTop: 8 }}>
          Pendientes: {pendingCount} | Ultima sincronizacion: {lastSyncLabel}
        </Text>
        {syncError ? (
          <Text style={{ marginTop: 8, color: '#b91c1c' }}>{syncError}</Text>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <Button
            mode="contained"
            onPress={syncPendingChanges}
            disabled={!isOnline || isSyncing || pendingCount === 0}
          >
            Sincronizar ahora
          </Button>
        </View>
        {isSyncing ? <ActivityIndicator style={{ marginTop: 12 }} /> : null}
      </Surface>

      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={{ padding: 24 }}>
            <Text variant="titleMedium">No hay contactos visibles.</Text>
            <Text style={{ marginTop: 4 }}>
              Crea uno nuevo y se persistira de inmediato en Realm.
            </Text>
          </View>
        }
      />

      <FAB
        icon="plus"
        style={{ position: 'absolute', bottom: 16, right: 16 }}
        onPress={() => navigation.navigate('contactform', { contact: {} })}
      />
    </View>
  );
};

export default ContactListScreen;