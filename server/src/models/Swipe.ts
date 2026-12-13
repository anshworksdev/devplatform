import { model, Schema } from "mongoose";

const swipeSchema = new Schema({
  from: { type: Schema.Types.ObjectId, ref: "User", required: true },
  to: { type: Schema.Types.ObjectId, ref: "User", required: true },
  decision: { type: String, enum: ["interested", "pass"], required: true },
}, { timestamps: true });

swipeSchema.index({ from: 1, to: 1 }, { unique: true });

export default model("Swipe", swipeSchema);
