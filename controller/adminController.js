const User = require('../model/userModel');
const bcrypt = require('bcrypt');
const randomstring = require('randomstring');
const config = require('../config/config')
const nodemailer = require('nodemailer')

const securePass = async(password)=>{
try {
     const passHash = await bcrypt.hash(password,10);
    return passHash;
} catch (error) {
    console.log(error.message)
}
}





const sendResetMail = async(name,email,token)=>{
     const transporter = nodemailer.createTransport({
     host:'smtp.gmail.com',
     auth:{
        user:config.emailUser,
        pass:config.password
     }
     });


     const mailOptions = {
        from:config.emailUser,
        to:email,
        subject:"Reset password",
        html:'<a href="http://localhost:3000/admin/forget-password?token='+token+'">Click here to Reset Password</a>'
     }

     transporter.sendMail(mailOptions,(err,info)=>{
          if(err){
            console.log(err)
          }else{
            console.log("Email Sent ",info.response)
          }
     })
}

const addUserMail = async(name,email,password,user_id)=>{
    const transporter = nodemailer.createTransport({
        host:"smtp.gmail.com",
        auth:{
            user:config.emailUser,
            pass:config.password
        }
    });
    const mailOptions = {
        from:config.emailUser,
        to:email,
        subject:"Adimin add user",
html: '<p> Hii ' + name + ',Plese click here to <a href="http://127.0.0.1:3000/verify?id='+ user_id +'">verify.</a></p> <br><br>  <b>Email:-</b>'+email+'<br><b>Password:- </b>'+password+''
    
    }

     transporter.sendMail(mailOptions,(err,info)=>{
        if(err){
            console.log(err);
        }else{
            console.log("Email sent",info.response);
        }
        }
     )
}


const loginLoad = async(req,res)=>{
    try {
        res.render('loginAdmin');
    } catch (error) {
        console.log(error.message);
    }
}
 
const verifiLogin = async(req,res)=>{
    const email = req.body.email;
    const  password = req.body.password;
    const adminData = await User.findOne({email:email});

    if(adminData){
          const passwordMatch = await bcrypt.compare(password,adminData.password) ;

          if(passwordMatch){
                if(adminData.is_admin === 0){
                    res.render('loginAdmin',{message:"email and password is incorret"})
                }else{
                    req.session.admin_id = adminData._id;
                    res.redirect('/admin/home')
                }

          }else{
            res.render('loginAdmin',{message:"incorect password"});
          }
    }else{
        res.render('loginAdmin',{message:"email is incorect"})
    }
}
const adminHome = async(req,res)=>{
    try {
        const adminData = await User.findOne({_id:req.session.admin_id});
        if(adminData){
            res.render('homeAdmin',{admin:adminData});

        }
    } catch (error) {
        console.log(error.message)
    }
}
const forgetLoad = async(req,res)=>{
    try {
       res.render('forget')
    } catch (error) {
        console.log(error.message)
    }
}
const forgetVerify =async(req,res)=>{
    try {
        const email = req.body.email;
        const adminData = await User.findOne({email:email});
        if(adminData){
            if(adminData.is_admin===0){
                res.render('forget',{message:"Email is inccorect"})
            }else{
               const randomString = randomstring.generate();
               const updateData = await User.updateOne({email:email},{$set:{token:randomString}})
               sendResetMail(adminData.name,adminData.email,randomString);
            res.render('forget',{message:"Please Check your mail to Reset password"})
            }
        }else{
            res.render('forget',{message:"email is inccorect"});
        }
    } catch (error) {
        console.log(error.message)
    }
}
const forgetPasswordLoad = async(req,res)=>{
    try {
        const token = req.query.token;
        console.log(token)
        const adminData = await User.findOne({token:token});
        if(adminData){
         res.render('forget-password',{user_id:adminData._id})
        }else{
            res.render('404',{message:"Invalid Link"})
        }
    } catch (error) {
        console.log(error.message);
    }
}

const resetPassword = async(req,res)=>{
    try {
        const password = req.body.password;
        const id= req.body.user_id;
        const securePassword  = await securePass(password);
        const adminData = await User.findByIdAndUpdate({_id:id},
            {$set:{password:securePassword,token:''}}
           );
           res.redirect('/admin')
    
    } catch (error) {
        console.log(error.message)
    }
}
const logoutLoad = async(req,res)=>{
    try {
        req.session.destroy();
        res.redirect('/admin')
    } catch (error) {
        console.log(error.message)
    }
}

const adminDashboard= async(req,res)=>{
    try {
        const userData = await User.find({is_admin:0});
        res.render('dashboard',{users:userData})
    } catch (error) {
        console.log(error.message)
    }
}

const newUserLoad = async(req,res)=>{
    try {
        res.render('new-user')
    } catch (error) {
        console.log(error.message)
    }
}

const addUser = async(req,res)=>{
    try {
        const name = req.body.name;
        const email = req.body.email;
        const mobile = req.body.mobile;
        const image = req.file.filename;
        const password = randomstring.generate(8);
        
        const securePassword = await securePass(password);
        
        const user = new User ({
            name:name,
            email:email,
            mobile:mobile,
           image:image,
         password:securePassword,
          is_admin:0

        })
        const userData = await user.save()
        if(userData){
             addUserMail(userData.name,userData.email,userData.password,userData._id)
             res.render('new-user',{message:"please check mail"})
        }else{
            res.render('new-user',{message:"somethi went wrong"})
        }
         


    } catch (error) {
        console.log(error.message);
    }
}

const editUserLoad = async(req,res)=>{
    try {
       
        const id = req.query.id;
    const userData = await User.findById({_id:id});
    if(userData){
        res.render('edit-user',{user:userData})
    }else{
        res.redirect('/admin/dashboard')
    }

    } catch (error) {
        console.log(error.message)
    }}

const updateUser = async(req,res)=>{
    try {
        const id= req.body.id;
    const updateData = await User.findByIdAndUpdate({_id:id},
        {$set:{
            name:req.body.name,
            email:req.body.email,
            mobile:req.body.mobile,
            is_verified:req.body.verify
        }});

        res.redirect('/admin/dashboard')
    } catch (error) {
        console.log(error.message)
    }
}

const deleteUser = async (req,res)=>{
    const id = req.query.id;
    await User.deleteOne({_id:id});
    res.redirect('/admin/dashboard');
    
}
module.exports= {
    loginLoad,
    verifiLogin,
    adminHome,
    forgetLoad,
    forgetVerify,
    forgetPasswordLoad,
    resetPassword,
    logoutLoad,
    adminDashboard,
    newUserLoad,
    addUser,
    editUserLoad,
    updateUser,
    deleteUser

}