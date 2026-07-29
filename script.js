document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const topic = document.getElementById('topic').value;
      const message = document.getElementById('message').value.trim();

      const text = `您好，我是 ${name}，聯絡電話 ${phone}，想諮詢「${topic}」相關事宜。${message ? '補充說明：' + message : ''}`;
      note.textContent = '已為您整理好諮詢內容，請點擊下方按鈕透過 LINE 送出給潘柏呈！';

      const lineUrl = `https://line.me/ti/p/~elvispan`;
      window.open(lineUrl, '_blank');
      form.reset();
    });
  }
});
