function logEvent_(event) { console.log('earthlink: ' + event); }
function pollTelegram() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) { logEvent_('poll_skipped_locked'); return; }
  try {
    const c = config_();
    const sheet = SpreadsheetApp.openById(c.spreadsheetId).getSheetByName('ProcessedUpdates');
    if (!sheet) throw new Error('Database not initialized');
    const raw = c.properties.getProperty('TELEGRAM_UPDATE_OFFSET');
    if (raw && (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)))) throw new Error('Invalid offset');
    const updates = telegram_(c.token, 'getUpdates', { offset: raw ? Number(raw) : 0, limit: 20, timeout: 0, allowed_updates: ['message', 'callback_query'] });
    if (!Array.isArray(updates)) throw new Error('Invalid updates');
    let previous = raw ? Number(raw) - 1 : -1;
    for (const update of updates) {
      if (!update || !Number.isSafeInteger(update.update_id) || update.update_id < 0 || update.update_id >= Number.MAX_SAFE_INTEGER || update.update_id < previous) throw new Error('Invalid update ID');
      previous = update.update_id;
    }
    for (const update of updates) {
      if (!processed_(sheet, update.update_id)) {
        if (authorizedInteraction_(update, c.userId)) {
          if (update.callback_query) telegram_(c.token, 'answerCallbackQuery', { callback_query_id: update.callback_query.id });
          else {
            const reply = commandReply_(update.message.text);
            if (reply) telegram_(c.token, 'sendMessage', { chat_id: c.userId, text: reply });
          }
        }
        recordProcessed_(sheet, update.update_id);
      }
      c.properties.setProperty('TELEGRAM_UPDATE_OFFSET', String(update.update_id + 1));
    }
    logEvent_('poll_complete');
  } catch (_) { logEvent_('poll_failed'); throw new Error('Polling failed; check configuration and service availability'); }
  finally { lock.releaseLock(); }
}
function healthCheck() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) throw new Error('Another operation is running');
  try {
    const c = config_();
    const book = SpreadsheetApp.openById(c.spreadsheetId);
    Object.keys(SCHEMA_).forEach(function(name) {
      const s = book.getSheetByName(name);
      if (!s || s.getLastColumn() !== SCHEMA_[name].length || SCHEMA_[name].some(function(v, i) { return s.getRange(1, i + 1).getValue() !== v; })) throw new Error('Schema missing or invalid');
    });
    logEvent_('health_ok');
    return 'Configuration and database schema available';
  } catch (_) { logEvent_('health_failed'); throw new Error('Health check failed'); }
  finally { lock.releaseLock(); }
}
// Run manually only with a dedicated development bot. Never authorizes anyone.
function inspectTelegramUserIds() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) throw new Error('Another operation is running');
  try {
    const token = PropertiesService.getScriptProperties().getProperty('TELEGRAM_BOT_TOKEN');
    if (!token) throw new Error('Bot token missing');
    const updates = telegram_(token, 'getUpdates', { limit: 20, timeout: 0, allowed_updates: ['message'] });
    const ids = updates.filter(function(u) { return u.message && u.message.chat && u.message.chat.type === 'private' && u.message.from && String(u.message.chat.id) === String(u.message.from.id); }).map(function(u) { return String(u.message.from.id); });
    console.log('Candidate private-chat user IDs: ' + Array.from(new Set(ids)).join(', '));
  } finally { lock.releaseLock(); }
}
