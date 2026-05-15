const express = require('express');
const fetch = require('node-fetch');
const app = express();
const PORT = process.env.PORT || 3000;

// Tăng giới hạn payload để nhận được ảnh Base64 lớn
app.use(express.json({ limit: '50mb' }));

app.all('*', async (req, res) => {
  // Chuyển hướng mọi request tới OpenAI v1
  const targetUrl = `https://api.openai.com/v1${req.url.replace('/v1', '')}`;
  
  console.log(`Forwarding request to: ${targetUrl}`);

  try {
    const response = await fetch(targetUrl, {
      method: req.method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': req.headers.authorization // Giữ nguyên API Key từ phía client gửi lên
      },
      body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error('Proxy Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Proxy server is running on port ${PORT}`);
});