const { test } = require('node:test');
const assert = require('node:assert/strict');
const { notifyAssignment, notifyReset } = require('./config/sms');

test('SMS notifications use registered numbers and omit sensitive details', async t => {
  const requests = [];
  t.mock.method(global, 'fetch', async (url, options) => {
    requests.push(Object.fromEntries(options.body));
    return { ok: true, json: async () => ({ success: true }) };
  });
  const complaint = { _id: '0123456789abcdef', deadline: '2027-02-01', description: 'private' };
  assert.equal(await notifyAssignment({phone: '+91 98765-43210'}, complaint), 'accepted');
  assert.equal(await notifyReset('9876543210'), 'accepted');
  assert.equal(await notifyReset('1111111111'), 'invalid');
  assert.equal(await notifyReset(undefined), 'invalid');
  assert.equal(requests.length, 2);
  for (const req of requests) {
    assert.equal(req.phone, '+919876543210');
    assert.equal(req.key, 'textbelt');
    assert.ok(req.message.length <= 160);
    assert.doesNotMatch(req.message, /private/);
  }
  assert.match(requests[0].message, /89ABCDEF.*1 Feb 2027/);
  assert.match(requests[1].message, /password was reset/);
});

test('SMS failure is nonfatal and does not trigger retries', async t => {
  const mock = t.mock.method(global, 'fetch', async () => ({ok:true,json:async()=>({success:false,quotaRemaining:0})}));
  assert.equal(await notifyReset('9876543210'), 'quota');
  mock.mock.mockImplementation(async () => { throw new Error('Timeout'); });
  assert.equal(await notifyReset('9876543210'), 'unavailable');
  assert.equal(mock.mock.callCount(), 2);
});
