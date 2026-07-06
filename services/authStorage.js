import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_TOKEN_KEY = 'okiedoc.auth.token';

export async function setAuthToken(token) {
  if (!token) {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    return;
  }

  await AsyncStorage.setItem(AUTH_TOKEN_KEY, String(token));
}

export async function getAuthToken() {
  const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  return token || null;
}

export async function clearAuthToken() {
  await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
}
