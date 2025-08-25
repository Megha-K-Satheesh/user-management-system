const express = require('express');
const admin_route = express();

const adminController = require('../controller/adminController');
const config = require('../config/config');
const authL = require('../middleware/adminAuth')
const session = require('express-session');

const multer = require('multer');
const path = require('path');
const bodyParser = require('body-parser');
admin_route.use(bodyParser.json());
admin_route.use(bodyParser.urlencoded({extended:true}));

//admin_route.use(express.static('public'))
//multer
const storage = multer.diskStorage({
    destination:(req,file,cb)=>{
          cb(null,path.join(__dirname,'../public/userImages'))
    },
    filename:(req,file,cb)=>{
        const name = Date.now()+'-'+file.originalname;
        cb(null,name)
    }
})
const upload = multer({storage:storage})
//session
admin_route.use(session({
    secret:config.secretSession,
    resave:false,
    saveUninitialized:false

}));
//view engin
admin_route.set('view engine','ejs');
admin_route.set('views','./views/admin');


//admin login
admin_route.get('/',authL.is_logout,adminController.loginLoad)

admin_route.post('/',adminController.verifiLogin)

admin_route.get('/home',authL.is_login,adminController.adminHome);


//forget password
admin_route.get('/forget',authL.is_logout,adminController.forgetLoad)

admin_route.post('/forget',adminController.forgetVerify);

admin_route.get('/forget-password',authL.is_logout,adminController.forgetPasswordLoad)

admin_route.post('/forget-password',authL.is_logout,adminController.resetPassword);

//logout
admin_route.get('/logout',authL.is_login,adminController.logoutLoad);

//dashboard
admin_route.get('/dashboard',authL.is_login,adminController.adminDashboard)

//add new youser
admin_route.get('/new-user',authL.is_login,adminController.newUserLoad)

admin_route.post('/new-user',upload.single('image'),adminController.addUser)


//edit 
admin_route.get('/edit-user',authL.is_login,adminController.editUserLoad);

admin_route.post('/edit-user',adminController.updateUser);

//delete
admin_route.get('/delete-user',authL.is_login,adminController.deleteUser)

module.exports= admin_route;