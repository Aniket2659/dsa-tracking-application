import mongoose from "mongoose";

const problemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true,
  },
  youtubeLink: {
    type: String,
    default: '',
  },
  leetcodeLink: {
    type: String,
    default: '',
  },
  codeforcesLink: {
    type: String,
    default: '',
  },
  articleLink: {
    type: String,
    default: '',
  },
});

const topicSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      default: '',
    },
    order: {
      type: Number,
      required: true,
    },
    icon: {
      type: String,
    },
    problems: [problemSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Topic', topicSchema);
