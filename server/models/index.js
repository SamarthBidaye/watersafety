const mongoose=require("mongoose");

// Worker Form Fill Imputs and Checkboxes
const sourceSchema = new mongoose.Schema({
    name:{type:String,required:true},
    type:{type:String,required:true},
    village:{type:String,required:true},
    lat:{type:Number,required:true},
    lng:{type:Number,required:true},
    ph:{type:Number,default:null},
    tds:{type:Number,default:null},
    answers:{
        toilet:{type:Boolean,default:false},
        cracked:{type:Boolean,default:false},
        cloudy:{type:Boolean,default:false},
        stagnant:{type:Boolean,default:false},
        illness:{type:Boolean,default:false}
    },
    color:{type:String,default:"grey"},
    reasons:{type:[String], default:[]},
    visualSignatures:{type:[[Number]],default:[]},
    lastTestedAt:{type:Date,default:null}
})

// Report Schema 
const reportSchema = new mongoose.Schema({
    source:{type:mongoose.Schema.Types.ObjectId, ref: "Source",required:true},
    issue: {type: String, required: true},
    createdAt: {type: Date, default: Date.now}
})

// Worker Register
const workerSchema= new mongoose.Schema({
    name: {type: String, required: true , trim: true},
    email: {type : String, required: true, unique: true, trim: true,lowercase:true},
    password: {type: String, required : true},
    createdAt: {type: Date, default: Date.now}
})

const Source = mongoose.model("Source", sourceSchema);
const Report= mongoose.model("Report", reportSchema);
const Worker= mongoose.model("Worker", workerSchema);

module.exports = {Source, Report, Worker};