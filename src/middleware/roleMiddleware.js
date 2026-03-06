const restrictTo = (...allowedRoles) => {
    return (req,res,next) => {
        console.log("User role:", req.user.role);
         if(!allowedRoles.includes(req.user.role)){
            return res.status(403).json({
                message : "You do not have permission to perform this action"
            });
        }
        next();
    };
};

module.exports = restrictTo;