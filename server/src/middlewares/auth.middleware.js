const { User } = await import('../models/associations.model.js');
import jwt from 'jsonwebtoken';

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized. Token missing.',
      });
    }

    const token = authHeader.split(' ')[1];
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
    // Check user status in database to immediately revoke access if deactivated
    const dbUser = await User.findByPk(decoded.id, { attributes: ['status'] });
    
    if (!dbUser || !dbUser.status) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact admin.',
      });
    }

    // Inject user info into request
    req.user = {
      id: decoded.id,
      role_id: decoded.role_id,
      shop_id: decoded.shop_id
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized. Token expired.',
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Invalid token.',
    });
  }
};