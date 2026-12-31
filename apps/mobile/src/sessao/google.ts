import { GoogleSignin, isErrorWithCode, isSuccessResponse, statusCodes } from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';

// ID público do cliente Web, o mesmo que a API confere. O do Android fica só no console do Google.
const WEB_CLIENT_ID = '997710837296-v7r82638f58liiprqq3gjmkh77865eok.apps.googleusercontent.com';

/** No iOS falta cadastrar um cliente próprio no Google. */
export const googleDisponivel = Platform.OS === 'android';

/** Devolve o ID token, ou null se a pessoa desistiu. */
export async function pedirContaGoogle(): Promise<string | null> {
  GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const r = await GoogleSignin.signIn();
    if (!isSuccessResponse(r)) return null;
    if (!r.data.idToken) throw new Error('O Google não devolveu o ID token');
    return r.data.idToken;
  } catch (e) {
    if (isErrorWithCode(e) && (e.code === statusCodes.SIGN_IN_CANCELLED || e.code === statusCodes.IN_PROGRESS)) return null;
    throw e;
  }
}

/** Para o próximo login voltar a perguntar qual conta usar. */
export const esquecerContaGoogle = async () => { await GoogleSignin.signOut(); };
