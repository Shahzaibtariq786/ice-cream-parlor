const userModel = require("../models/users.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const createUser = async (req, res) => {
  try {
    const { username, password, email } = req.body;

    // 1. Validate required fields
    if (!username || !password || !email) {
      return res.status(400).json({
        message: "Username, email and password are required.",
      });
    }

    // 2. Normalize user input
    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    // 3. Check whether username or email already exists
    const isUserAlreadyExist = await userModel.findOne({
      $or: [
        { username: normalizedUsername },
        { email: normalizedEmail },
      ],
    });

    if (isUserAlreadyExist) {
      return res.status(409).json({
        message: "A user with this username or email already exists.",
      });
    }

    // 4. Hash password using bcryptjs
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Create account with a fixed public registration role
    // Never accept the role from req.body.
    const user = await userModel.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
    });

    // 6. Generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET
    );

    // 7. Set secure authentication cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    // 8. Return user information without password
    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Registration error:", error);

    // Handle duplicate MongoDB unique-index errors
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Username or email already exists.",
      });
    }

    return res.status(500).json({
      message: "Something went wrong while creating your account.",
    });
  }
};


const loginUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = await userModel.findOne({
      $or: [{ username }, { email }],
    });
    if (!user) {
      return res
        .status(401)
        .json({
          message: "Invalid Credentials, provided details don't match any user",
        });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res
        .status(401)
        .json({
          message: "Invalid credentials, provided password is incorrect",
        });
    }
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
    );
    res.cookie("token", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
});

    res.status(200).json({
      message: "User Logged in successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    return res
      .status(401)
      .json({ message: "Unauthorized, provided details are not correct" });
  }
};

const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return res.status(200).json({
    success: true,
    message: "User logged out successfully.",
  });
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await userModel
      .findById(req.user.id)
      .select("-password");
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    res.status(200).json({
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = { createUser, loginUser, logout, getCurrentUser };
