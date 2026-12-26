import bcrypt from "bcrypt";
import database from "../database/db.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";

export const registerUser = async (input) => {
  const { name, email, password } = input ?? {};
  if (!name || !email || !password) {
    throw new ErrorHandler("Please provide all required fields.", 400);
  }

  const existingUser = await database.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new ErrorHandler("User already registered with this email.", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await database.query(
    "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *",
    [name, email, hashedPassword]
  );

  return result.rows[0];
};


export const loginUser = async (input) => {
  const { email, password } = input ?? {};
  if (!email || !password) {
    throw new ErrorHandler("Please provide email and password.", 400);
  }

  const result = await database.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  const user = result.rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ErrorHandler("Invalid email or password.", 401);
  }

  return user;
};


export const getCurrentUser = (user) => ({
  success: true,
  user,
});


export const logoutUser = () => ({
  success: true,
  message: "Logged out successfully.",
});
