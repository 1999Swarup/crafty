# Aditri Craftworks – Candle Shop

Live site: https://1999swarup.github.io/crafty/

## Save orders & feedback to Excel (one-time, ~5 min)
1. Sign in to Google as **aditrichowdhury99@gmail.com** and create a new Google Sheet.
2. In the sheet: **Extensions → Apps Script**. Replace the code with `google-apps-script/Code.gs`, then Save.
3. **Deploy → New deployment → Web app**. Execute as: *Me*. Who has access: *Anyone*. Deploy and authorize.
4. Copy the Web app URL into `js/config.js` → `SCRIPT_URL: '...'`, then commit & push.

Orders go to the **Orders** tab (and are emailed to you); feedback goes to the **Feedback** tab.
To get an Excel file: **File → Download → Microsoft Excel (.xlsx)**.

Until step 4 is done, the forms open a pre-filled email to the shop instead.
