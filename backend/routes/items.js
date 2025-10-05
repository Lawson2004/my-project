const express = require('express');
const Item = require('../models/items');
const jwt = require('jsonwebtoken');
const router = express.Router();


const JWT_SECRET = process.env.JWT_SECRET || 'change_this_to_a_secret';

function optionalAuth(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth) return next();
    const token = auth.split(' ')[1];
    try {
        req.user = jwt.verify(token, JWT_SECRET);
    } catch (e) { /* ignore invalid token */ }
    next();
}

function requireAuth(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ error: 'no token' });
    const token = auth.split(' ')[1];
    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch (e) { return res.status(401).json({ error: 'invalid token' }); }
}

router.use(optionalAuth);

router.post('/', requireAuth, async(req, res, next) => {
    try {
        const { title, description } = req.body;
        if (!title) return res.status(400).json({ error: 'title required' });
        const item = await Item.create({ title, description, owner: req.user.sub });
        res.status(201).json(item);
    } catch (err) { next(err); }
});

module.exports = router;