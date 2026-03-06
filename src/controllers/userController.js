const bcrypt = require("bcrypt");

const crypto = require("crypto");

const { signAccessToken, signRefreshToken } = require("../utils/tokenUtils");

const User = require("../models/User");

const RefreshToken = require("../models/RefreshToken");

const jwt = require("jsonwebtoken");

const asyncHandler = require("../middleware/asyncHandler");

const JWT_SECRET = process.env.JWT_SECRET;

const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

const hashToken = (token) =>{
    return crypto.createHash("sha256").update(token).digest("hex");
};

const getAllUsers = asyncHandler( async (req, res) => {
    const users = await User.find({}, { password: 0 }); // Exclude password field
    const safeUsers = users.map(user => ({
        id: user._id,
        name: user.name,
        email: user.email
    }));
    res.json(safeUsers);
}
);

const getCurrentUser = asyncHandler( async (req, res) => {
    const user = await User.findById(req.user.userId, {
        password: 0
    });

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    });
});


const createUser = asyncHandler( async(req,res) =>{
    const {name, email, password} = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password,10); 
    
    const isFirestUser = (await User.countDocuments()) === 0;

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: isFirestUser ? 'admin' : 'user'
    })
    

    res.status(201).json({
        message: "User Created successfully",
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});

const getUserById = asyncHandler( async (req,res) => {
    const userId = req.params.id;
    const user = await User.findById(userId, { password: 0 });

    if (!user){
        return res.status(404).json({
            message: "User not found"
        });
    }
    res.json({
        id : user._id,
        name : user.name,
        email : user.email 
    });

});

const updateUser = asyncHandler( async (req,res) => {
    const userId = req.params.id;
    const {name, email} = req.body;

    const user = await User.findById(userId);

    if (!user){
        return res.status(404).json({
            message: "User not found"
        });
    }

    user.name = name;
    if (email && email !== user.email) {
    const exists = await User.findOne({ email });
    if (exists) {
        return res.status(400).json({ message: "Email already in use" });
    }
}
    user.email = email;

    await user.save();

    res.json({
        message : "User updated successfully",
        user
    });
});

const deleteUser = asyncHandler( async (req,res) => {
    const userId = req.params.id;
    const user = await User.findByIdAndDelete(userId);

    if (!user){
        return res.status(404).json({
            message : "User not found"
        });
    }

    res.json({
        message : "User deleted successfully",
        user: user
    });
});

const loginUser = asyncHandler( async (req,res)=>{
    const { email, password } = req.body;

    const user = await User.findOne({ email }); 

    if (!user){
        return res.status(401).json({
            message: "Invalid Email or Password"
        });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch){
        return res.status(401).json({
            message : "Invalid Password"
        });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    // refreshTokens.set(refreshToken,  user.id);

    await RefreshToken.create({
        token: hashToken(refreshToken),
        user: user._id,
        expiresAt: new Date(Date.now() + 7*24*60*60*1000)
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    // const token = jwt.sign(
    //     {userId: user.id , email: user.email, role: user.role},

    //     process.env.JWT_SECRET,
    //     {expiresIn: "1h"}
    // );

    res.json({
        accessToken,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});


// const refreshAccessToken = (req, res) => {
//     const token = req.cookies.refreshToken;
//     if (!token) return res.status(401).json({ message: "Refresh token missing" });

//     if (!refreshTokens.has(token)) {
//         return res.status(401).json({ message: "Refresh token invalid" });
//     }

//     try {
//         const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
//         const user = users.find(u => u.id === payload.userId);

//         refreshTokens.delete(token); // rotate

//         const newRefreshToken = signRefreshToken(user);
//         refreshTokens.set(newRefreshToken, user.id);

//         res.cookie("refreshToken", newRefreshToken, {
//             httpOnly: true,
//             sameSite: "strict",
//             maxAge: 7 * 24 * 60 * 60 * 1000
//         });

//         const newAccessToken = signAccessToken(user);
//         res.json({ accessToken: newAccessToken });

//     } catch {
//         return res.status(401).json({ message: "Refresh token expired" });
//     }
// };

// const refreshAccessToken = asyncHandler( async (req, res) => {
//     const token = req.cookies.refreshToken;
//     if (!token) return res.status(401).json({ message: "Refresh token missing" });

//     const storedToken = await RefreshToken.findOne({ token: hashToken(token) }).populate("user");

//     if (!storedToken) return res.status(401).json({ message: "Invalid refresh token" });

//     if (storedToken.expiresAt < new Date()) {
//     await RefreshToken.deleteOne({ token: hashToken(token) });
//     return res.status(401).json({ message: "Refresh token expired" });
//     }

//     try {
//         jwt.verify(token, JWT_REFRESH_SECRET);

//         await RefreshToken.deleteOne({ token: hashToken(token) }); // rotate

//         const newRefreshToken = signRefreshToken(storedToken.user);
//         await RefreshToken.create({
//             token: hashToken(newRefreshToken),
//             user: storedToken.user._id,
//             expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
//         });

//         res.cookie("refreshToken", newRefreshToken, {
//             httpOnly: true,
//             sameSite: "strict",
//             maxAge: 7 * 24 * 60 * 60 * 1000
//         });

//         const newAccessToken = signAccessToken(storedToken.user);
//         res.json({ accessToken: newAccessToken,
//                 user: {
//                     id: storedToken.user._id,
//                     name: storedToken.user.name,
//                     email: storedToken.user.email,
//                     role: storedToken.user.role
//                 }
//         });
//     } catch (err) {
//         return res.status(401).json({ message: "Refresh token expired" });
//     }
// });

const refreshAccessToken = asyncHandler(async (req, res) => {
    const token = req.cookies.refreshToken;

    if (!token) {
        return res.status(401).json({ message: "Refresh token missing" });
    }

    try {
        const decoded = jwt.verify(token, JWT_REFRESH_SECRET);

        const storedToken = await RefreshToken.findOneAndDelete({
            token: hashToken(token)
        }).populate("user");

        if (!storedToken) {
            // possible reuse attack
            await RefreshToken.deleteMany({ user: decoded.userId });

            return res.status(403).json({
                message: "Refresh token reuse detected. Please login again."
            });
        }

        if (storedToken.expiresAt < new Date()) {
            return res.status(401).json({ message: "Refresh token expired" });
        }

        const newRefreshToken = signRefreshToken(storedToken.user);

        await RefreshToken.create({
            token: hashToken(newRefreshToken),
            user: storedToken.user._id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        const newAccessToken = signAccessToken(storedToken.user);

        res.json({
            accessToken: newAccessToken,
            user: {
                id: storedToken.user._id,
                name: storedToken.user.name,
                email: storedToken.user.email,
                role: storedToken.user.role
            }
        });

    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired refresh token" });
    }
});


const logout = asyncHandler( async (req, res) => {
    const token = req.cookies.refreshToken;
    if (token) await RefreshToken.deleteOne({ token: hashToken(token) });

    res.clearCookie("refreshToken", {
        httpOnly: true,
        sameSite: "strict"
    });    
    res.json({ message: "Logged out successfully" });
});


module.exports = {
    getAllUsers,
    createUser,
    getUserById,
    updateUser,
    deleteUser,
    loginUser,
    refreshAccessToken,
    logout,
    getCurrentUser
};
