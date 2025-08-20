import mongoose from 'mongoose';


const Data = mongoose.model("Recording", DataSchema);

// 3. Insert test data
const testData = async () => {
  const data = new Data({
    _id: 1001,
    name: "Sample",
    audio: Buffer.from("Hello world audio data"), // fake audio for test
    title: "Test Note",
    status: "pending"
  });

  try {
    await data.save();
    console.log("✅ Data saved:", data);
  } catch (err) {
    console.error("❌ Save error:", err);
  } finally {
    mongoose.connection.close();
  }
};
export const getAllRecords = async () => {
  try {
    const records = await Data.find({});
    console.log("✅ All Records:", records);
    return records;
  } catch (err) {
    console.error("❌ Failed to fetch records:", err);
    return [];
  }
};

// testData();
// getAllRecords()
