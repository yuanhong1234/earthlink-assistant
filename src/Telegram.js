function telegram_(token, method, payload) {
  if (!['getUpdates', 'sendMessage', 'answerCallbackQuery'].includes(method)) throw new Error('Unsupported Telegram method');
  try {
    const response = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + method, {
      method: 'post', contentType: 'application/json', payload: JSON.stringify(payload), muteHttpExceptions: true
    });
    const data = JSON.parse(response.getContentText());
    if (response.getResponseCode() !== 200 || !data.ok) throw new Error('API failure');
    return data.result;
  } catch (_) { throw new Error('Telegram request failed: ' + method); }
}
