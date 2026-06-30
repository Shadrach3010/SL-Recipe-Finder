import jwt from "jsonwebtoken";

export const auth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      throw new Error("Authentication required");
    }

    req.user = jwt.verify(token, process.env.JWT_SECRET);
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ message: "Please authenticate" });
  }
};

export const isAdmin = async (req, res, next) => {
  try {
    if (!req.user?.isAdmin) {
      throw new Error("Admin access required");
    }
    next();
  } catch (error) {
    res.status(403).json({ message: "Access denied" });
  }
};
