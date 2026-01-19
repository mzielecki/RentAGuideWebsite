const jwt = require('jsonwebtoken');

function requireAuth(req,res,next){
  const h = req.headers.authorization || '';
  if(!h.startsWith('Bearer ')) return res.status(401).json({ message: 'No token' });
  try{
    const token = h.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  }catch(e){
    return res.status(401).json({ message: 'Bad token' });
  }
}

module.exports = { requireAuth };
