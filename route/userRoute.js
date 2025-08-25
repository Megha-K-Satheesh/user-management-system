const express = require('express');
const user_route = express();
const userController = require('../controller/userController');
const config = require('../config/config');
const auth = require('../middleware/userAuth')

user_route.set('view engine','ejs');
user_route.set('views','./views/user');

//session
const session = require('express-session');
const nocache = require('nocache');

user_route.use(nocache());
user_route.use(session(
    {
     secret:config.secretSession,
     resave:false,
     saveUninitialized:true,
     cookie:{maxAge:60000*60}
    }
))



//bodyParser

const bodyparser = require('body-parser');
user_route.use(bodyparser.json());
user_route.use(bodyparser.urlencoded({extended:true}))

//multer
const path = require('path')
const multer = require('multer');

const storage = multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null,path.join(__dirname,'../public/userImages'))
    },
    filename:(req,file,cb)=>{
        const name = Date.now() +'-'+ file.originalname;
        cb(null,name);
    }
})
const upload = multer({storage:storage});

user_route.use(express.static('public'));


//routers
//register
user_route.get('/register',auth.isLogout,userController.loadRegister);
user_route.post('/register',upload.single('image'),userController.insertUser);

//mail verify
user_route.get('/verify',userController.verifyMail);

//login user
user_route.get('/login',auth.isLogout,userController.loginLoad);
user_route.get('/',auth.isLogout,userController.loginLoad);
user_route.post('/login',userController.verifyLogin);
user_route.get('/home',auth.isLogin,userController.loadHome);

//logout
user_route.get('/logout',auth.isLogin,userController.userLogout)

//forget password
user_route.get('/forget',auth.isLogout,userController.forgetLoad)
user_route.post('/forget',auth.isLogout,userController.forgetVerify)
user_route.get('/forget-password',auth.isLogout,userController.forgetPasswordLoad )
user_route.post('/forget-password',userController.resetPassword)

//verificaion
user_route.get('/verification',auth.isLogin,userController.verificationLoad)
user_route.post('/verification',userController.sentVerificationMail)
//edit
user_route.get('/edit',auth.isLogin,userController.editLoad);
user_route.post('/edit',upload.single('image'),userController.updateProfile);


module.exports= user_route;





