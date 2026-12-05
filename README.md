# OU Contacts: Offline Data Storage with SQLite

ACS 5413 Assignment 9. A React Native (Expo) app that saves, reads, updates, and deletes records in an on-device SQLite database, so it works with no internet connection. It follows Aaron Saunders' tutorial *React Native Expo: Offline Data Storage with SQLite*, and the home screen is restyled in the University of Oklahoma colors, crimson (`#841617`) and cream (`#FDF9D8`).

## Features

| Operation | Where | How |
| --- | --- | --- |
| **Save** | `app/modal.tsx`, `handleSave` | `INSERT INTO users (name, email) VALUES (?, ?)` |
| **Read** | `app/(tabs)/index.tsx`, `loadData` | `SELECT * FROM users`, re-run by `useFocusEffect` every time Home gains focus |
| **Update** | `app/modal.tsx`, `loadData` + `handleUpdate` | Edit passes the row's `id` as a route parameter; the modal loads the row with `getFirstAsync`, then runs `UPDATE users SET name = ?, email = ? WHERE id = ?` |
| **Delete** | `app/(tabs)/index.tsx`, `confirmDelete` + `handleDelete` | Confirmation alert, then `DELETE FROM users WHERE id = ?` |

Every query uses `?` placeholders (prepared statements), so typed input is never run as SQL. The form checks that the name is filled in and the email looks valid before anything is written.

## Project structure

```
app/
  _layout.tsx         Root: <SQLiteProvider> wraps a Stack holding the tabs and the modal
  modal.tsx           Add/Edit form (Save and Update)
  (tabs)/
    _layout.tsx       Bottom tabs: Home and Settings
    index.tsx         Home: the list of users (Read and Delete)
    settings.tsx      Where the data is stored, plus a live row count
src/
  database.ts         Database name, User type, and the CREATE TABLE run at startup
  theme.ts            OU crimson and cream palette shared by every screen
```

## Styling

The tutorial's home screen is white, with a blue Edit button and a red Delete button. Here:

- The header and tab bar are crimson with cream text and icons.
- The page is cream, and each record sits on a white card with a crimson initial badge.
- **Edit** is solid crimson with cream text; **Delete** is cream with a crimson outline.
- The modal and Settings use the same palette from `src/theme.ts`.

## Run it

Requires Node 20+ and the Expo Go app (SDK 54) on a device or Android emulator.

```bash
npm install
npx expo start
```

Then press `a` to open it on an Android emulator, or scan the QR code with Expo Go.

## Built with

Expo SDK 54, React Native 0.81, Expo Router 6 (tabs and a modal route), and expo-sqlite 16 (async API: `execAsync`, `runAsync`, `getAllAsync`, `getFirstAsync`).
