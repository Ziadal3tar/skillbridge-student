import { writeFileSync } from 'node:fs';

const input = process.env.API_BASE_URL || 'http://localhost:3000/api';
const url = new URL(input);
if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
  throw new Error('API_BASE_URL must be an absolute HTTP(S) URL without credentials, query or fragment.');
}
const apiBaseUrl = url.href.replace(/\/+$/, '');
writeFileSync(new URL('../src/environments/api-base.generated.ts', import.meta.url),
  'export const apiBaseUrl = ' + JSON.stringify(apiBaseUrl) + ';\n');
