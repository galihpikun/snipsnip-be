import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export const generateToken = (user, res) => {
    const payload = { id: user.id, email: user.email, username: user.username };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    })

    res.cookie("jwt", token, {
        httpOnly:true,
        sameSite: "strict",
        maxAge : (1000 * 60 * 60 * 24) * 7,
    });

    return token;
}