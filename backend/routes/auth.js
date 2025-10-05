const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_to_a_secret';

router.post('/signup', async(req, res, next) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'username and password required' });
        const existing = await User.findOne({ username });
        if (existing) return res.status(409).json({ error: 'username taken' });
        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({ username, passwordHash: hash });
        res.status(201).json({ id: user._id, username: user.username });
    } catch (err) { next(err); }
});

router.post('/login', async(req, res, next) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'username and password required' });
        const user = await User.findOne({ username });
        if (!user) return res.status(401).json({ error: 'invalid credentials' });
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return res.status(401).json({ error: 'invalid credentials' });
        const token = jwt.sign({ sub: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    } catch (err) { next(err); }
    res.json({ message: "Login route works!" });
});

module.exports = router;