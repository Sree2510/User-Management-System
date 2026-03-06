const ownerOrAdmin = (req, res, next) => {
    const loggedInUser = req.user.userId.toString();
    const requestedUserId = req.params.id.toString();
    if (req.user.role === 'admin' || loggedInUser === requestedUserId) {
        return next();
    }
    return res.status(403).json({ 
        message: 'Access denied. Only the owner or an admin can perform this action.' });
};

module.exports = ownerOrAdmin;