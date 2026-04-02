const Responses=require("@constant/responses")
const responses=new Responses()

const globalErrorMiddleware=async(err,req,res,next)=>{
    const errMsg=err.message ?? "Internal Server Error"
    const status=err.status ?? 500
    return res.status(status).json(responses.server_error_response(errMsg))
}

module.exports=globalErrorMiddleware