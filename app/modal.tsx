/**
 * app/modal.tsx — the add/edit form, presented as a modal.
 *
 * The same screen handles both Save (create) and Update:
 * - Opened with no parameters (the header "+"), it is in add mode and its
 *   button runs an INSERT.
 * - Opened with an `id` parameter (a row's Edit button), it is in edit mode:
 *   it loads that row into the fields, and its button runs an UPDATE.
 *
 * Either way it closes with router.back(), and the Home screen's
 * useFocusEffect reloads the list, so the change shows up right away.
 */
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OU } from '../src/theme';

/** A light check that the email has text before and after an "@" and a dot. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ModalScreen() {
  // Route parameters arrive as strings; id is only present in edit mode.
  const { id } = useLocalSearchParams<{ id?: string }>();
  const database = useSQLiteContext();

  // Controlled inputs: what the user has typed so far.
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  // True when editing an existing row, false when adding a new one.
  const [editMode, setEditMode] = useState(false);
  // Message shown under the fields when input is invalid or a query fails.
  const [error, setError] = useState('');

  /**
   * When the modal opens with an id, switch to edit mode and load that row.
   * Runs again only if the id changes.
   */
  useEffect(() => {
    if (id) {
      setEditMode(true);
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /** Clears any old error as soon as the user starts fixing a field. */
  const onChangeName = (text: string) => {
    setName(text);
    if (error) setError('');
  };
  const onChangeEmail = (text: string) => {
    setEmail(text);
    if (error) setError('');
  };

  /** READ ONE ROW: fill the fields with the user being edited. */
  const loadData = async () => {
    try {
      // The id is a string from the route, so convert it to the table's integer type.
      const result = await database.getFirstAsync<{ name: string; email: string }>(
        'SELECT name, email FROM users WHERE id = ?;',
        [parseInt(id as string, 10)]
      );
      if (result) {
        setName(result.name);
        setEmail(result.email);
      } else {
        setError('That user no longer exists.');
      }
    } catch (e) {
      console.error('Error loading user:', e);
      setError('Could not load this user.');
    }
  };

  /**
   * Checks the inputs before anything is written, so the database never gets
   * a blank name or a malformed email. Returns true when the form is valid.
   */
  const validate = () => {
    if (!name.trim()) {
      setError('Please enter a name.');
      return false;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Please enter a valid email address.');
      return false;
    }
    setError('');
    return true;
  };

  /** SAVE (CREATE): insert a new row, then close the modal. */
  const handleSave = async () => {
    if (!validate()) return;
    try {
      // A prepared statement: the ? placeholders are filled with the values in
      // the array, which keeps user input from being treated as SQL.
      const result = await database.runAsync('INSERT INTO users (name, email) VALUES (?, ?);', [
        name.trim(),
        email.trim(),
      ]);
      console.log('Saved user with id', result.lastInsertRowId);
      // Clear the form so the next "+" starts empty.
      setName('');
      setEmail('');
      router.back();
    } catch (e) {
      console.error('Error saving user:', e);
      setError('Could not save this user.');
    }
  };

  /** UPDATE: change the existing row with this id, then close the modal. */
  const handleUpdate = async () => {
    if (!validate()) return;
    try {
      const result = await database.runAsync('UPDATE users SET name = ?, email = ? WHERE id = ?;', [
        name.trim(),
        email.trim(),
        parseInt(id as string, 10),
      ]);
      console.log('Updated user', id, '- rows changed:', result.changes);
      router.back();
    } catch (e) {
      console.error('Error updating user:', e);
      setError('Could not update this user.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* The header title follows the mode, so it is clear what Save will do. */}
      <Stack.Screen options={{ title: editMode ? 'Edit User' : 'Add User' }} />

      {/* Keeps the fields visible above the keyboard on iOS. */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.form}>
          <Text style={styles.heading}>{editMode ? 'Update this record' : 'Add a new record'}</Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Boomer Sooner"
            placeholderTextColor={OU.muted}
            value={name}
            onChangeText={onChangeName}
            autoCapitalize="words"
            returnKeyType="next"
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. boomer@ou.edu"
            placeholderTextColor={OU.muted}
            value={email}
            onChangeText={onChangeEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Validation or database error, shown in crimson under the fields. */}
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.buttonRow}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [styles.button, styles.cancelButton, pressed && styles.pressed]}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            {/* One button, two behaviors: UPDATE in edit mode, INSERT otherwise. */}
            <Pressable
              onPress={editMode ? handleUpdate : handleSave}
              style={({ pressed }) => [styles.button, styles.saveButton, pressed && styles.pressed]}
            >
              <Text style={styles.saveText}>{editMode ? 'Update' : 'Save'}</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: OU.cream },
  flex: { flex: 1 },
  form: { padding: 20 },
  heading: { fontSize: 22, fontWeight: 'bold', color: OU.crimson, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: OU.ink, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: OU.white,
    borderWidth: 1.5,
    borderColor: OU.creamDark,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: OU.ink,
  },
  error: { marginTop: 12, color: OU.crimson, fontWeight: '600' },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  button: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  cancelButton: { backgroundColor: OU.cream, borderWidth: 1.5, borderColor: OU.crimson },
  cancelText: { color: OU.crimson, fontWeight: 'bold', fontSize: 16 },
  saveButton: { backgroundColor: OU.crimson },
  saveText: { color: OU.cream, fontWeight: 'bold', fontSize: 16 },
  pressed: { opacity: 0.7 },
});
