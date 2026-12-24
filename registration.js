function registrationErrors({ name, email, phone, password }) {
  const errors = {};
  if (typeof name !== 'string' || !name.trim()) errors.name = 'Enter your full name.';

  const parts = typeof email === 'string' && email.length <= 254 ? email.split('@') : [];
  const [local, domain] = parts;
  const labels = domain?.split('.') || [];
  if (parts.length !== 2 || local.length > 64 ||
      !/^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*$/i.test(local) ||
      labels.length < 2 || !/^[a-z]{2,63}$/i.test(labels.at(-1)) ||
      labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) {
    errors.email = 'Enter a valid email address, for example name@example.com.';
  }
  if (typeof phone !== 'string' || !/^[6-9]\d{9}$/.test(phone) || /^(\d)\1{9}$/.test(phone)) {
    errors.phone = 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9. All digits cannot be identical.';
  }
  if (typeof password !== 'string' || Array.from(password).length < 8 ||
      !/[A-Z]/.test(password) || !/\d/.test(password) || !/[\p{P}\p{S}]/u.test(password)) {
    errors.password = 'Use at least 8 characters including an uppercase letter, a number and a special character.';
  }
  return errors;
}
module.exports = registrationErrors;
