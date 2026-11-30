import { describe, test } from "node:test";
import assert from "node:assert";

void describe('Use truthy statement', () => {
  void test('true is true', () => {
    assert.strictEqual(true, true);
  });
});