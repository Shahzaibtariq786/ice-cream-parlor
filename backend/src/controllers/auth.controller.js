const userModel = require("../models/users.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const createUser = async (req, res) => {
  try {
    const { username, password, email, role = "user" } = req.body;
    const isUserAlreadyExist = await userModel.findOne({
      $or: [{ username }, { email }],
    });
    if (isUserAlreadyExist) {
      return res.status(401).json({
        message:
          "Can't create a new user. User Already Exist with these details",
      });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await userModel.create({
      username,
      email,
      password: hash,
      role,
    });
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
    );
    res.cookie("token", token);
    res.status(201).json({
      message: "User Created Successfully",
      user: {
        username: user.username,
        email: user.email,
        password: user.password,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: `Unauthorized ${error}` });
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
    res.cookie("token", token);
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

const logout = async(req, res)=>{
  res.clearCookie("token");
  res.status(200).json({
    success: true,
    message: "User Logged Out Successfully",
  })
}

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
