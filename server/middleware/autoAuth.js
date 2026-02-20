const jwt = require('jsonwebtoken');
const config = require('../config/config');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Helper function to get users from JSON file
const getUsers = () => {
  try {
    const usersPath = path.join(__dirname, '../config/users.json');
    const usersData = fs.readFileSync(usersPath, 'utf8');
    return JSON.parse(usersData);
  } catch (error) {
    console.error('Error reading users file:', error);
    return [];
  }
};

// Auto authenticate as admin
exports.autoAuth = async (req, res, next) => {
  try {
    // Get admin user
    const users = getUsers();
    const adminUser = users.find(user => user.role === 'admin');
    
    if (!adminUser) {
      return res.status(500).json({ 
        success: false, 
        message: 'Admin user not found' 
      });
    }
    
    // Remove password from user object
    const { password, ...userWithoutPassword } = adminUser;
    
    // Format user for MongoDB compatibility
    req.user = {
      ...userWithoutPassword,
      _id: adminUser.id, // Ensure _id is set for MongoDB
      id: adminUser.id
    };
    
    // Add toString method for compatibility with MongoDB ObjectId
    req.user._id.toString = function() {
      return this;
    };
    
    next();
  } catch (error) {
    console.error('Auto auth error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Auto authentication failed' 
    });
  }
}; 