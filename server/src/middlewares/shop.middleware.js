// server/src/middlewares/shop.middleware.js

/**
 * Middleware to establish shop filtering and body injection based on Role
 * Must be used AFTER authMiddleware
 */
export const attachShopFilter = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Unauthorized. User context missing.' });
  }

  // Admin = role 1, Staff = role 2
  if (req.user.role_id === 1) {
    // Admin can see everything or filter by shop_id if provided via query
    req.shopFilter = req.query.shop_id ? { shop_id: req.query.shop_id } : {};
    
    // For POST/PUT requests, admin can assign any shop_id or it could be null for global items (if allowed)
    // We do not override req.body.shop_id for admins, unless they don't provide one and we want to fall back to their own.
    // If Admin wants to create a record in a specific shop, they must provide shop_id in body.
    req.bodyShopId = req.body.shop_id || req.user.shop_id;
  } else if (req.user.role_id === 2) {
    if (!req.user.shop_id) {
        return res.status(403).json({ success: false, message: 'Forbidden. Staff must belong to a shop.' });
    }
    // Staff can ONLY access their own shop
    req.shopFilter = { shop_id: req.user.shop_id };
    
    // Force records created by staff to belong to their shop
    req.body.shop_id = req.user.shop_id;
    req.bodyShopId = req.user.shop_id;
  } else {
    // Unknown role
    return res.status(403).json({ success: false, message: 'Forbidden. Unknown role.' });
  }

  next();
};
