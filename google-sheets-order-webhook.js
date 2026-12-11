/**
 * Google Apps Script Web App for Vardan Naturals orders.
 *
 * Setup:
 * 1. Create a Google Sheet with a tab named "Orders".
 * 2. Extensions > Apps Script, paste this file.
 * 3. Set SHEET_ID to your spreadsheet ID.
 * 4. Deploy > New deployment > Web app.
 * 5. Execute as: Me. Who has access: Anyone.
 * 6. Paste the Web App URL into js/site-config.js as orderSheetWebAppUrl.
 * 7. Update LABEL_EMAIL_TO, SENDER_NAME, and SENDER_ADDRESS below.
 */

const SHEET_ID = '1NOZ-Sbu-OsOEPXf1wQf-scINTRWqlaBJs6MsVG7eIr0';
const SHEET_NAME = 'Orders';
const LABEL_EMAIL_TO = 'vardannaturals@gmail.com';
const SENDER_NAME = 'Vardan Naturals';
const SENDER_ADDRESS = '159, Kagzi Bazar, Meerut\nOpposite Devi Market\nMeerut, Uttar Pradesh, 250002';
const LABEL_DRIVE_FOLDER_ID = '';
const HEADERS = [
  'Received At',
  'Order ID',
  'Status',
  'Subtotal',
  'Discount',
  'Total',
  'Coupon',
  'Address Line 1',
  'Address Line 2',
  'City',
  'State',
  'Pincode',
  'Items',
  'Raw JSON',
  'Customer Phone',
  'Regular Subtotal',
  'Bundle Savings',
  'Bundle Offers',
  'Customer First Name',
  'Customer Last Name',
  'Shipping Fee',
  'Shipping Threshold',
  'Label PDF URL',
  '4x6 Label PDF URL',
  'Label Status',
  'Label Email'
];

function doPost(e) {
  try {
    const payload = parsePayload_(e);
    const sheet = getOrdersSheet_();
    const rowNumber = appendOrder_(sheet, payload);
    const labelResult = createAndEmailLabel_(payload);
    updateLabelColumns_(sheet, rowNumber, labelResult);

    console.log(`Order ${payload.orderId || '(no id)'} appended to ${sheet.getName()} row ${rowNumber}; label ${labelResult.status}`);

    return jsonResponse_({ ok: true, orderId: payload.orderId || '', rowNumber, label: labelResult });
  } catch (error) {
    console.error(error && error.stack ? error.stack : error);
    return jsonResponse_({ ok: false, error: String(error && error.message ? error.message : error) });
  }
}

function doGet(e) {
  if (e && e.parameter && e.parameter.test === '1') {
    const sheet = getOrdersSheet_();
    const testPayload = {
      orderId: `TEST-${new Date().getTime()}`,
      status: 'Apps Script test',
      subtotal: 0,
      regularSubtotal: 0,
      bundleSavings: 0,
      bundleOffers: [],
      discount: 0,
      total: 0,
      couponCode: '',
      customerPhone: '9999999999',
      customerFirstName: 'Test',
      customerLastName: 'Customer',
      address: {
        line1: 'Test address',
        line2: '',
        city: 'Test city',
        state: 'Test state',
        pincode: '000000'
      },
      items: [
        { name: 'Test product', variant: 'default', quantity: 1 }
      ]
    };
    const rowNumber = appendOrder_(sheet, testPayload);
    const labelResult = createAndEmailLabel_(testPayload);
    updateLabelColumns_(sheet, rowNumber, labelResult);
    return jsonResponse_({ ok: true, test: true, rowNumber, label: labelResult });
  }

  return ContentService
    .createTextOutput('Vardan Naturals order webhook is running. Add ?test=1 to append a test row.')
    .setMimeType(ContentService.MimeType.TEXT);
}

// Run this once from the Apps Script editor to authorize Sheets, Drive, and Gmail.
function authorizeLabelServices() {
  const sheet = getOrdersSheet_();
  const driveFolder = LABEL_DRIVE_FOLDER_ID
    ? DriveApp.getFolderById(LABEL_DRIVE_FOLDER_ID)
    : DriveApp.getRootFolder();
  const remainingEmailQuota = MailApp.getRemainingDailyQuota();
  console.log(`Authorization check passed for ${sheet.getName()}, ${driveFolder.getName()}, and Gmail. Remaining email quota: ${remainingEmailQuota}`);
}

