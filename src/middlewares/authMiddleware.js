import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export function jwtMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({
      message: "Token tidak ditemukan, akses ditolak",
    });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET, (error, decodedPayload) => {
    if (error) {
      return res.status(401).json({
        message: "Token tidak valid, akses ditolak",
      });
    }
    req.user = decodedPayload;
    next();
  });
}


