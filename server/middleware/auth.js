const { Worker } = require("../models");


const WORKER_CODE = process.env.WORKER_CODE || "watersafety";


function isValidWorkerCode(req) {
  const code = req.header("x-worker-code");
  return Boolean(code && code === WORKER_CODE);
}


async function requireWorkerAuth(req, res, next) {
  if (isValidWorkerCode(req)) {
    return next();
  }


  const authHeader = req.header("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const workerId = authHeader.slice(7).trim();
    try {
      const worker = await Worker.findById(workerId);
      if (worker) {
        req.worker = worker;
        return next();
      }
    } catch (err) {
      return res.status(401).json({ message: "Worker login required" });
    }
  }


  return res.status(401).json({ message: "Worker login required" });
}


module.exports = {
  isValidWorkerCode,
  requireWorkerAuth
};
