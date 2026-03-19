import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import ContactListScreen from './screens/contactlistscreen.js';
import ContactFormScreen from './screens/contactformscreen.js';
import ContactViewScreen from './screens/contactviewscreen.js';
import { DefaultTheme, IconButton, Provider as PaperProvider } from 'react-native-paper';
import { ContactsProvider } from './context/contactscontex.js';

const Stack = createStackNavigator();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#0f766e',
    secondary: '#f59e0b',
    background: '#f8fafc',
    surface: '#ffffff',
  },
};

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
  return (
    <PaperProvider theme={theme}>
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
            options={{ title: 'Contact Book' }}
          />
          <Stack.Screen
            name="contactview"
            component={ContactViewScreen}
            options={({ navigation }) => ({
              title: 'Detalle del contacto',
              headerBackVisible: false,
              headerLeft: () => <HeaderBackButton navigation={navigation} />,
            })}
          />
          <Stack.Screen
            name="contactform"
            component={ContactFormScreen}
            options={({ navigation }) => ({
              title: 'Formulario de contacto',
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