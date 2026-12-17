require("dotenv").config();
const express=require("express");
const cors=require("cors");
const {connectDatabase}=require("./database/db");
const workerRoutes = require("./routes/worker");
const sourceRoutes = require("./routes/sources");
const reportRoutes = require("./routes/reports");
const app = express();
app.use(cors())
app.use(express.json())


// API ENDPOINTS

app.use("/api", workerRoutes);
app.use("/api", sourceRoutes);
app.use("/api", reportRoutes);


const PORT= process.env.PORT || 8765

connectDatabase().then(function () {
    app.listen(PORT , function (){
        console.log("Server Running on PORT :" + PORT)
    })
}).catch(function (err){
    console.log("Mongo Connection Error", err.message);
});