const Redis =require("ioredis")
const { REDIS_HOST, REDIS_PASSWORD, REDIS_PORT } = require("./env.config")

const client=new Redis({
  host:REDIS_HOST,
  password:REDIS_PASSWORD,
  port:REDIS_PORT
})


client.on("connect",()=>{
  console.log("Redis connected")
})
client.on("error",(err)=>{
  console.error("Redis error:", err);
})

module.exports=client