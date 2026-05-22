
import "dotenv/config";
import mongoose from "mongoose";
import Topic from "./models/Topic.js";
import seedData from "./data/seedData.js";


const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding...');

    // Clear existing topics
    await Topic.deleteMany({});
    console.log('Cleared existing topics');

    // Insert seed data
    const created = await Topic.insertMany(seedData);
    console.log(`Seeded ${created.length} topics with problems`);

    let totalProblems = 0;
    created.forEach((topic) => {
      totalProblems += topic.problems.length;
      console.log(`  ✓ ${topic.name}: ${topic.problems.length} problems`);
    });
    console.log(`\nTotal: ${created.length} topics, ${totalProblems} problems`);

    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
