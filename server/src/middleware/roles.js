function requireRole(...roles){
  return (req,res,next)=>{
    if(!req.user) return res.status(401).json({ message: 'Auth needed' });
    const userRoles = req.user.roles || [];
    const ok = userRoles.some(r => roles.includes(r));
    if(!ok) return res.status(403).json({ message: 'No permission' });
    next();
  }
}

module.exports = { requireRole };
