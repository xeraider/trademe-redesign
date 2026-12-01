import User from '../models/User.js';

const unauthorized = (res) => res.status(401).json({ error: 'You are not logged in.' });

const requireAuth = async (req, res, next) => {
  const userId = req.session?.userId;
  if (!userId) return unauthorized(res);

  try {
    const user = await User.findById(userId)
      .select('_id email')
      .lean();

    if (!user) return unauthorized(res);

    req.user = {
      id: user._id.toString(),
      email: user.email,
    };

    return next();
  } catch (error) {
    if (error.name === 'CastError' && error.path === '_id') {
      return unauthorized(res);
    }

    return next(error);
  }
};

export default requireAuth;
