import * as crypto from 'crypto';

const takeNow = () => Math.floor(Date.now() / 1000);

class JWTHandler {
  private readonly secretKey: string;

  constructor(secretKey: string) {
    this.secretKey = secretKey;
  }

  private base64UrlEncode(str: string): string {
    return Buffer.from(str)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }

  private base64UrlDecode(str: string): string {
    str = str.replace(/-/g, '+').replace(/_/g, '/');

    while (str.length % 4) {
      str += '=';
    }

    return Buffer.from(str, 'base64').toString();
  }

  createToken(payload: object, expiresIn: number = 3600): string {
    const header = {
      alg: 'HS256',
      typ: 'JWT',
    };

    const now = takeNow();
    const fullPayload = {
      ...payload,
      iat: now,
      exp: now + expiresIn,
    };

    const base64Header = this.base64UrlEncode(JSON.stringify(header));
    const base64Payload = this.base64UrlEncode(JSON.stringify(fullPayload));

    const signature = crypto
      .createHmac('sha256', this.secretKey)
      .update(`${base64Header}.${base64Payload}`)
      .digest('base64url');

      return `${base64Header}.${base64Payload}.${signature}`;
  }

  verifyToken(token: string): boolean {
    try {
      const [headerB64, payloadB64, signatureB64] = token.split('.');

      // Recreate Signature
      const expectedSignature = crypto
        .createHmac('sha256', this.secretKey)
        .update(`${headerB64}.${payloadB64}`)
        .digest('base64url');

        // Check signature
        if (signatureB64 !== expectedSignature) {
          return false;
        }

        // Check expiration
        const payload = JSON.parse(this.base64UrlDecode(payloadB64));
        const now = takeNow();

        return !payload.exp || payload.exp > now;
    } catch (error) {
      return false;
    }
  }

  getPayload(token: string): object | null {
    try {
      const [, payloadB64] = token.split('.');
      return JSON.parse(this.base64UrlDecode(payloadB64));
    } catch (error) {
      return null;
    }
  }
}

// Example usage
const jwt = new JWTHandler('your-secret-key');

// Create a token
const payload = { userId: 123, username: 'gregory_vin' };
const token = jwt.createToken(payload);
console.log('Created Token', token);

// Verify token
const isValid = jwt.verifyToken(token);
console.log('Token is valid:', isValid);

// Get payload
const decodedPayload = jwt.getPayload(token);
console.log('Decoded payload:', decodedPayload);
