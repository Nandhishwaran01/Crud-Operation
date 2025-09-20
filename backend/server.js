import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors({ origin: "http://localhost:3000" }));

mongoose.connect("mongodb://127.0.0.1:27017/marketplace", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// --- Schemas ---
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: String,
});

const jobSchema = new mongoose.Schema({
  description: String,
  requirements: String,
  posterName: String,
  contactInfo: String,
  bids: [{ bidder: String, amount: Number }],
  expiration: Date,
});

const User = mongoose.model("User", userSchema);
const Job = mongoose.model("Job", jobSchema);

// --- Auth Routes ---
app.post("/signup", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).send({ message: "Username and password required" });
  }
  const hash = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hash });
  await user.save();
  res.send({ message: "User created" });
});

app.post("/signin", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).send({ message: "User not found" });
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).send({ message: "Wrong password" });
  const token = jwt.sign({ id: user._id }, "secretkey");
  res.send({ token });
});

// --- Job Routes ---
app.get("/jobs", async (req, res) => {
  const jobs = await Job.find().sort({ _id: -1 }).limit(10);
  res.send(jobs);
});

app.post("/jobs", async (req, res) => {
  const job = new Job(req.body);
  await job.save();
  res.send(job);
});

app.post("/jobs/:id/bid", async (req, res) => {
  const { bidder, amount } = req.body;
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).send({ message: "Job not found" });
  if (new Date() > job.expiration) return res.status(400).send({ message: "Auction ended" });
  job.bids.push({ bidder, amount });
  await job.save();
  res.send(job);
});

app.listen(5000, () => console.log("Server running on port 5000"));
