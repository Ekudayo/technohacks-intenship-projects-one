import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import nodemailer from "nodemailer";


// user registration endpoint
export const registerUser = async (req, res) => {
  try {
    const { firstname, lastname, email, password, role } = req.body;
    const salt = await bcrypt.genSalt(10);
    // hashed password
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = new User({
      firstname,
      lastname,
      email,
      password: hashedPassword,
      role,
    });
    const user = await newUser.save({ email });
    if (user) return res.status(400).json({ error: "User already exists" });
    // console.log(user);
    const createdUser = await newUser.save();
    return res
      .status(201)
      .json({ message: "User registered successfully", createdUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// login endpoint
export const loginUser = async (req, res) => {
  try {
    const { email } = req.body;
    // check if user exists
    const user = await User.findOne({ email });
    if (!user) return res.json({ error: "User does not exist" });
    // console.log(user);

    // check if password is correct
    const checkIfPasswordCorrect = await bcrypt.compare(
      req.body.password,
      user.password
    );
    if (!checkIfPasswordCorrect)
      return res.json({ error: "Invalid credentials" });
    // generate token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET
    );
    // omit password from user object
    const { password, ...otherDetails } = user._doc;
    return res.status(200).json({
      message: `${user.firstname} logged in successfully`,
      token,
      user: otherDetails,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// forgot password endpoint
export const forgotPasswordWithLink = async (req, res) => {
  try {
    const { email } = req.body;
    // check if user exists
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ erro: "User does not exist" });
    // generate token
    await sendEmail({
      to: email,
      subject: "Password Reset",
      text: `You are receiving this because you (or someone else) have requested the reset of the password for your account.\n\n
  Please click on the following link, or paste this into your browser to complete the process:\n\n
  http://${req.headers.host}/reset/${user._id}\n\n
  If you did not request this, please ignore this email and your password will remain unchanged.\n`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// forgot password endpoint with OTP
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ erro: "User does not exist" });
    // generate OTP
    const otp = Date.now() + 10 * 60 * 1000; // 10 minutes from now
    await User.save();
    // send otp vai email
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    await transporter.sendEmail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset OTP",
      text: `Your OTP for password reset is ${otp}. It is valid for 10 minutes.`,
    });
    res.status(200).json({ message: "OTP sent successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// get all users endpoint
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json(users)({
      message: "Users fetched successfully",
      users,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// get single user endpoint
export const getSingleUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User fetched successfully", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// update user endpoint
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { firstname, lastname, email, password, role } = req.body;
    // check if user exists
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    // update User details
    user.firstname = firstname || user.firstname;
    user.lastname = lastname || user.lastname;
    user.email = email || user.email;
    user.role = role || user.role;
    // if password is provided, hash it
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }
    const updatedUser = await user.save();
    res
      .status(200)
      .json({ message: "User updated successfully", user: updatedUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// delete user endpoint
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    // check if user exists
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await User.findByIdAndDelete(id);
    res.status(200).json({ message: "User deleted successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
