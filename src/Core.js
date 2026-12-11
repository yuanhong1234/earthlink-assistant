function authorizedInteraction_(update, userId) {
  if (!update || typeof update !== 'object' || !userId) return false;
  const m = update.callback_query ? update.callback_query.message : update.message;
  const sender = update.callback_query ? update.callback_query.from : m && m.from;
  return Boolean(m && m.chat && m.chat.type === 'private' && sender &&
    String(sender.id) === userId && String(m.chat.id) === userId);
}
function commandReply_(text) {
  const command = (typeof text === 'string' ? text : '').trim().split(/\s+/)[0].toLowerCase().replace(/@[a-z0-9_]+$/, '');
  if (command === '/start') return 'Earthlink Assistant is ready. Use /help to see available commands.';
  if (command === '/help') return 'Available commands: /start, /help, /ping.';
  if (command === '/ping') return 'Pong.';
  return null;
}
function safeCell_(value) {
  if (typeof value !== 'string') return value;
  return /^[\s\u0000-\u001f]*[=+\-@]/.test(value) ? "'" + value : value;
}
