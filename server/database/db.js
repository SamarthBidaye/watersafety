const mongoose=require("mongoose");

function connectDatabase(){
    const mongouri=process.env.MONGO_URI || "mongodb://127.0.0.1:27017/watersafety"
    return mongoose.connect(mongouri);
}

module.exports = {connectDatabase}