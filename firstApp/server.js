import cors from "cors";
import express from "express";
import mongoose from "mongoose";

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

const MONGO_URI = "mongodb+srv://dbuser:<pasword>@cluster0.7ehzawj.mongodb.net/juiceapp?retryWrites=true&w=majority";

const juiceSchema = new mongoose.Schema({
  name: String,
  price: Number,
  size: String,
  ingredients: [String],
  category: String,
  description: String
}, { timestamps: true });

const orderSchema = new mongoose.Schema({
  customerName: String,
  customerPhone: String,
  items: [{
    juice: String,
    quantity: Number,
    size: String
  }],
  totalAmount: Number,
  status: { type: String, default: 'Pending' }
}, { timestamps: true });

const Juice = mongoose.model("Juice", juiceSchema);
const Order = mongoose.model("Order", orderSchema);

// Routes
app.get("/api/juices", async (req, res) => {
  try {
    const juices = await Juice.find();
    res.json({ success: true, data: juices });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const order = await Order.create(req.body);
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find();
    res.json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/sample-juices", async (req, res) => {
  try {
    const sampleJuices = [
      { name: "Orange Blast", price: 5.99, size: "Medium", ingredients: ["Orange", "Carrot", "Ginger"], category: "Fruit", description: "Fresh orange juice" },
      { name: "Green Detox", price: 6.99, size: "Medium", ingredients: ["Spinach", "Apple", "Cucumber"], category: "Detox", description: "Healthy green juice" },
      { name: "Berry Mix", price: 7.99, size: "Large", ingredients: ["Strawberry", "Blueberry", "Banana"], category: "Fruit", description: "Mixed berry delight" }
    ];
    await Juice.deleteMany({});
    const juices = await Juice.insertMany(sampleJuices);
    res.json({ success: true, data: juices });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected!");
    app.listen(PORT, () => {
      console.log(`🚀 Juice Server: http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB failed:", err.message);
  });