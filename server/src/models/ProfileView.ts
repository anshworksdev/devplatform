import mongoose, { Schema } from "mongoose";

const profileViewSchema = new Schema(
  {
    profile: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    viewer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

profileViewSchema.index(
  { profile: 1, viewer: 1 },
  { unique: true }
);

const ProfileView = mongoose.model(
  "ProfileView",
  profileViewSchema
);

export default ProfileView;