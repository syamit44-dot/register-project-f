import test from 'node:test';
import assert from 'node:assert/strict';
import { toFarmSummary } from '../src/utils/farmSummary.js';

const record = () => ({
  farm: { id: 1, nameFarm: 'Farm', numbOfHouse: '2', status: 'EDIT',
    saleName: 'Seller', saleContract: { phone: '+66812345678', line: 'seller', email: 'seller@example.com' } },
  device: [
    { id: 1, house: '1', modelTemp: 7, type: 'SMARTLINK', controllerSN: 'C1', smartlinkSN: 'SL1' },
    { id: 2, house: '2', modelTemp: 7, type: 'TEMPVIEW', controllerSN: 'C2' },
  ],
  alarm: [], egg: [], silonic: [],
  userapp: [{ id: 1, username: 'person@farm', deviceModel: 7, userEmail: 'person@example.com', userType: 'Superuser', isDealer: true }],
});

test('review retains seller contact fields and app user model and email', () => {
  const data = record();
  const summary = toFarmSummary(data, new Map([[7, 'Controller 7']]));
  assert.equal(summary.dealer_name, 'Seller');
  assert.deepEqual(summary.dealer_contact, data.farm.saleContract);
  assert.equal(summary.app_users[0].device_model, 7);
  assert.equal(summary.app_users[0].model_name, 'Controller 7');
  assert.equal(summary.app_users[0].email, 'person@example.com');
  assert.equal(summary.app_users[0].is_dealer, true);
});
test('connections and serials remain specific to each house', () => {
  const summary = toFarmSummary(record(), new Map([[7, 'Controller 7']]));
  assert.deepEqual(summary.platforms, ['smartlink', 'tempview']);
  assert.equal(summary.houses[0].equipment[0].serialNumber, 'C1');
  assert.equal(summary.houses[0].equipment[0].smartlinkSerial, 'SL1');
  assert.equal(summary.houses[1].equipment[0].platform, 'tempview');
});
test('review never includes access key fields', () => {
  const data = record();
  data.farm.accessKey = 'private-key';
  const summary = toFarmSummary(data, new Map());
  assert.equal(JSON.stringify(summary).includes('private-key'), false);
});
