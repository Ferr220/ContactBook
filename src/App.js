import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import ContactListScreen from './screens/contactlistscreen.js';
import ContactFormScreen from './screens/contactformscreen.js';
import ContactViewScreen from './screens/contactviewscreen.js';
import { IconButton, Provider as PaperProvider } from 'react-native-paper';
import { ContactsProvider } from './context/contactscontex.js';

const Stack = createStackNavigator();

const HeaderBackButton = ({ navigation }) => (
  <IconButton
    icon="arrow-left"
    iconColor="#111827"
    size={22}
    accessibilityLabel="Volver atras"
    onPress={() => navigation.goBack()}
  />
);

export default function App() {
  // no need to call the hook here – we just render the provider component
  return (
    <PaperProvider>
      <ContactsProvider>
        <NavigationContainer>
        <Stack.Navigator
          initialRouteName="contactlist"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#ffffff',
            },
            headerTintColor: '#111827',
            headerTitleStyle: {
              color: '#111827',
            },
          }}
        >
          <Stack.Screen
            name="contactlist"
            component={ContactListScreen}
            options={{ title: 'Contacts' }}
          />
          <Stack.Screen
            name="contactview"
            component={ContactViewScreen}
            options={({ navigation }) => ({
              title: 'View Contact',
              headerBackVisible: false,
              headerLeft: () => <HeaderBackButton navigation={navigation} />,
            })}
          />
          <Stack.Screen
            name="contactform"
            component={ContactFormScreen}
            options={({ navigation }) => ({
              title: 'Edit Contact',
              headerBackVisible: false,
              headerLeft: () => <HeaderBackButton navigation={navigation} />,
            })}
          />
        </Stack.Navigator>
      </NavigationContainer>
      </ContactsProvider>
    </PaperProvider>
  );
}