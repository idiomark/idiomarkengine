/**
 * Test Setup
 */

import { beforeAll, afterAll } from 'vitest';
import { buildServer } from '../src/index.js';

let server: any;

beforeAll(async () => {
  server = await buildServer();
  await server.ready();
});

afterAll(async () => {
  await server.close();
});

export { server };
