import { model, Schema } from "mongoose";

const matchSchema = new Schema({
  first: { type: Schema.Types.ObjectId, ref: "User", required: true },
  second: { type: Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now },
  active: { type: Boolean, default: true },
});

matchSchema.index({ first: 1, second: 1 }, { unique: true });
matchSchema.index({ second: 1 });

export default model("Match", matchSchema);
