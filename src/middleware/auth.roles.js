// this middleware function checks if the user has one of the allowed roles to access a specific route.
//  It takes an array of roles as an argument and returns a middleware function that checks the user's role against the allowed roles.
//  If the user is not authenticated or does not have the required role, 
// it responds with an appropriate error message.
const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    next();
  };
};

module.exports = allowRoles;