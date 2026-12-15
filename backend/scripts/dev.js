import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(scriptDir, '../.env') });
const dataPath = resolve(scriptDir, '../data/mongodb');
await mkdir(dataPath, { recursive: true });

let mongo;
let stopping = false;
try {
  mongo = await MongoMemoryServer.create({
    binary: { version: process.env.MONGOMS_VERSION || '4.4.31' },
    instance: { dbPath: dataPath, storageEngine: 'wiredTiger' },
  });
  process.env.MONGODB_URI = mongo.getUri('safar_travel');
  console.log(`Local MongoDB is ready. Persistent data: ${dataPath}`);
  await import('../src/server.js');
} catch (error) {
  console.error(`Could not start the local MongoDB database: ${error.message}`);
  process.exitCode = 1;
}

async function shutdown() {
  if (stopping) return;
  stopping = true;
  if (mongo) await mongo.stop();
  process.exit(0);
}
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

