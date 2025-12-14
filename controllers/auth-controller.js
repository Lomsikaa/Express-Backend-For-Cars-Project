const bcrypt = require('bcryptjs');

const db = require('../config/database');
const { generateToken } = require('../middleware/auth');

// Register new user
const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const users = db.getUsers();
        
        // Check if user already exists
        const existingUser = users.find(user => user.email === email || user.username === username);
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            username,
            email,
            password: hashedPassword,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        db.saveUsers(users);

        // Generate JWT token
        const token = generateToken(newUser);

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Login user
const login = async (req, res) => {
    try{

    const {email, password} = req.body;

    const users = db.getUsers();

    const maybeUser = users.find(user => user.email === email);
    if(!maybeUser){
        return res.status(400).json({error: 'No User Found With This Email'});
    }

    const passwordCompare = await bcrypt.compare(password, maybeUser.password);

    if(!passwordCompare){
        return res.status(400).json({error: 'Password Wrong!'});
    }

    const token = generateToken(maybeUser);

    res.status(201).json({
            message: 'User Logged In successfully',
            token,
            user: {
                id: maybeUser.id,
                email: maybeUser.email
            }
        });

    }
    catch(error){
        console.error('Login Error', error)
        res.status(500).json({error: 'Server Error'});
    }
};

// Get user profile
const getProfile = (req, res) => {
    try {
        const users = db.getUsers();
        const user = users.find(u => u.id === req.user.userId);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            id: user.id,
            username: user.username,
            email: user.email,
            createdAt: user.createdAt
        });
    } catch (error) {
        console.error('Profile error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = {
    register,
    login,
    getProfile
}; 
