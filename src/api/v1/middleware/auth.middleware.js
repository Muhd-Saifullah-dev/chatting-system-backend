const { JWT_SECRET_KEY } = require("@config/env.config");
const Responses = require("@constant/responses");
const jwt = require("jsonwebtoken");
const responses = new Responses();

const client = require("@config/redis.config");
const User = require("../modules/auth/auth.model");
const Authenticated = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(400)
        .json(responses.bad_request_error("Unauthorized", null));
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET_KEY, { complete: true });
    const payload = decoded.payload;
    const jti = payload.jti;
    const currentTime = Math.floor(Date.now() / 1000);
    const ttl = payload.exp - currentTime;
    req.ttl = ttl;

    const isBlackListed = await client.get(`bl_access:${jti}`);
    if (isBlackListed) {
      return res
        .status(401)
        .json(responses.bad_request_error("Token blacklisted", null));
    }
    const user = await (
      await User.findById(payload.userId)
    ).isSelected("+tokenVersion");

    if (!user) {
      return res
        .status(404)
        .json(responses.not_found_error("User not found", null));
    }
    if (user.tokenVersion !== payload.tokenVersion) {
      return res
        .status(401)
        .json(
          responses.unauthorized_error(
            "Session expired. Please login again.",
            null,
          ),
        );
    }
    req.user = payload;
    req.userId=payload.userId
    req.jti = jti;
    req.token = token;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);

    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json(responses.server_error_response("JWT token expired"));
    } else if (error.name === "JsonWebTokenError") {
      return res
        .status(401)
        .json(responses.server_error_response("Invalid JWT token"));
    } else {
      return res
        .status(500)
        .json(responses.server_error_response("Internal server error"));
    }
  }
};

module.exports = { Authenticated };
