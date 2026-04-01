const client = require("@config/redis.config");
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; 
const issueAuthTokens = async (user) => {
  const { token: accessToken, jti: accessJti } =
    await user.generate_access_token();

  const { token: refreshToken, jti: refreshJti } =
    await user.generate_refresh_token();

  await client.set(
    `refresh:${refreshJti}`,
    user._id.toString(),
    "EX",
    REFRESH_TOKEN_TTL
  );

  await client.sadd(`user_refresh_tokens:${user._id}`, refreshJti);

  return {
    accessToken,
    refreshToken,
    accessJti,
    refreshJti,
  };
};

module.exports = {
  issueAuthTokens,
};