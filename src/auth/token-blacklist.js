// Token yang sudah logout disimpan di memori selama server berjalan
const revokedTokens = new Set();

export function revokeToken(token) {
    revokedTokens.add(token);
}

export function isTokenRevoked(token) {
    return revokedTokens.has(token);
}
