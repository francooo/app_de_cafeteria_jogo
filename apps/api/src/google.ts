import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

/** ID público do cliente Web no Google. Não é segredo. A chave secreta do cliente não é usada. */
export const GOOGLE_CLIENT_ID = '997710837296-v7r82638f58liiprqq3gjmkh77865eok.apps.googleusercontent.com';

export type ContaGoogle = { sub: string; email: string };
export type VerificarGoogle = (idToken: string) => Promise<ContaGoogle | null>;

/** Confere assinatura, emissor, destinatário, validade e e-mail verificado. */
export function criarVerificador(chaves: JWTVerifyGetKey): VerificarGoogle {
  return async (idToken) => {
    try {
      const { payload } = await jwtVerify(idToken, chaves, {
        audience: GOOGLE_CLIENT_ID,
        issuer: ['https://accounts.google.com', 'accounts.google.com'],
        algorithms: ['RS256'],
        requiredClaims: ['sub', 'exp'],
      });
      if (!payload.sub || typeof payload.email !== 'string' || payload.email_verified !== true) return null;
      return { sub: payload.sub, email: payload.email.toLowerCase() };
    } catch (e) {
      // Token ruim é resposta 401. Falha ao buscar as chaves do Google é erro nosso.
      const codigo = (e as { code?: string }).code ?? '';
      if (/^ERR_(JWT|JWS|JOSE_ALG|JWKS_NO_MATCHING_KEY)/.test(codigo)) return null;
      throw e;
    }
  };
}

export const verificarGoogle = criarVerificador(
  createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs')),
);
