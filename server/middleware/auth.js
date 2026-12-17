const { worker } = require('cluster');
const crypto = require('crypto');
const { json } = require('stream/consumers');

const WORKER_CODE = process.env.WORKER_CODE || "SAFETY-LEAP"
const TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

function hashPassword(password){
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    return salt + ":" + hash;
}

function verifyPasswword(password, storedHash){
    const parts = String(storedHash || "").split(":");
    if (parts.length !== 2){
        return false;
    }
    const actualBuf = crypto.scryptSync(password, parts[0], 64);
    const expectedBuf = Buffer.from(parts[1], "hex");
    if ( actualBuf.length !== expectedBuf.length){
        return false;
    }
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function signToken(workerDoc){
    const payload = {
        id: String(workerDoc._id),
        name:workerDoc.name,
        email: workerDoc.email,
        exp: Date.now() + TOKEN_EXPIRY_MS
    };
    const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const signature = crypto.createHmac("sha256", WORKER_CODE).update(encoded).digest("base64url");
    return encoded + "." + signature;
}