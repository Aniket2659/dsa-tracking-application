import Progress from "../models/Progress.js";
import { protect } from "../middleware/auth.js";


export const getUserProgress =async (req, res) => {
  try {
    let progress = await Progress.findOne({ user: req.user._id });

    if (!progress) {
      progress = await Progress.create({
        user: req.user._id,
        completedProblems: [],
      });
    }

    res.json(progress);
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Server error fetching progress' });
  }
}

export const toggleProblemProgress=async (req, res) => {
  try {
    let progress = await Progress.findOne({ user: req.user._id });

    if (!progress) {
      progress = await Progress.create({
        user: req.user._id,
        completedProblems: [],
      });
    }

    const problemId = req.params.problemId;
    const index = progress.completedProblems.indexOf(problemId);

    if (index > -1) {
      // Remove (unmark)
      progress.completedProblems.splice(index, 1);
    } else {
      // Add (mark complete)
      progress.completedProblems.push(problemId);
    }

    await progress.save();
    res.json(progress);
  } catch (error) {
    console.error('Toggle progress error:', error);
    res.status(500).json({ message: 'Server error updating progress' });
  }
}