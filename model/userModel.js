const mongoose = require('mongoose');
const userSchema = mongoose.Schema({
    name:{
         type : String,
         require:true
    },
    email:{
        type : String,
        require:true
    },

    mobile:{
        type : Number,
        require:true
    },
    image:{
        type:String,
        require:true
    },
    password:{
         type : String,
         require:true
    },
    is_admin:{
        type:Number,
        require:true
    },
    is_verified:{
        type:Number,
        default:0
    },
    token:{
        type:String,
        default:''
    }

})

module.exports= mongoose.model('User',userSchema);