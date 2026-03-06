const validateCreateUser = (req,res,next) => {
    const {name, email , password} = req.body ;

    if (!name || !email || !password){
        return res.status(400).json({
            message : "Name, email and password are required" 
        });
    }

    if (password.length <6 ){
        return res.status(400).json({
            message: "Password should be at least 6 char"
        });
    }

    if (typeof name !== "string" || typeof email !== "string"){
        return res.status(400).json({
            message : "Invalid data type"
        });
    }

    if (!email.includes("@")){
        return res.status(400).json({
            message : "Invalid email format"
        });
    }

    next();
};

const validateUpdateUser = (req, res, next) => {
    const { name, email } = req.body;

    if (!name && !email) {
        return res.status(400).json({
            message: "At least one field (name or email) must be provided"
        });
    }

    if (name && typeof name !== "string") {
        return res.status(400).json({
            message: "Invalid name format"
        });
    }

    if (email) {
        if (typeof email !== "string" || !email.includes("@")) {
            return res.status(400).json({
                message: "Invalid email format"
            });
        }
    }

    next();
};


module.exports = {
    validateCreateUser,
    validateUpdateUser
}