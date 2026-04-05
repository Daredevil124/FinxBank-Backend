require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  try {
    const db = mongoose.connection.db;
    const collections = await db.collections();
    for (let c of collections) {
      if (c.collectionName === 'users') {
        await c.dropIndex('Username_1');
        console.log('Dropped Username_1 index');
      }
    }
  } catch (err) {
    console.error(err);
  }
  process.exit(0);
});
