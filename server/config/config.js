module.exports = {
  port: process.env.PORT || 5000,
  mongoURI: process.env.MONGODB_URI || 'mongodb://localhost:27017/criminal-cases-db',
  jwtSecret: process.env.JWT_SECRET || 'YourSecretKey123',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d'
}; 