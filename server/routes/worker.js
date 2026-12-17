const express = require("express");
const {Worker} = require("../models")
const {isValidWorkerCode} = require("../middleware/auth");

const router = express.Router();

router.post("/worker-check", function (req,res){
    if (!isValidWorkerCode(req)){
        return res.status(401).json({message: "Invalid worker code"})
    }
    return res.json({ok: true});
});


router.post("/workers/register", async(req,res) => {
    try{
        const name = String(req.body.name || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");

        if(!name || !email || email.indexOf("@") === -1 || password.length < 4){
            return res.status(400).json({message: "Name, valid email, and password (4+ char required)"});
        }

        const existing = await Worker.findOne({email : email});
        if (existing){
            return res.status(400).json({message: "Email already registered"});
        }

        const workerDoc = await Worker.create({
            name: name,
            email: email,
            password: password
        });

        return res.status(201).json({
            token: String(workerDoc._id),
            worker:{
                id: workerDoc._id,
                name: workerDoc.name,
                email: workerDoc.email
            }
        });
    } catch (err) {
        return res.status(500).json({message: "failed to register worker"});
    }
});

router.post("/workers/login" , async function (req,res) {
    try{
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");

        if(!email || !password){
            return res.status(400).json({message: "Email and password are required"})
        }
        const workerDoc = await Worker.findOne({email: email});
        if(!workerDoc || workerDoc.password !== password){
            return res.status(401).json({message: "Invalid email or password"});
        }

        return res.json({
            token: String(workerDoc._id),
            worker:{
                id: workerDoc._id,
                name: workerDoc.name,
                email: workerDoc.email
            }
        });
    }catch(err){
        return res.status(500).json({message: "Failed to log in"});
    }
});

module.exports = router;