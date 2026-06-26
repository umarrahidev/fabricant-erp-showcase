// server/src/middlewares/role.middleware.js

export const ADMIN_ROLE_ID = 1;
export const STAFF_ROLE_ID = 2;

export const roleMiddleware = (roleIds) => {
  return (req, res, next) => {

    // console.log('User in roleMiddleware:', req.user); // Debug log
    // console.log('Allowed role IDs:', roleIds);
    // console.log('User role_id:', req.user?.role_id);
    
    // Check if user exists and has a role_id that matches one of the allowed roleIds
    if (!req.user || !roleIds.includes(req.user.role_id)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You do not have permission to perform this action.',
      });
    }
    next();
  };
};

export const requireAdmin = roleMiddleware([ADMIN_ROLE_ID]);
export const requireStaff = roleMiddleware([STAFF_ROLE_ID]);
export const requireAny = roleMiddleware([ADMIN_ROLE_ID, STAFF_ROLE_ID]);