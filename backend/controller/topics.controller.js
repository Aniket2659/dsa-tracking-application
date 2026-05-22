import Topic from "../models/Topic.js";
import { protect } from "../middleware/auth.js";

export const getAllTopics = async (req, res) => {
  try {
    const topics = await Topic.find().sort({ order: 1 });
    res.json(topics);
  } catch (error) {
    console.error("Get topics error:", error);
    res.status(500).json({ message: "Server error fetching topics" });
  }
};

export const getTopicById = async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);
    if (!topic) {
      return res.status(404).json({ message: "Topic not found" });
    }
    res.json(topic);
  } catch (error) {
    console.error("Get topic error:", error);
    res.status(500).json({ message: "Server error fetching topic" });
  }
};
