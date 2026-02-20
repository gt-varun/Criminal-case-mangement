const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
const config = require('../config/config');

// Path to users JSON file
const usersFilePath = path.join(__dirname, '../config/users.json');

// Read users from JSON file
const getUsers = () => {
  try {
    const usersData = fs.readFileSync(usersFilePath, 'utf8');
    return JSON.parse(usersData);
  } catch (error) {
    console.error('Error reading users file:', error);
    return [];
  }
};

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, policeStation, badgeNumber } = req.body;

    // Check if user already exists
    const users = getUsers();
    const userExists = users.find(user => user.email === email);
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Check if badge number already exists
    const badgeExists = users.find(user => user.badgeNumber === badgeNumber);
    if (badgeExists) {
      return res.status(400).json({
        success: false,
        message: 'Badge number already registered'
      });
    }

    // Create user
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role,
      policeStation,
      badgeNumber
    };

    // Add user to JSON file
    const usersData = fs.readFileSync(usersFilePath, 'utf8');
    const usersArray = JSON.parse(usersData);
    usersArray.push(newUser);
    fs.writeFileSync(usersFilePath, JSON.stringify(usersArray));

    // Generate token
    const token = generateToken(newUser.id);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        policeStation: newUser.policeStation,
        badgeNumber: newUser.badgeNumber
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Get users from JSON file
    const users = getUsers();
    
    // Find user by email
    const user = users.find(user => user.email === email);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Check if password matches
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Generate token
    const token = generateToken(user.id);
    
    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        policeStation: user.policeStation,
        badgeNumber: user.badgeNumber
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    // Get users from JSON file
    const users = getUsers();
    
    // Find user by id
    const user = users.find(user => user.id === req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      user: {
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        policeStation: user.policeStation,
        badgeNumber: user.badgeNumber
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
}; 