const is_login = async(req,res,next)=>{
    try {
        if(req.session.admin_id ){
        next()
    }else{
        res.redirect('/admin')
    }
    } catch (error) {
        console.log(error.message)
    }
}

const is_logout = async(req,res,next)=>{
   try {
     if(req.session.admin_id){
        res.redirect('/admin/home')
    }else{
        next();
    }
   } catch (error) {
    console.log(error.message)
   }


}

module.exports= {
    is_login,
    is_logout
}