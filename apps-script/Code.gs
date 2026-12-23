/**
 * Meterline report email backend — free Google Apps Script web app.
 * Deploy under vishalkh1010@gmail.com: Execute as Me, access Anyone.
 * Set Script Property EMAIL_WEBHOOK_SECRET to the same value as the
 * Vercel env var EMAIL_WEBHOOK_SECRET. Never commit the secret.
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    var secret = PropertiesService.getScriptProperties().getProperty('EMAIL_WEBHOOK_SECRET');
    if (!secret || data.secret !== secret) return json_({ ok: false, error: 'unauthorised' });
    var to = String(data.to || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return json_({ ok: false, error: 'invalid email' });
    if (MailApp.getRemainingDailyQuota() < 2) return json_({ ok: false, error: 'quota' });
    var subject = String(data.subject || 'Your Meterline report').slice(0, 120);
    var text = String(data.text || '').slice(0, 4000);
    MailApp.sendEmail({ to: to, subject: subject, body: text, name: 'Meterline' });
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: 'Meterline lead: ' + to,
      body: 'Email: ' + to + '\nCompany: ' + (data.company || '') + '\nRole: ' + (data.role || '') + '\nSpend band: ' + (data.spendBand || '') + '\n\n' + text,
      name: 'Meterline'
    });
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'send failed' });
  }
}
function doGet() { return json_({ ok: true, service: 'meterline-email' }); }
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
