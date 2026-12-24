const assert = require('node:assert/strict');
const validate = require('./registration');
const valid = {name:'Test', email:'test+user@sub.example.org',phone:'9876543210',password:'Test123!'};
assert.deepEqual(validate(valid), {});
for (const [field, values] of Object.entries({
  email:['bad','a..b@example.com','a@-foo.org','a@test..org','a@foo.c','a@foo','a@b@c.de',null],
  phone:['0000000000','9999999999','1234567890','987654321','99876543210','98765a3210',9876543210],
  password:['Test12!','test123!','Testabcd!','Test1234',null],
})) {
  for (const value of values) assert.ok(validate({...valid,[field]:value})[field]);
}
console.log('Registration checks passed');
