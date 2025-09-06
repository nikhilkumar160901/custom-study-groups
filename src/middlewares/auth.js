import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { config } from '../config/env.js';
import User from '../models/User.js';


const googleClient = new OAuth2Client(config.googleClientId);


export const verifyJwt = (req, res, next) => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, message: 'Unauthorized', data: null, error: { code: 'NO_TOKEN' } });
    try {
        const payload = jwt.verify(token, config.jwtSecret);
        req.user = payload;
        next();
    } catch (e) {
        return res.status(401).json({ success: false, message: 'Invalid token', data: null, error: { code: 'INVALID_TOKEN' } });
    }
};

export const handleGoogleLogin = async (idToken) => {
    console.log(idToken, "hhhhh")
    const ticket = await googleClient.verifyIdToken({ idToken, audience: config.googleClientId });
    console.log(ticket, "ttttt")
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture: avatar } = payload;
    let user = await User.findOne({ googleId });
    if (!user) {
        user = await User.create({ googleId, email, name, avatar });
    }
    const token = jwt.sign({ id: user._id.toString(), email: user.email, name: user.name }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
    return { user, token };
};