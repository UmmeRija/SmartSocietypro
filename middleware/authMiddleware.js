const jwt = require('jsonwebtoken');
const User = require('../Models/User');

/**
 * @desc    Verify JWT token & attach user object to req.user
 */
const protect = async (req, res, next) => {
  let token;

  // Check Authorization header (Bearer TOKEN)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Token extract karein
      token = req.headers.authorization.split(' ')[1];

      // Token decode & verify karein
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Database se user fetch karein (password exclude karke)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User account not found. Authorization denied.'
        });
      }

      // Check karein account active hai ya deactivated
      if (!req.user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Your account is deactivated. Please contact society administration.'
        });
      }

      next(); // Proceed to next controller
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token invalid or expired'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided'
    });
  }
};

module.exports = { protect };