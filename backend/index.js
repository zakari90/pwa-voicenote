import dotenv from 'dotenv';
import cors from 'cors';
import express, { json, urlencoded } from 'express';
import { createServer } from 'http';
import mongoose from 'mongoose';
import webPush from 'web-push';

dotenv.config();

const { sendNotification, setVapidDetails } = webPush;

const app = express()

const port = process.env.SERVER_PORT;
const dbUrl = process.env.DATABASE_URL;

createServer(app);
app.set('trust proxy', true)

app.use(cors());
app.use(json({ limit: "25mb" }));
app.use(urlencoded({ limit: "25mb", extended: true }))

mongoose.connect(dbUrl);
const dbConnection = mongoose.connection
dbConnection.on('error', (error) => console.log(error))
dbConnection.on('open', () => console.log('Connected to Database!'))

app.listen(port, () => {
    console.log(`Server started on port ${port}`);
});

const DataSchema = new mongoose.Schema({
    _id: Number,
    name: String,
    audio: Buffer,
    title: String,
    status: String
});

const Data = mongoose.model("Recording", DataSchema);
// const testData = async () => {
//   const data = new Data({
//     _id: 11001,
//     name: "Sample",
//     audio: Buffer.from("Hello world audio data"), // fake audio for test
//     title: "Test Note",
//     status: "pending"
//   });

//   try {
//     await data.save();
//     console.log("✅ Data saved:", data);
//   } catch (err) {
//     console.error("❌ Save error:", err);
//   } finally {
//     mongoose.connection.close();
//   }
// };
// testData()
// const getAllRecords = async () => {
//   try {
//     const records = await Data.find({});
//     console.log("✅ All Records:", records);
//     return records;
//   } catch (err) {
//     console.error("❌ Failed to fetch records:", err);
//     return [];
//   }
// };
// getAllRecords()

app.get("/api/data", async (req, res) => {
    try {
        const data = await Data.find();
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

app.get("/api/data/:id", async (req, res) => {
    try {
        const data = await Data.findById(req.params.id);

        if (!data) {
            return res.status(404).json({ message: "Data not found" });
        }

        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

app.post("/api/data", async (req, res) => {    
    try {
        const data = new Data(req.body);
        await data.save();
        res.status(201).json({
            message: "Data created successfully",
            data: data, 
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

app.put("/api/data/:id", async (req, res) => {
    try {
        const data = await Data.findByIdAndUpdate(req.params.id, req.body, 
            { new: true });

        if (!data) {
            return res.status(404).json({ message: "Data not found" });
        }

        res.status(200).json({
            message: "Data updated successfully",
            data: data,
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

app.delete("/api/data/:id", async (req, res) => {
    try {
        const data = await Data.findByIdAndDelete(req.params.id);

        if (!data) {
            return res.status(404).json({ message: "Data not found" });
        }

        res.status(200).json({
            message: "Data deleted successfully",
            deletedData: data,
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

const vapidKeys = {
  publicKey: "BCVJ5e1QrTpJ35UGANpj5q7mQ4VFXofJMK4-FxK1WWpiTGmVZUea6U7bzkTohj04t9BQEykL6MUBe9uHBZXlZm4",
  privateKey: 'ELdqcoB6UHcZF1YD0AUcPf_SAafwZe8fQPs8AyhTFys',
};

setVapidDetails(
  'mailto:your-email@example.com',
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

let subscriptions = [];

app.post('/subscribe', (req, res) => {
    
  const subscription = req.body;
  subscriptions.push(subscription);
  res.status(201).json({});
  console.log('Subscription received:', subscription);
});

app.post('/sendnotification', (req, res) => {
    console.log("✅✅✅✅✅✅✅✅✅✅✅✅✅✅ sendnotification ✅✅✅✅✅✅✅✅✅✅✅✅✅✅✅");

  const notificationPayload = JSON.stringify({
    title: req.body.title, 
    body: req.body.message 
  });

  Promise.all(
    subscriptions.map(subscription => sendNotification(subscription, notificationPayload))
  )
    .then(() => res.status(200).json({ message: 'Notification sent!' }))
    .catch(err => {
      console.error('Error sending notification:', err);
      res.sendStatus(500);
    });
});
