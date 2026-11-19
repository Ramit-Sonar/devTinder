const express = require("express");
const User = require("../models/user.model.js");
const { validateSignupData } = require("../utils/validation.js");
const bcrypt = require("bcrypt");

const authRouter = express.Router();

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
};

authRouter.post("/signUp", async (req, res) => {
    try {
        const data = req.body;

        // Validate signup data
        validateSignupData(req);

        // Check whether the user already exists
        const existingUser = await User.findOne({
            emailId: data.emailId,
        });

        if (existingUser) {
            return res.status(409).send("User already exists");
        }

        // Create a new User document
        const user = new User(data);

        // Save user (password gets hashed through pre-save middleware)
        await user.save();

        // Generate JWT
        const token = user.getJWT();

        // Store JWT in HTTP-only cookie
        res.cookie("token", token, cookieOptions);

        return res.status(201).json({
            message: "Signup successful",
            data: user,
        });
    } catch (err) {
        return res.status(400).send("ERROR: " + err.message);
    }
});

authRouter.post("/login", async (req, res) => {
    try {
        const { emailId, password } = req.body;

        // Find user by email
        const user = await User.findOne({ emailId }).select("+password");

        if (!user) {
            return res.status(401).send("Invalid credentials!");
        }

        // Compare plain password with hashed password
        const isPasswordValid = await user.validatePassword(password);

        if (!isPasswordValid) {
            return res.status(401).send("Invalid credentials");
        }

        // Create JWT
        const token = user.getJWT();

        // Store JWT in HTTP-only cookie
        res.cookie("token", token, {
            ...cookieOptions
        });

        return res.status(200).json({
            message: "Login Successful",
            data: user
        });

    } catch (err) {
        return res.status(500).send("Something went wrong");
    }
});

authRouter.post("/logout", (req, res) => {
    res
        .cookie("token", null, {
            ...cookieOptions,
            expires: new Date(0)
        })
        .status(200).send("Logout successful");
})

module.exports = authRouter;