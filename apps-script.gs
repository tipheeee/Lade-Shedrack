// Google Apps Script – paste into Extensions > Apps Script of your Google Sheet.
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName('RSVPs') || ss.insertSheet('RSVPs');
    if (sh.getLastRow() === 0) {
      sh.appendRow(['Time', 'Name', 'Phone', 'Attending', 'Guests', 'Message']);
      sh.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#800000').setFontColor('#ffffff');
    }
    var p = e.parameter;
    sh.appendRow([new Date(), p.name || '', p.phone || '', p.attending === 'yes' ? 'Yes' : 'No', p.guests || 0, p.message || '']);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
