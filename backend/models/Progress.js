import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    completedProblems: [
      {
        type: String, // stores problem _id as string
      },
    ],
  },
  { timestamps: true }
);

// Compound index for fast lookups
progressSchema.index({ user: 1 }, { unique: true });

export default mongoose.model('Progress', progressSchema);
