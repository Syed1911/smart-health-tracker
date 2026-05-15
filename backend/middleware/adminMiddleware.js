/**
 * Admin Middleware — ensures the user has admin role
 * Must be used AFTER authMiddleware so req.user is populated
 */
module.exports = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({
      message: "Access denied. Admins only.",
    });
  }
};
