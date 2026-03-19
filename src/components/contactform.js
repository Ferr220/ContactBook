import { useState } from 'react';
import { TextInput, Button, HelperText, Surface, Text } from 'react-native-paper';

const ContactForm = ({ contact = {}, onSubmit, isOnline }) => {
  const [name, setName] = useState(contact.name || '');
  const [phone, setPhone] = useState(contact.phone || '');
  const [email, setEmail] = useState(contact.email || '');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const trimmedName = name.trim();
  const trimmedPhone = phone.trim();
  const trimmedEmail = email.trim();

  const hasNameError = trimmedName.length < 3;
  const hasPhoneError = !/^\+?[0-9\s()-]{7,}$/.test(trimmedPhone);
  const hasEmailError =
    trimmedEmail.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

  const handleSubmit = () => {
    setIsSubmitted(true);

    if (hasNameError || hasPhoneError || hasEmailError) {
      return;
    }

    onSubmit({
      name: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
    });
  };

  return (
    <Surface style={{ margin: 12, padding: 16, borderRadius: 16 }}>
      <Text variant="titleSmall" style={{ marginBottom: 8 }}>
        {isOnline
          ? 'Los cambios se guardan primero en Realm y luego pueden sincronizarse con un backend real.'
          : 'Estas sin conexion. El cambio queda guardado en Realm y marcado como pendiente.'}
      </Text>
      <TextInput
        label="Name"
        value={name}
        onChangeText={setName}
        mode="outlined"
        error={isSubmitted && hasNameError}
        style={{ marginBottom: 8 }}
      />
      <HelperText type="error" visible={isSubmitted && hasNameError}>
        El nombre debe tener al menos 3 caracteres.
      </HelperText>
      <TextInput
        label="Phone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        mode="outlined"
        error={isSubmitted && hasPhoneError}
        style={{ marginBottom: 8 }}
      />
      <HelperText type="error" visible={isSubmitted && hasPhoneError}>
        Ingresa un telefono valido con al menos 7 digitos.
      </HelperText>
      <TextInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        mode="outlined"
        autoCapitalize="none"
        error={isSubmitted && hasEmailError}
        style={{ marginBottom: 16 }}
      />
      <HelperText type="error" visible={isSubmitted && hasEmailError}>
        Si agregas un correo, debe tener un formato valido.
      </HelperText>
      <Button
        mode="contained"
        onPress={handleSubmit}
      >
        Guardar en Realm
      </Button>
    </Surface>
  );
};

export default ContactForm;