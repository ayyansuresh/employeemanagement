const mongoose = require('mongoose');

const errorlogDetail = mongoose.Schema({
    apipath : { 
        type: String, 
        required: false 
    },
    error: { 
        type: String,
         required: false 
    },
    createdby: {
        type: String,
        required: false,
    },
    createdtimestamp: {
        type: Date,
        required: false,
    },
});
module.exports = mongoose.model('errorlog', errorlogDetail)