function parsePayload_(e) {
  const rawBody = (e && e.postData && e.postData.contents) || '';
  console.log(`Incoming order payload length: ${rawBody.length}`);

  if (rawBody) {
    return JSON.parse(rawBody);
  }

  if (e && e.parameter && Object.keys(e.parameter).length) {
    return e.parameter;
  }

  throw new Error('No POST payload received');
}

function getOrdersSheet_() {
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  ensureHeaderRow_(sheet);
  return sheet;
}

function getSpreadsheet_() {
  if (SHEET_ID && SHEET_ID !== 'PASTE_YOUR_GOOGLE_SHEET_ID_HERE') {
    return SpreadsheetApp.openById(String(SHEET_ID).trim());
  }

  const activeSpreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (activeSpreadsheet) return activeSpreadsheet;

  throw new Error('Set SHEET_ID to your Google Sheet ID');
}

function appendOrder_(sheet, payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    ensureHeaderRow_(sheet);
    const items = Array.isArray(payload.items) ? payload.items : [];
    const address = payload.address || {};

    sheet.appendRow([
      new Date(),
      payload.orderId || '',
      payload.status || 'New',
      payload.subtotal || 0,
      payload.discount || 0,
      payload.total || 0,
      payload.couponCode || '',
      address.line1 || '',
      address.line2 || '',
      address.city || '',
      address.state || '',
      address.pincode || '',
      items.map(item => `${item.name} (${item.variant || 'default'}) x ${item.quantity}`).join('\n'),
      JSON.stringify(payload),
      payload.customerPhone || '',
      payload.regularSubtotal || payload.subtotal || 0,
      payload.bundleSavings || 0,
      formatBundleOffers_(payload.bundleOffers),
      payload.customerFirstName || '',
      payload.customerLastName || '',
      payload.shippingFee || 0,
      payload.shippingThreshold || 0,
      '',
      'Queued',
      LABEL_EMAIL_TO
    ]);

    SpreadsheetApp.flush();
    return sheet.getLastRow();
  } finally {
    lock.releaseLock();
  }
}

function createAndEmailLabel_(payload) {
  try {
    const a4File = createLabelPdf_(payload, 'A4');
    const compactFile = createLabelPdf_(payload, '4x6');
    const email = String(LABEL_EMAIL_TO || '').trim();
    if (!email) throw new Error('Set LABEL_EMAIL_TO before enabling label emails');

    MailApp.sendEmail({
      to: email,
      subject: `Printing label - ${payload.orderId || 'Vardan Naturals order'}`,
      body: `The A4 and 4x6 shipping labels for order ${payload.orderId || ''} are attached.\n\nA4 Drive copy: ${a4File.getUrl()}\n4x6 Drive copy: ${compactFile.getUrl()}`,
      htmlBody: `<p>The A4 and 4x6 shipping labels for order <strong>${escapeHtml_(payload.orderId || '')}</strong> are attached.</p><p><a href="${a4File.getUrl()}">Open A4 label</a><br><a href="${compactFile.getUrl()}">Open 4x6 label</a></p>`,
      attachments: [a4File.getBlob(), compactFile.getBlob()]
    });

    return { status: 'Emailed', url: a4File.getUrl(), compactUrl: compactFile.getUrl(), email };
  } catch (error) {
    console.error(`Label generation failed for ${payload.orderId || '(no id)'}`, error);
    return { status: `Failed: ${error.message || error}`, url: '', compactUrl: '', email: LABEL_EMAIL_TO };
  }
}

