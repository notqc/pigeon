// https://webhook.site/234afdc4-bcfe-4e82-b60f-b62b02c30827


const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

app.use(express.json());

const webhookUrl = 'https://webhook.site/234afdc4-bcfe-4e82-b60f-b62b02c30827';

app.post('/events', async(req, res) => {
    const eventPayload = req.body;
  console.log('Received webhook:', eventPayload);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventPayload),
    });
    console.log('Webhook sent successfully:', response);
    res.status(200).json({ message: 'Webhook sent successfully',
        receiverStatus: response.status,
    });
  } catch (error) {
    console.error('Error sending webhook:', error.message);
    res.status(500).json({ message: 'Error sending webhook', error: error.message });
  }
});
app.listen(port, () => {
  console.log(`Webhook receiver listening at http://localhost:${port}`);
});