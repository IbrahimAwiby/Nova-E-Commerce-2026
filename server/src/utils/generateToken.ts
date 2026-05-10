import jwt from "jsonwebtoken";

export const generateAccessToken = (userId: string): string => {
  return jwt.sign(
    { userId },
    process.env.JWT_ACCESS_SECRET || "default-access-secret",
    {
      expiresIn: "45m",
    },
  );
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET || "default-refresh-secret",
    {
      expiresIn: "7d",
    },
  );
};
