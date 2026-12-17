const mongoose=require("mongoose");

function connectDatabase(){
    const mongouri=process.env.MONGO_URI
    return mongoose.connect(mongouri);
}

module.exports = {connectDatabase}