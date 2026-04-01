const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { uuid } = require("uuidv4");
const {
  REFRESH_EXPIRY,
  ACCESS_EXPIRY,
  JWT_SECRET_KEY,
} = require("@config/env.config");
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim:true
  },
  password: {
    type: String,
    required: true,
    select:false
  },
  first_name: {
    type: String,
    required: false,
  },
  last_name: {
    type: String,
    required: false,
  },
  image: {
    type: String,
    required: false,
  },
  color: {
    type: Number,
    required: false,
  },
  profile_setup: {
    type: Boolean,
    default: false,
  },
  tokenVersion: {
    type: Number,
    default: 0,
  },
});

userSchema.pre("save", async function (next) {
  try {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.compare_password = async function (entered_password) {
  return await bcrypt.compare(entered_password, this.password);
};

userSchema.methods.generate_access_token = async function () {
  const jti = uuid();
  console.log("uuid", jti);
  const payload = {
    userId: this._id,
    tokenVersion: this.tokenVersion,
    type: "access",
  };
  const token = jwt.sign(payload, JWT_SECRET_KEY, {
    expiresIn: `${ACCESS_EXPIRY}`,
    jwtid: jti,
  });

  return { token, jti };
};
userSchema.methods.generate_refresh_token = function () {
  const jti = uuidv4();

  const payload = {
    userId: this._id,
    tokenVersion: this.tokenVersion,
    type: "refresh",
  };

  const token = jwt.sign(payload, JWT_REFRESH_SECRET_KEY, {
    expiresIn: REFRESH_EXPIRY,
    jwtid: jti,
  });

  return { token, jti };
};


const User= mongoose.model("User", userSchema);

module.exports=User