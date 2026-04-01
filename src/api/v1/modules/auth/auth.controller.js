const Responses = require("@constant/responses");
const User = require("./auth.model");
const responses = new Responses();
const client = require("@config/redis.config");
const { issueAuthTokens } = require("../../services/token.service");
const jwt = require("jsonwebtoken");
const { JWT_SECRET_KEY } = require("@config/env.config");

const signup = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res
        .status(400)
        .json(responses.bad_request_error("User already exist", null));
    }
    const user = await User.create({
      email,
      password,
    });
    await user.save();

    const { accessToken, refreshToken } = await issueAuthTokens(user);

    res.cookie("refresh_token", refreshToken, {
      httpOnly: true,
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res
      .status(201)
      .json(responses.create_success_response({ user, accessToken }));
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const refresh_access_token = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refresh_token;
    if (!refreshToken) {
      return res
        .status(401)
        .json(
          responses.bad_request_error(
            "refresh token is missing please login again",
          ),
        );
    }
    let decoded;
    try {
      decoded = jwt.verify(refresh_token, JWT_SECRET_KEY, { complete: true });
    } catch (error) {
      return res
        .status(401)
        .json(
          responses.unauthorized_error(
            "Invalid or expired refresh token",
            null,
          ),
        );
    }

    const refreshJti = decoded.payload.jti;
    console.log(refreshJti, "refreshJti");
    const userId = decoded.payload.userId;

    const storedUserId = await client.get(`refresh:${refreshJti}`);
    if (!storedUserId || storedUserId !== userId) {
      return res
        .status(401)
        .json(responses.unauthorized_error("Refresh token revoked", null));
    }

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json(responses.not_found_error("User not found", null));
    }
    const {
      accessToken,
      refreshToken: newRefreshToken,
      accessJti,
      refreshJti: newRefreshJti,
    } = await issueAuthTokens(user);

    await client.del(`refresh:${refreshJti}`);
    await client.srem(`user_refresh_token:${userId}`, refreshJti);

    res.cookie("refresh_token", newRefreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res
      .status(200)
      .json(
        responses.ok_response(
          { accessToken },
          "Access token rotated successfully",
        ),
      );
  } catch (err) {
    console.error("Error rotating access token:", error);
    next(error);
  }
};
const logout = async (req, res, next) => {
  try {
    const accessJti = req.jti;
    const refreshToken = req.cookies.refresh_token;
    if (refreshToken) {
      const decoded = jwt.verify(refreshToken, JWT_SECRET_KEY, {
        complete: true,
      });
      const refreshJti = decoded.payload.jti;
      const userId = decoded.payload.userId;
      // delete refresh token in client
      await client.del(`refresh:${refreshJti}`);
      await client.srem(`user_refresh_tokens:${userId}`, refreshJti);
    }

    await client.set(`bl_access:${accessJti}`, "true", "EX", req.ttl);
    res.clearCookie("refresh_token");
    return res
      .status(200)
      .json(responses.ok_response(null, "logout successfully"));
  } catch (error) {
    console.log("error", error);
    next(error);
  }
};
const logoutAlldevice = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const accessToken = req.token;
    const refreshJtis = await client.smembers(`user_refresh_token:${userId}`);
    if (refreshJtis > 0) {
      const pipeline = client.multi();
      refreshJtis.forEach((jti) => {
        pipeline.del(`refresh:${jti}`);
      });
      pipeline.del(`user_refresh_token:${userId}`);
      await pipeline.exec();
    }

    if (accessToken) {
      const decoded = jwt.verify(accessToken, JWT_SECRET_KEY, {
        complete: true,
      });
      const payload = decoded.payload;
      const currentTime = Math.floor(Date.now() / 1000);
      const ttl = payload.exp - currentTime;
      if (ttl > 0) {
        await client.set(`bl_access:${payload.jti}`, "true", "EX", ttl);
      }
    }
    res.clearCookie("refresh_token", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
    });

    return res
      .status(200)
      .json(
        responses.ok_response(null, "Logged out from all devices successfully"),
      );
  } catch (error) {
    console.log("logout all device error", error);
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    let { email, password } = req.body;

    email = email?.toLowerCase().trim();

    if (!email || !password) {
      return res
        .status(400)
        .json(
          responses.bad_request_error("Email and password are required", null),
        );
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res
        .status(400)
        .json(responses.bad_request_error("Invalid credentials", null));
    }

    const isPasswordMatch = await user.compare_password(password);

    if (!isPasswordMatch) {
      return res
        .status(400)
        .json(responses.bad_request_error("Invalid credentials", null));
    }

    const { accessToken, refreshToken } = await issueAuthTokens(user);

    res.cookie("refresh_token", refreshToken, COOKIE_OPTIONS);

    return res
      .status(200)
      .json(responses.ok_response({ user, accessToken }, "Login successfully"));
  } catch (error) {
    console.log("login error:", error);
    next(error);
  }
};

module.exports = {
  login,
  logoutAlldevice,
  signup,
  logout,
  refresh_access_token,
};
