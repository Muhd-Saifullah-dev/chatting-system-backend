require("module-alias/register");
const { PORT } = require("@config/env.config");
const { logger } = require("@config/logger");
require("@config/redis.config")
const {connected_db} = require("@config/db.config");
const app = require("./app");
console.log("port",PORT);

(async function () {
  try {
    await connected_db();
    app.listen(PORT, () => logger.info(`server is running at port :: ${PORT}`));
  } catch (error) {
    logger.error(`error in server connect with database ${error.message}`);
    process.exit(1);
  }
})();