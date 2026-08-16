/**
 * @desc    Restrict access based on user roles (Admin, Resident, Guard, Staff)
 * @param   {...String} roles - Allowed roles array e.g. ('Admin', 'Guard')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User authentication required before authorization check'
      });
    }

    // Check karein kya user ka role allowed roles list mein hai
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is forbidden from accessing this resource`
      });
    }

    next(); // Access allowed
  };
};

module.exports = { authorize }; 