module.exports = (fn) =>{
    return (req,res,next)=>{
        fn(req,res,next).catch(next);
    };
};  
//.catch() block will capture that error.