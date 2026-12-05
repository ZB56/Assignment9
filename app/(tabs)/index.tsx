/**
 * app/(tabs)/index.tsx — the Home screen.
 *
 * Shows every user saved in SQLite (Read), with an Edit button that opens the
 * modal pre-filled for that user (Update) and a Delete button that removes the
 * user after a confirmation (Delete). The "+" in the header opens an empty
 * modal for adding a new user (Save/Create).
 *
 * Styled in the University of Oklahoma colors: crimson header and buttons on a
 * cream page, with white cards so each record is easy to pick out.
 */
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router, Tabs, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import type { User } from '../../src/database';
import { OU } from '../../src/theme';

export default function HomeScreen() {
  // The open database, shared by <SQLiteProvider> in app/_layout.tsx.
  const database = useSQLiteContext();
  // The rows currently shown in the list.
  const [data, setData] = useState<User[]>([]);

  /**
   * READ: fetch every user from SQLite and put them in state, which re-renders
   * the FlatList. Newest first, so a user you just added appears at the top.
   */
  const loadData = useCallback(async () => {
    try {
      const result = await database.getAllAsync<User>('SELECT * FROM users ORDER BY id DESC;');
      setData(result);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  }, [database]);

  /**
   * useFocusEffect runs loadData every time this screen comes into focus: on
   * launch, and again whenever the modal closes after a save or an update.
   * That is what makes the list refresh on its own, with no manual reload.
   * It is wrapped in useCallback so it only re-subscribes if loadData changes.
   */
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  /** DELETE: remove one user by id, then reload so the row disappears at once. */
  const handleDelete = async (id: number) => {
    try {
      // The "?" placeholder passes id as a bound parameter, never pasted into the SQL.
      await database.runAsync('DELETE FROM users WHERE id = ?;', [id]);
      console.log('Deleted user', id);
      await loadData();
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  /** Asks before deleting, because a delete cannot be undone. */
  const confirmDelete = (user: User) => {
    Alert.alert('Delete user?', `Remove ${user.name} from the database? This can't be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => handleDelete(user.id) },
    ]);
  };

  /**
   * UPDATE (step 1): open the modal and pass this user's id as a route
   * parameter. The modal sees the id, switches to edit mode, and loads the row.
   */
  const openEditor = (id: number) => {
    router.push({ pathname: '/modal', params: { id: String(id) } });
  };

  /** One card in the list: initial badge, name and email, then the two buttons. */
  const renderItem = ({ item }: { item: User }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.trim().charAt(0).toUpperCase() || '?'}</Text>
        </View>
        <View style={styles.cardText}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {item.email}
          </Text>
        </View>
      </View>
      <View style={styles.buttonRow}>
        <Pressable
          onPress={() => openEditor(item.id)}
          style={({ pressed }) => [styles.button, styles.editButton, pressed && styles.pressed]}
          accessibilityLabel={`Edit ${item.name}`}
        >
          <FontAwesome name="pencil" size={14} color={OU.cream} />
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
        <Pressable
          onPress={() => confirmDelete(item)}
          style={({ pressed }) => [styles.button, styles.deleteButton, pressed && styles.pressed]}
          accessibilityLabel={`Delete ${item.name}`}
        >
          <FontAwesome name="trash" size={14} color={OU.crimson} />
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Adds the "+" button to this tab's header; it opens an empty modal for a new user. */}
      <Tabs.Screen
        options={{
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/modal')}
              style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
              accessibilityLabel="Add user"
            >
              <FontAwesome name="plus" size={18} color={OU.crimson} />
            </Pressable>
          ),
        }}
      />

      {/* Crimson-and-cream banner with a live count of saved rows. */}
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Saved Users</Text>
        <Text style={styles.bannerCount}>
          {data.length} {data.length === 1 ? 'record' : 'records'} in SQLite
        </Text>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={data.length === 0 ? styles.emptyContainer : styles.list}
        // Shown when the table is empty, so a new user knows what to do.
        ListEmptyComponent={
          <View style={styles.empty}>
            <FontAwesome name="database" size={48} color={OU.crimson} />
            <Text style={styles.emptyTitle}>No users yet</Text>
            <Text style={styles.emptyText}>Tap + at the top right to add your first user.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: OU.cream },
  headerButton: {
    marginRight: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: OU.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    marginHorizontal: 16,
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderLeftWidth: 6,
    borderLeftColor: OU.crimson,
    backgroundColor: OU.white,
  },
  bannerTitle: { fontSize: 20, fontWeight: 'bold', color: OU.crimson },
  bannerCount: { marginTop: 2, fontSize: 14, color: OU.muted },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: OU.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: OU.creamDark,
    padding: 14,
    // Soft shadow (iOS) / elevation (Android) lifts the card off the cream page.
    shadowColor: OU.crimsonDark,
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardInfo: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: OU.crimson,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { color: OU.cream, fontSize: 18, fontWeight: 'bold' },
  cardText: { flex: 1 },
  name: { fontSize: 17, fontWeight: '600', color: OU.ink },
  email: { fontSize: 14, color: OU.muted, marginTop: 2 },
  buttonRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 12 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  // Edit: solid crimson with cream text (replaces the tutorial's blue button).
  editButton: { backgroundColor: OU.crimson },
  editText: { color: OU.cream, fontWeight: 'bold', fontSize: 14 },
  // Delete: cream with a crimson outline (replaces the tutorial's red button).
  deleteButton: { backgroundColor: OU.cream, borderWidth: 1.5, borderColor: OU.crimson },
  deleteText: { color: OU.crimson, fontWeight: 'bold', fontSize: 14 },
  pressed: { opacity: 0.7 },
  emptyContainer: { flexGrow: 1, justifyContent: 'center' },
  empty: { alignItems: 'center', padding: 32 },
  emptyTitle: { marginTop: 12, fontSize: 20, fontWeight: 'bold', color: OU.crimson },
  emptyText: { marginTop: 6, fontSize: 15, color: OU.muted, textAlign: 'center' },
});
