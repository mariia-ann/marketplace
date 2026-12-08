import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** Stable device key; passwords, OTPs, and access tokens are never stored here. */
const REFRESH_TOKEN_KEY = 'marketplace.refreshToken';

// SecureStore is unavailable on web, so the browser session keeps its token in memory.
let webRefreshToken: string | null = null;

export async function saveRefreshToken(token: string) {
  if (Platform.OS === 'web') {
    webRefreshToken = token;
    return;
  }
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
}

export async function getRefreshToken() {
  if (Platform.OS === 'web') return webRefreshToken;
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function clearRefreshToken() {
  if (Platform.OS === 'web') {
    webRefreshToken = null;
    return;
  }
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}
