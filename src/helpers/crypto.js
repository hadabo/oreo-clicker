import { AES, Hex, HmacSHA256, PBKDF2, SHA1Algo, SHA256Algo, SHA3, Utf8, WordArray } from 'crypto-es'

// Preserve the SimpleCrypto save format. This is local game data, not a secret.
const seed = SHA3('hello-voi', { outputLength: 512 }).toString()

function saveKey(salt, hasher) {
  return PBKDF2(seed, salt, { keySize: 8, iterations: 100, hasher })
}

export function encodeSave(json) {
  const salt = WordArray.random(16)
  const iv = WordArray.random(16)
  const key = saveKey(salt, SHA256Algo)
  const body = salt.toString() + iv.toString() + AES.encrypt(json, key, { iv }).toString()
  return body + HmacSHA256(body, key).toString()
}

export function decodeSave(data) {
  const body = data.slice(0, -64)
  const tag = data.slice(-64)
  const salt = Hex.parse(body.slice(0, 32))
  const iv = Hex.parse(body.slice(32, 64))
  // CryptoJS changed the PBKDF2 default between the original Pages release and v2.
  for (const hasher of [SHA256Algo, SHA1Algo]) {
    const key = saveKey(salt, hasher)
    if (HmacSHA256(body, key).toString() === tag) {
      return AES.decrypt(body.slice(64), key, { iv }).toString(Utf8)
    }
  }
  throw new Error('Invalid game save')
}
