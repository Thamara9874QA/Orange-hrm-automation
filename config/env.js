import fs from 'node:fs';
import path from 'node:path';

// Load .env with Node's built-in loader (no dotenv dependency). Existing env vars win.
const envFile = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const environments = {
  qa: {
    orangehrmURL: 'https://opensource-demo.orangehrmlive.com/web/index.php',
    apiBaseURL: 'https://jsonplaceholder.typicode.com',
  },
  staging: {
    orangehrmURL: 'https://opensource-demo.orangehrmlive.com/web/index.php',
    apiBaseURL: 'https://jsonplaceholder.typicode.com',
  },
};

const name = process.env.TEST_ENV || 'qa';
const selected = environments[name];
if (!selected) {
  throw new Error(`Unknown TEST_ENV "${name}". Valid: ${Object.keys(environments).join(', ')}`);
}

const orangehrmURL = process.env.ORANGEHRM_URL || selected.orangehrmURL;

export const env = {
  name,
  baseURL: orangehrmURL,
  apiBaseURL: process.env.API_BASE_URL || selected.apiBaseURL,
  orangehrm: {
    baseURL: orangehrmURL,
    admin: {
      username: process.env.ADMIN_USER,
      password: process.env.ADMIN_PASS,
    },
  },
};