function createLabelPdf_(payload, format) {
  const orderId = payload.orderId || `VN-${new Date().getTime()}`;
  const customerName = [payload.customerFirstName, payload.customerLastName].filter(Boolean).join(' ') || 'Customer';
  const address = payload.address || {};
  const addressLines = [address.line1, address.line2, address.city, address.state, address.pincode]
    .filter(value => String(value || '').trim())
    .map(value => String(value).trim());
  const items = Array.isArray(payload.items) ? payload.items : [];
  const doc = DocumentApp.create(`Shipping Label - ${orderId}`);
  const body = doc.getBody();
  const isCompact = format === '4x6';
  body.setPageWidth(isCompact ? 288 : 595.28);
  body.setPageHeight(isCompact ? 432 : 841.89);
  body.setMarginTop(isCompact ? 18 : 36).setMarginBottom(isCompact ? 18 : 36).setMarginLeft(isCompact ? 20 : 42).setMarginRight(isCompact ? 20 : 42);

  const brand = body.appendParagraph(SENDER_NAME);
  brand.setHeading(isCompact ? DocumentApp.ParagraphHeading.HEADING2 : DocumentApp.ParagraphHeading.HEADING1).setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  body.appendParagraph('SHIPPING LABEL').setHeading(isCompact ? DocumentApp.ParagraphHeading.HEADING3 : DocumentApp.ParagraphHeading.HEADING2).setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  body.appendHorizontalRule();

  body.appendParagraph('DELIVER TO').setHeading(isCompact ? DocumentApp.ParagraphHeading.HEADING4 : DocumentApp.ParagraphHeading.HEADING3);
  body.appendParagraph(customerName).editAsText().setBold(true).setFontSize(isCompact ? 12 : 16);
  body.appendParagraph(addressLines.join('\n')).editAsText().setFontSize(isCompact ? 10 : 13);
  body.appendParagraph(`Phone: ${payload.customerPhone || ''}`).editAsText().setFontSize(isCompact ? 10 : 12);

  body.appendHorizontalRule();
  body.appendParagraph(`Order ID: ${orderId}`).editAsText().setBold(true).setFontSize(isCompact ? 10 : 12);
  body.appendParagraph(`Order total: ₹${Number(payload.total || 0).toFixed(0)}`).editAsText().setFontSize(isCompact ? 10 : 12);
  body.appendParagraph(`From: ${SENDER_NAME}\n${SENDER_ADDRESS}`).editAsText().setFontSize(isCompact ? 8 : 10);

  if (items.length) {
    body.appendParagraph('CONTENTS').setHeading(isCompact ? DocumentApp.ParagraphHeading.HEADING4 : DocumentApp.ParagraphHeading.HEADING3);
    items.forEach(item => {
      const variant = item.variant && item.variant !== 'default' ? ` (${item.variant})` : '';
      body.appendListItem(`${item.name || 'Product'}${variant} x ${item.quantity || 1}`).editAsText().setFontSize(isCompact ? 8 : 11);
    });
  }

  body.appendParagraph('Packed with care by Vardan Naturals').setAlignment(DocumentApp.HorizontalAlignment.CENTER).editAsText().setItalic(true).setFontSize(isCompact ? 8 : 10);
  doc.saveAndClose();

  const temporaryDoc = DriveApp.getFileById(doc.getId());
  const pdfBlob = temporaryDoc.getAs(MimeType.PDF).setName(`Shipping-Label-${orderId}-${format}.pdf`);
  const folder = LABEL_DRIVE_FOLDER_ID
    ? DriveApp.getFolderById(LABEL_DRIVE_FOLDER_ID)
    : DriveApp.getRootFolder();
  const pdfFile = folder.createFile(pdfBlob);
  temporaryDoc.setTrashed(true);
  return pdfFile;
}

function updateLabelColumns_(sheet, rowNumber, result) {
  const urlColumn = HEADERS.indexOf('Label PDF URL') + 1;
  const compactUrlColumn = HEADERS.indexOf('4x6 Label PDF URL') + 1;
  const statusColumn = HEADERS.indexOf('Label Status') + 1;
  const emailColumn = HEADERS.indexOf('Label Email') + 1;
  sheet.getRange(rowNumber, urlColumn).setValue(result.url || '');
  sheet.getRange(rowNumber, compactUrlColumn).setValue(result.compactUrl || '');
  sheet.getRange(rowNumber, statusColumn).setValue(result.status || 'Unknown');
  sheet.getRange(rowNumber, emailColumn).setValue(result.email || LABEL_EMAIL_TO);
  SpreadsheetApp.flush();
}

function escapeHtml_(value) {
  return String(value || '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));
}

function ensureHeaderRow_(sheet) {
  if (sheet.getLastRow() > 0) {
    const existingHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), HEADERS.length)).getValues()[0];

    HEADERS.forEach((header, index) => {
      if (!existingHeaders[index]) {
        sheet.getRange(1, index + 1).setValue(header);
      }
    });

    return;
  }

  sheet.appendRow(HEADERS);
}

function jsonResponse_(body) {
  return ContentService
    .createTextOutput(JSON.stringify(body))
    .setMimeType(ContentService.MimeType.JSON);
}

function formatBundleOffers_(bundleOffers) {
  if (!Array.isArray(bundleOffers) || bundleOffers.length === 0) return '';

  return bundleOffers.map(bundle => {
    const label = bundle.label || bundle.id || 'Bundle offer';
    const savings = bundle.savings || 0;
    return `${label} (savings ₹${savings})`;
  }).join('\n');
}
