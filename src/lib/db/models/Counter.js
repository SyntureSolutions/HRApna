import mongoose from "mongoose";

// Generic atomic sequence store, e.g. { _id: "support-ticket-2026", seq: 42 }
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.models.Counter || mongoose.model("Counter", counterSchema);

/**
 * Atomically increments and returns the next number for a sequence key.
 * Safe under concurrent requests — MongoDB serialises the $inc.
 */
export async function getNextSequence(key) {
  const doc = await Counter.findOneAndUpdate(
    { _id: key },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return doc.seq;
}

export default Counter;
