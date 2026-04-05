require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected');
  try {
    const db = mongoose.connection.db;
    const collections = await db.collections();
    for (let c of collections) {
      if (c.collectionName === 'users') {
        const indexes = await c.indexes();
        console.log('User indexes:', indexes);
        // If there's an index on username or Username, drop it?
      }
    }
  } catch (err) {
    console.error(err);
  }
  process.exit(0);
});
