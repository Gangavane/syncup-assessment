const Feed = require("../models/Feed");
const redisClient = require("../config/redis");

let io;

const setSocketInstance = (socketIo) => {
  io = socketIo;
};

const getFeeds = async (req, res) => {
  try {
    const cachedFeeds = await redisClient.get("feeds");

    if (cachedFeeds) {
      return res.json({
        source: "redis-cache",
        data: JSON.parse(cachedFeeds),
      });
    }

    const feeds = await Feed.find().sort({ createdAt: -1 });

    await redisClient.set("feeds", JSON.stringify(feeds), {
      EX: 60,
    });

    res.json({
      source: "database",
      data: feeds,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createFeed = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    const newFeed = await Feed.create({ message });

    await redisClient.del("feeds");

    io.emit("new-feed", newFeed);

    res.status(201).json(newFeed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getFeeds,
  createFeed,
  setSocketInstance,
};
