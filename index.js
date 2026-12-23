const express = require("express");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const app = express();
const port = 3000;

app.use(express.json());

app.post("/events", async (req, res) => {
  const eventPayload = req.body;
  console.log("Received webhook:", eventPayload);

  try {
    if (!req.body.event) {
      return res.status(400).json({ error: "Event type is required" });
    }
    try {
        const savedEvent = await prisma.event.create({
          data: {
            type: req.body.event,
            payload: req.body,
            },
        });
    const endpoints = await prisma.endpoint.findMany();
    for (const endpoint of endpoints) {
        let status = 'FAILED';
        let statusCode = null;
        try {
            const response = await fetch(endpoint.url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(req.body),
            });
            statusCode = response.status;
            if (response.ok) {
                status = 'SUCCESS';
            }
        } catch (error) {
            console.error("Error sending webhook to endpoint:", endpoint.url, error.message);
        }
        await prisma.delivery.create({
            data: {
                eventId: savedEvent.id,
                endpointId: endpoint.id,
                status,
                statusCode,
            },
        });
    }
    return res.status(200).json({
        message: "Event saved and webhooks sent successfully",
        eventId: savedEvent.id,
        endpointsCount: endpoints.length,
    });
    } catch (error) {
      console.error("Error creating event:", error.message);
        return res.status(500).json({ message: "Error creating event", error: error.message });
    }
   
  } catch (error) {
    console.error("Error sending webhook:", error.message);
    return res
      .status(500)
      .json({ message: "Error sending webhook", error: error.message });
  }

});
app.post("/endpoints", async (req, res) => {
  const { url } = req.body;
  try {
    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    console.log("Extracted URL:", url);

    const savedEndpoint = await prisma.endpoint.create({
      data: { url },
    });
    console.log("Saved endpoint:", savedEndpoint);
    return res.status(201).json({
      message: "Endpoint saved successfully",
      endpoint: savedEndpoint,
    });
  } catch (error) {
    console.error("Error saving endpoint:", error.message);
    return res
      .status(500)
      .json({ message: "Error saving endpoint", error: error.message });
  }
});
app.listen(port, () => {
  console.log(`Webhook receiver listening at http://localhost:${port}`);
});
