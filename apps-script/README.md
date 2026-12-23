# Meterline email (free, Google Apps Script)

1. Open https://script.google.com signed in as vishalkh1010@gmail.com, New project "Meterline Email".
2. Paste `Code.gs`, save.
3. Project Settings → Script Properties → add `EMAIL_WEBHOOK_SECRET` = a long random value (generate in browser, never chat/repo).
4. Deploy → Web app → Execute as: Me, Who has access: Anyone → Deploy → authorise send-mail.
5. Copy the `/exec` URL. In Vercel project `meterline` env vars (Production): `EMAIL_WEBHOOK_URL` = that URL, `EMAIL_WEBHOOK_SECRET` = same secret.
6. Redeploy production, test Email me the report with vishalkh1010@gmail.com.

Free Gmail quota applies (about 100 recipients/day for consumer accounts; visitor + owner copy = 2 per report).
