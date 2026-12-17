import * as Crypto from 'expo-crypto';
import { pbkdf2 } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils';

const PBKDF2_ITERATIONS = 120_000;
const SALT_BYTES = 16;

export type PasswordRecord = {
  passwordHash: string;
  passwordSalt: string;
};

export async function createPasswordRecord(password: string): Promise<PasswordRecord> {
  const passwordSalt = bytesToHex(await Crypto.getRandomBytesAsync(SALT_BYTES));
  return {
    passwordSalt,
    passwordHash: hashPassword(password, passwordSalt),
  };
}

export function hashPassword(password: string, passwordSalt: string): string {
  return bytesToHex(
    pbkdf2(sha256, utf8ToBytes(password), hexToBytes(passwordSalt), {
      c: PBKDF2_ITERATIONS,
      dkLen: 32,
    }),
  );
}

export function verifyPassword(password: string, record: PasswordRecord): boolean {
  const expected = hexToBytes(record.passwordHash);
  const actual = hexToBytes(hashPassword(password, record.passwordSalt));
  if (expected.length !== actual.length) return false;

  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= expected[index] ^ actual[index];
  }
  return difference === 0;
}