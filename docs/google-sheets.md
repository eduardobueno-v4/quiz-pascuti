# Google Sheets setup (Apps Script)

This project stores leads and quiz results in Google Sheets through a simple Apps Script Web App.

## 1. Create the sheet
Create a Google Sheet with two tabs:
- `leads`
- `results`

## 2. Create the Apps Script
In the sheet, go to Extensions -> Apps Script and paste the code below.
Replace `CHANGE_ME_TOKEN` with a secret token you will store in `SHEETS_TOKEN`.

```javascript
const CONFIG = {
  token: "CHANGE_ME_TOKEN",
  leadsSheet: "leads",
  resultsSheet: "results",
};

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function isAuthorized(e) {
  const token = (e && e.parameter && e.parameter.token) || "";
  return token && token === CONFIG.token;
}

function getSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function ensureHeaders(sheet, headers) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    return;
  }
  const current = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  const same = current.join("|") === headers.join("|");
  if (!same) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
}

function appendRow(sheet, headers, rowObj) {
  ensureHeaders(sheet, headers);
  const row = headers.map((key) => (rowObj[key] == null ? "" : rowObj[key]));
  sheet.appendRow(row);
}

function readRows(sheet, headers) {
  ensureHeaders(sheet, headers);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  return values.slice(1).map((row) => {
    const obj = {};
    headers.forEach((key, idx) => {
      obj[key] = row[idx];
    });
    return obj;
  });
}

function doPost(e) {
  if (!isAuthorized(e)) return jsonResponse({ ok: false, error: "unauthorized" });
  const action = (e && e.parameter && e.parameter.action) || "";
  const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");

  if (action === "append_lead") {
    const headers = [
      "id",
      "nome",
      "sobrenome",
      "telefone",
      "empresa",
      "email",
      "createdAt",
    ];
    const sheet = getSheet(CONFIG.leadsSheet);
    appendRow(sheet, headers, body.lead || {});
    return jsonResponse({ ok: true });
  }

  if (action === "append_result") {
    const headers = [
      "id",
      "leadId",
      "scoreGeral",
      "classificacao",
      "descriptorBonus",
      "createdAt",
      "answersJson",
      "atributoScoresJson",
    ];
    const sheet = getSheet(CONFIG.resultsSheet);
    appendRow(sheet, headers, body.result || {});
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ ok: false, error: "unknown_action" });
}

function doGet(e) {
  if (!isAuthorized(e)) return jsonResponse({ ok: false, error: "unauthorized" });
  const action = (e && e.parameter && e.parameter.action) || "";

  if (action === "list_leads") {
    const headers = [
      "id",
      "nome",
      "sobrenome",
      "telefone",
      "empresa",
      "email",
      "createdAt",
    ];
    const sheet = getSheet(CONFIG.leadsSheet);
    const leads = readRows(sheet, headers);
    return jsonResponse({ ok: true, leads });
  }

  if (action === "list_results") {
    const headers = [
      "id",
      "leadId",
      "scoreGeral",
      "classificacao",
      "descriptorBonus",
      "createdAt",
      "answersJson",
      "atributoScoresJson",
    ];
    const sheet = getSheet(CONFIG.resultsSheet);
    const results = readRows(sheet, headers);
    return jsonResponse({ ok: true, results });
  }

  return jsonResponse({ ok: false, error: "unknown_action" });
}
```

## 3. Deploy the Web App
1. Click Deploy -> New deployment
2. Select "Web app"
3. Execute as: Me
4. Who has access: Anyone
5. Copy the Web App URL

## 4. Configure environment variables
Create `.env.local` with:

```
SHEETS_WEBAPP_URL=YOUR_WEB_APP_URL
SHEETS_TOKEN=YOUR_SECRET_TOKEN
ADMIN_TOKEN=YOUR_ADMIN_PASSWORD
```

For Vercel, add the same vars in Project Settings -> Environment Variables.
