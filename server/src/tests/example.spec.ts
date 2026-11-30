import { describe, test } from "node:test";
import assert from "node:assert";

describe('Use truthy statement', () => {
  test('true is true', () => {
    assert.strictEqual(true, true);
  });
});