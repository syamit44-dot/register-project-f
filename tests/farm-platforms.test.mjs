import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesFarmPlatforms } from '../src/utils/farmPlatforms.js';

test('combined filter matches farms with both connections', () => {
  assert.equal(matchesFarmPlatforms(['smartlink', 'tempview'], ['SmartLink / TempView']), true);
});
test('combined filter rejects farms with only one connection', () => {
  for (const platform of ['smartlink', 'tempview']) {
    assert.equal(matchesFarmPlatforms([platform], ['SmartLink / TempView']), false);
  }
});
test('individual filters still match mixed farms', () => {
  assert.equal(matchesFarmPlatforms(['smartlink', 'tempview'], ['smartlink']), true);
  assert.equal(matchesFarmPlatforms(['smartlink', 'tempview'], ['tempview']), true);
});
test('no filter and multiple selected alternatives', () => {
  assert.equal(matchesFarmPlatforms([], []), true);
  assert.equal(matchesFarmPlatforms(['tempview'], ['smartlink', 'tempview']), true);
  assert.equal(matchesFarmPlatforms(['smartlink'], ['tempview']), false);
});
