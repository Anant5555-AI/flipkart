const User = require('../models/User');
const jwt = require('jsonwebtoken');


exports.register = async (req, res, next) => {
  try {
    const { name, email, password, mobile, isAdmin, secretKey } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    let role = 'user';
    if (isAdmin) {
      if (secretKey === process.env.ADMIN_SECRET_KEY) {
        role = 'admin';
      } else {
        return res.status(400).json({ success: false, message: 'Invalid Admin Secret Key' });
      }
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      mobile,
      role
    });

    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      secure: process.env.NODE_ENV === 'production'
    });

    res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }, token//added token here so that session bearer exp na return kre
    });
  } catch (error) {
    next(error);
  }
};


exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Special Admin Login Logic
    if (email === 'anant@123') {
      if (password !== 'admin') {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
      // If matches, allow as admin
      // Ensure role is admin (optional safety)
    } else {
      // Normal User Logic
      // 1. Check password
      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      // 2. Prevent other admins from logging in
      if (user.role === 'admin' && email !== 'anant@123') {
        return res.status(403).json({ success: false, message: 'Unauthorized: Only designated admin can login' });
      }
    }

    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      secure: process.env.NODE_ENV === 'production'
    });

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }, token //added so that session bearer exp na return kre
    });
  } catch (error) {
    next(error);
  }
};


exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};


exports.logout = (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    data: {}
  });
};
