function config_() {
  const p = PropertiesService.getScriptProperties();
  const token = p.getProperty('TELEGRAM_BOT_TOKEN');
  const userId = p.getProperty('AUTHORIZED_TELEGRAM_USER_ID');
  const spreadsheetId = p.getProperty('SPREADSHEET_ID');
  if (!token || !/^\d+$/.test(userId || '') || !spreadsheetId) throw new Error('Configuration incomplete');
  return { token: token, userId: userId, spreadsheetId: spreadsheetId, properties: p };
}
