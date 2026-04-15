const { Authenticated } = require("../../middleware/auth.middleware");
const {
  signup,
  login,
  refresh_access_token,
  logout,
  logoutAlldevice,
  get_user_info,
} = require("./auth.controller");

const authRoute = require("express").Router();

authRoute.post("/signup", signup);
authRoute.post("/login", login);
authRoute.post("/refresh-token", refresh_access_token);
authRoute.get("/logout", Authenticated, logout);
authRoute.get("/logout-all-device", Authenticated, logoutAlldevice);
authRoute.get("/user-info", Authenticated, get_user_info);

module.exports = authRoute;
