const mongoose = require("mongoose");
const { MONGO_URI } = require("./env.config");
const { db_name } = require("@constant/db.contant");

async function connected_db() {
  try {
    const connectedMyd = await mongoose.connect(`${MONGO_URI}/${db_name}`);

    console.log(`mongoDb is connected :${connectedMyd.connection.host}`);
  } catch (error) {
    console.error(" mongoDB Connection Failed:");
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = { connected_db };
