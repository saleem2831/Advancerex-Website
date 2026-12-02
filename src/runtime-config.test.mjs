import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSiteApiBase } from './runtime-config.js';

test('production rejects localhost API origins', () => {
  assert.equal(normalizeSiteApiBase('http://localhost:5173', { production: true }), '');
  assert.equal(normalizeSiteApiBase('http://127.0.0.1:5000/', { production: true }), '');
  assert.equal(normalizeSiteApiBase('http://[::1]:5000', { production: true }), '');
});

test('development can use a local API origin', () => {
  assert.equal(
    normalizeSiteApiBase('http://localhost:5173/', { production: false }),
    'http://localhost:5173',
  );
});

test('production keeps valid remote and relative API origins', () => {
  assert.equal(normalizeSiteApiBase('https://api.example.com/', { production: true }), 'https://api.example.com');
  assert.equal(normalizeSiteApiBase('/backend/', { production: true }), '/backend');
  assert.equal(normalizeSiteApiBase('', { production: true }), '');
});
