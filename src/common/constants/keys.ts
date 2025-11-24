// common/constants/keys.ts
import * as fs from 'fs';
import * as crypto from 'crypto';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
dotenv.config();


const pubPath = path.resolve(process.cwd(), 'src/common/constants/public-key.pem');
const pubKeyRaw = fs.readFileSync(pubPath, 'utf8');


export const PUBLIC_KEY = crypto.createPublicKey({
  key: pubKeyRaw,
  format: 'pem',
});
