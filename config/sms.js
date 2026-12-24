// Free Textbelt quota is shared. Never retry an ambiguous submission.
async function sendSms(number, message) {
  if (process.env.SMS_DISABLED === 'true') return 'disabled';
  const phone = String(number || '').replace(/[\s()-]/g, '').replace(/^(?:\+?91|0)(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(phone) || /^(\d)\1{9}$/.test(phone)) return 'invalid';
  try {
    const response = await fetch('https://textbelt.com/text', {
      method: 'POST',
      body: new URLSearchParams({ phone: '+91' + phone, message, key: 'textbelt' }),
      signal: AbortSignal.timeout(5000),
      redirect: 'error',
    });
    const data = await response.json();
    if (response.ok && data.success === true) return 'accepted';
    if (data.quotaRemaining === 0 || /out of quota/i.test(data.error)) return 'quota';
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

function notifyAssignment(worker, complaint) {
  const ref = String(complaint._id).slice(-8).toUpperCase();
  const deadline = new Date(complaint.deadline).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
  });
  const details = worker.email ? 'Check your email or contact your supervisor for details.' : 'Contact your supervisor for details.';
  return sendSms(worker.phone, 'EcoComplaints: Complaint #' + ref + ' assigned to you. Due ' + deadline + '. ' + details);
}

function notifyReset(phone) {
  return sendSms(phone, 'EcoComplaints: Your password was reset. If this was not you, contact the portal administrator immediately.');
}

module.exports = { notifyAssignment, notifyReset };
