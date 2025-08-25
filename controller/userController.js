const User = require('../model/userModel');
const randorString = require('randomstring');
const config = require('../config/config')
//hash password fn
const bcrypt = require('bcrypt')
const securePassword = async(password)=>{
    try {
     const passwordHash = await bcrypt.hash(password,10);

     return passwordHash;

    } catch (error) {
      console.log(error.message);  
    }
}
//mail verification funtion
const nodemailer = require('nodemailer');
const sendVerifyMail = async(name,email,user_id)=>{
    try {
        const transport = nodemailer.createTransport({
            host:'smtp.gmail.com',
            port:587,
            secure:false,
            requireTLS:true,
            auth:{
                user:config.emailUser,
                pass:config.password
            }
        })

        const mailOptions = {
            from:'megha.k.satheesh1@gmail.com',
            to:email,
            subject:'for verificaion mail',
            html:`<p> hii ${name} , Please click here to <a href="http://localhost:3000/verify?id=${user_id}">verify</a>your mail.</p>`
        }
        transport.sendMail(mailOptions,(error,info)=>{
            if(error){
                console.log(error.message);
            }else{
                console.log("Email has been sent :- ",info.response)
            }
        })
    } catch (error) {
        console.log(error.message)
    }
}
// forget sendverify password
const sendResetPassMail = async (name, email, token) => {
  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      requireTLS: true,
      auth: {
        user: config.emailUser,
        pass: config.password
      }
    });
    const mailOptions = {
      from: config.emailUser,
      to: email,
      subject: 'For Reset password',
      html: '<p> Hii ' + name + ',Plese click here to <a href="http://127.0.0.1:3000/forget-password?token='+token+'">Reset</a> your password.</p>'
    }
    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log(error);
      } else {
        console.log("Email has been sent:-", info.response);
      }
    })
  } catch (error) {
    console.log(error.message);
  }
}



//register get
const loadRegister = async(req,res)=>{
    try {
        res.render('userRegistration')
    } catch (error) {
        console.log(error.message)
    }
}
//register post
const insertUser = async (req,res)=>{
    try {
       
        const spassword = await securePassword(req.body.password)
        
       const user = await new User({
        name:req.body.name,
        email:req.body.email,
        mobile:req.body.mobile,
        image:req.file.filename,
        password:spassword,
        is_admin:0
       }) 
       const userData = await user.save();

       if(userData){
        sendVerifyMail(req.body.name,req.body.email,userData._id);
        res.render('userRegistration',{message:"Your registration is successfull.Please verify mail. "})
       }else{
        res.render('userRegistration',{message:"Your registration is failed "})
       }
    } catch (error) {
        console.log(error.message)
    }
}
//mail verificaion

const verifyMail = async(req,res)=>{
    try {
      const updatedInfo=  await  User.updateOne(
        {_id:req.query.id},
        {$set:{is_verified:1}}
    );

      console.log(updatedInfo);
      res.render('email-verified');
    } catch (error) {
        console.log(error.message)
    }
}
//user login
const loginLoad = async(req,res)=>{
    try {
        res.render('userLogin')
    } catch (error) {
        console.log(error.message)
    }
}
const verifyLogin = async(req,res)=>{
    try {
        const email = req.body.email;
        const password = req.body.password;

        const userData = await User.findOne({email:email});
        if(userData){
             const passwordMatch = await bcrypt.compare(password,userData.password);

             if(passwordMatch){
                if(userData.is_verified ===0 ){

                    res.render('userLogin',{message:"pleace verify mail"})
                }else{
                   req.session.user_id = userData._id;
                   res.redirect('/home'); 
                }
                
             }else{
                res.render('userLogin',{message:"password is incorrect"})
             }
        }else{
            res.render('userLogin',{message:"Email and password is incorect"})
        }
    
    } catch (error) {
        console.log(error.message);
    }
}

const loadHome = async(req,res)=>{
    try {
        const userData = await User.findById({_id:req.session.user_id})
        res.render('UserHome',{user:userData})
    } catch (error) {
        console.log(error.message);
    }
}
const userLogout = async(req,res)=>{
    try {
        req.session.destroy();
        res.redirect('/');
    } catch (error) {
        console.log(error.message)
    }
}
//forget password
const forgetLoad = async (req, res) => {
  try {
    res.render('forget')
  } catch (error) {
    console.log(error)
  }
}

const forgetVerify = async (req, res) => {

  try {
    const email = req.body.email;
    const userData = await User.findOne({ email: email });

    if (userData) {
      if (userData.is_verified === 0) {
        res.render('forget', { message: "Please verify our mail" })

      }
      else {

        const randomstring = randorString.generate();

        const updatedData = await User.updateOne({ email: email },
           { $set: { token: randomstring } })

        sendResetPassMail(userData.name, userData.email, randomstring);

        res.render('forget', { message: "please check you mail to reset you password" });
      }

    } else {
      res.render('forget', { message: "User email is incorrect" });

    }
  } catch (error) {
    console.log(error.message)
  }
}


const forgetPasswordLoad = async (req, res) => {
  try {
    const token = req.query.token;
    console.log("Token from URL:", token);

    const tokenData = await User.findOne({ token: token });
    if (tokenData) {
         res.render('forget-password',{user_id:tokenData._id});
    } 
    else {
      res.render('404', { message: 'Token is invalid.' })
    }

  } catch (error) {
    console.log(error.message)
  }
}
const resetPassword = async (req,res)=>{
  try {
    const password  =  req.body.password;
    const user_id = req.body.user_id;
  const secure_password = await securePassword(password);

   const udupatedData = await User.findByIdAndUpdate({_id:user_id},{$set:{password:secure_password,token:''}})
   res.redirect('/')

  } catch (error) {
    console.log(error.message)
  }
}
//verificaion 
const verificationLoad = async(req,res)=>{
  try {
      res.render('verification')
  } catch (error) {
    console.log(error.message)
  }
}


const sentVerificationMail = async(req,res)=>{
  try {
    const email = req.body.email;
    const userData = await User.findOne({email:email});
    if(userData){
      sendVerifyMail(userData.name,userData.email,userData._id);
      res.render('verification',{message:"Check your mail to verify"})
    }else{
      res.render('verification',{message:"Please check your mail"})
    }

  } catch (error) {
    console.log(error.message)
  }
}
const editLoad = async(req,res)=>{
  try {
    const id = req.query.id;
    const userData = await User.findOne({_id:id});

    if(userData){
      res.render('edit',{user:userData})
    }else{
      res.redirect('/home')
    }

  } catch (error) {
    console.log(error.message)
  }
}
const updateProfile = async(req,res)=>{
    try {
      
    if(req.file){
   
      const updateData = await User.findByIdAndUpdate({_id:req.body.user_id},
          {$set:{
            image:req.file.filename,
                name:req.body.name,
                email:req.body.email,
                mobile:req.body.mobile
                 
              }})
    }else{
      const updateData = await User.findByIdAndUpdate({_id:req.body.user_id},
          {$set:{
            
                name:req.body.name,
                email:req.body.email,
                mobile:req.body.mobile
                 
              }});

    }
        res.redirect('/home');
    } catch (error) {
      console.log(error.message)
    }
}
module.exports={
    loadRegister,
    insertUser,
    verifyMail,
    loginLoad,
    verifyLogin,
    loadHome,
    userLogout,
   forgetLoad,
   forgetVerify,
   forgetPasswordLoad ,
 resetPassword ,
 verificationLoad,
 sentVerificationMail,
 editLoad,
 updateProfile
}