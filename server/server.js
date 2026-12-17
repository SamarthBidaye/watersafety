require("dotenv").config();
const express=require("express");
const cors=require("cors");
const {connectDatabase}=require("./database/db");
const workerRoutes = require("./routes")
const app = express();
app.use(cors())
app.use(express.json())


// API ENDPOINTS

app.get("/test",(req,res)=>{
    res.status(200).json({message: " Water safety API Working"})
})


const PORT= process.env.PORT || 8765

connectDatabase().then(function () {
    app.listen(PORT , function (){
        console.log("Server Running on PORT :" + PORT)
    })
}).catch(function (err){
    console.log("Mongo Connection Error", err.message);
});