// Telegram Bot API для отправки уведомлений о депозитах
const BOT_TOKEN = '8303382135:AAGEKGzidVItmxxKEl074zUxlXvZueXrxbc';
const CHANNEL_ID = '-1003613911695';

interface DepositNotification {
  amount: number;
  method: string;
  clientUsername: string;
  clientId: number;
  workerUsername: string | null;
  workerId: number | null;
  screenshot: File;
}

// Отправка фото в чат
const sendPhoto = async (chatId: string | number, photo: File, caption: string): Promise<boolean> => {
  try {
    console.log(`📸 Отправка фото в чат ${chatId}, размер: ${photo.size} байт`);
    
    const formData = new FormData();
    formData.append('chat_id', chatId.toString());
    formData.append('photo', photo);
    formData.append('caption', caption);
    formData.append('parse_mode', 'Markdown');

    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
      method: 'POST',
      body: formData
    });

    const result = await response.json();
    console.log(`📸 Ответ Telegram API для ${chatId}:`, result);
    
    if (!result.ok) {
      console.error(`❌ Telegram API ошибка для ${chatId}:`, result.description);
    }
    
    return result.ok;
  } catch (error) {
    console.error(`❌ Ошибка отправки фото в ${chatId}:`, error);
    return false;
  }
};

// Отправка текстового сообщения
const sendMessage = async (chatId: string | number, text: string): Promise<boolean> => {
  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: 'Markdown'
      })
    });

    const result = await response.json();
    return result.ok;
  } catch (error) {
    console.error('Failed to send message:', error);
    return false;
  }
};

export const sendDepositNotification = async (data: DepositNotification): Promise<boolean> => {
  console.log('📤 Отправка уведомления о депозите:', {
    amount: data.amount,
    clientId: data.clientId,
    workerId: data.workerId,
    fileSize: data.screenshot.size,
    fileType: data.screenshot.type
  });

  const time = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' });
  
  // Сообщение для канала (полная информация)
  const channelMessage = `💰 *НОВЫЙ ДЕПОЗИТ*

👤 *Клиент:* ${data.clientUsername}
🆔 *ID:* \`${data.clientId}\`

💵 *Сумма:* ${data.amount}₽
💳 *Метод:* ${data.method}

👷 *Воркер:* ${data.workerUsername || 'Без реферала'}
${data.workerId ? `🆔 *Worker ID:* \`${data.workerId}\`` : ''}

⏰ *Время:* ${time}`;

  try {
    // Отправляем в канал
    console.log('📤 Отправка в канал:', CHANNEL_ID);
    const channelResult = await sendPhoto(CHANNEL_ID, data.screenshot, channelMessage);
    console.log('✅ Результат отправки в канал:', channelResult);

    // Если есть воркер - отправляем ему личное уведомление
    if (data.workerId) {
      const workerMessage = `🔔 *ДЕПОЗИТ ОТ ТВОЕГО МАМОНТА!*

👤 *Клиент:* ${data.clientUsername}
🆔 *ID:* \`${data.clientId}\`

💵 *Сумма:* ${data.amount}₽
💳 *Метод:* ${data.method}

⏰ *Время:* ${time}

_Проверь чек и подтверди оплату_`;

      console.log('📤 Отправка воркеру:', data.workerId);
      const workerResult = await sendPhoto(data.workerId, data.screenshot, workerMessage);
      console.log('✅ Результат отправки воркеру:', workerResult);
    }

    return true;
  } catch (error) {
    console.error('❌ Ошибка отправки уведомления:', error);
    return false;
  }
};
