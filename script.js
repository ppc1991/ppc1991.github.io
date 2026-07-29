/* 預約諮詢表單
 * 沿用預約系統（realtor-ai-booking）的排程規則：
 * 平日 10:00–18:00、每時段 1 小時、至少 2 小時前預約、開放未來 14 天。
 * 送出後把需求整理成完整訊息並複製到剪貼簿，再開啟 LINE 讓客戶貼上。
 */
document.addEventListener('DOMContentLoaded', () => {
  const BOOKING = {
    startHour: 10,
    endHour: 18,
    workDays: [1, 2, 3, 4, 5],
    leadHours: 2,
    daysAhead: 14
  };
  const LINE_URL = 'https://line.me/ti/p/~elvispan';
  const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  const dateSelect = document.getElementById('slotDate');
  const timeSelect = document.getElementById('slotTime');

  if (!form) return;

  /* 產生未來可預約的日期（僅平日，且該日仍有可選時段） */
  function buildDays() {
    const now = new Date();
    const earliest = now.getTime() + BOOKING.leadHours * 3600 * 1000;
    const days = [];

    for (let offset = 0; offset <= BOOKING.daysAhead; offset++) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
      if (!BOOKING.workDays.includes(day.getDay())) continue;

      const slots = [];
      for (let hour = BOOKING.startHour; hour < BOOKING.endHour; hour++) {
        const slot = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour);
        if (slot.getTime() < earliest) continue;
        slots.push(`${String(hour).padStart(2, '0')}:00–${String(hour + 1).padStart(2, '0')}:00`);
      }
      if (!slots.length) continue;

      days.push({
        label: `${day.getMonth() + 1}/${day.getDate()}（週${WEEKDAYS[day.getDay()]}）`,
        slots
      });
    }
    return days;
  }

  const days = buildDays();

  days.forEach((day, index) => {
    const option = document.createElement('option');
    option.value = day.label;
    option.textContent = day.label;
    if (index === 0) option.selected = true;
    dateSelect.appendChild(option);
  });

  function renderTimes() {
    const day = days.find((d) => d.label === dateSelect.value);
    timeSelect.innerHTML = '';
    (day ? day.slots : []).forEach((slot) => {
      const option = document.createElement('option');
      option.value = slot;
      option.textContent = slot;
      timeSelect.appendChild(option);
    });
  }

  dateSelect.addEventListener('change', renderTimes);
  renderTimes();

  function buildMessage(data) {
    const lines = [
      '【線上預約諮詢】',
      `姓名：${data.name}`,
      `電話：${data.phone}`,
      `希望時間：${data.date} ${data.time}`,
      `見面方式：${data.meetType}`,
      `諮詢需求：${data.topic}`,
      `預計處理：${data.urgency}`
    ];
    if (data.message) lines.push(`需求說明：${data.message}`);
    return lines.join('\n');
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const text = buildMessage({
      name: document.getElementById('name').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      date: dateSelect.value,
      time: timeSelect.value,
      meetType: document.getElementById('meetType').value,
      topic: document.getElementById('topic').value,
      urgency: document.getElementById('urgency').value,
      message: document.getElementById('message').value.trim()
    });

    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (error) {
      /* 瀏覽器不允許自動複製時，改為顯示內容讓客戶自行複製 */
    }

    note.textContent = copied
      ? '已複製您的預約內容，LINE 開啟後直接貼上送出即可。'
      : '請複製下方內容，於 LINE 貼上送出：';
    note.classList.add('is-visible');

    if (!copied) {
      const box = document.createElement('textarea');
      box.className = 'form-fallback';
      box.readOnly = true;
      box.rows = 8;
      box.value = text;
      note.after(box);
      box.select();
    }

    window.open(LINE_URL, '_blank', 'noopener');
  });
});
