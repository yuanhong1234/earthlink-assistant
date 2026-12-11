const SCHEMA_ = {
  Users: ['id','telegram_user_id','created_at'],
  Portfolios: ['id','name','created_at'],
  Workstreams: ['id','portfolio_id','name','status','created_at'],
  Commitments: ['id','workstream_id','type','description','status','due_at','next_checkin_at','created_at','updated_at'],
  ReminderLog: ['id','commitment_id','kind','sent_at','outcome'],
  ActivityLog: ['id','event','occurred_at'],
  Sessions: ['id','user_id','state','expires_at'],
  Settings: ['key','value','updated_at'],
  ProcessedUpdates: ['update_id','processed_at']
};
function initializeDatabase() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) throw new Error('Another operation is running');
  try {
    const book = SpreadsheetApp.openById(config_().spreadsheetId);
    Object.keys(SCHEMA_).forEach(function(name) {
      let sheet = book.getSheetByName(name);
      if (!sheet) sheet = book.insertSheet(name);
      const expected = SCHEMA_[name];
      if (sheet.getLastRow() === 0) sheet.getRange(1, 1, 1, expected.length).setValues([expected]);
      else {
        const actual = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), expected.length)).getValues()[0];
        if (actual.length !== expected.length || expected.some(function(x, i) { return actual[i] !== x; })) throw new Error('Schema mismatch: ' + name);
      }
    });
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
}
function processed_(sheet, id) {
  const n = sheet.getLastRow() - 1;
  if (n <= 0) return false;
  return sheet.getRange(2, 1, n, 1).getValues().some(function(row) { return String(row[0]) === String(id); });
}
function recordProcessed_(sheet, id) {
  sheet.appendRow([safeCell_(String(id)), new Date().toISOString()]);
  SpreadsheetApp.flush();
}
