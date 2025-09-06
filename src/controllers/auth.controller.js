import { handleGoogleLogin } from '../middlewares/auth.js';
import { ok } from '../utils/apiResponse.js';


export const googleLogin = async (req, res, next) => {
    try {
        const { idToken } = req.body;
        if (!idToken) return res.status(400).json({ success: false, message: 'idToken required', data: null, error: { code: 'IDTOKEN_REQUIRED' } });
        const { user, token } = await handleGoogleLogin(idToken);
        return ok(res, 'Login successful', { token, user: { id: user._id, email: user.email, name: user.name, avatar: user.avatar } });
    } catch (err) { next(err); }
};