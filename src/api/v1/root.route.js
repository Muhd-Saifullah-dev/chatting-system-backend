const authRoute = require("./modules/auth/auth.route")


const rootRoute=require("express").Router()

rootRoute.use("/auth",authRoute)
module.exports=rootRoute