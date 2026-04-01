const { Authenticated } = require("../../middleware/auth.middleware");
const {
  signup,
  login,
  refresh_access_token,
  logout,
  logoutAlldevice,
} = require("./auth.controller");

const authRoute = require("express").Router();

authRoute.post("/", signup);
authRoute.post("/login", login);
authRoute.get("/refresh-token", Authenticated, refresh_access_token);
authRoute.get("/logout", Authenticated, logout);
authRoute.get("/logout-all-device", Authenticated, logoutAlldevice);

module.exports = authRoute;
