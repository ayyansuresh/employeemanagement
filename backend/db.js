const mongoose = require('mongoose');
require('dotenv').config();

const dbUri = process.env.MONGODB_URI;   


const dbOptions = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 60000,
    socketTimeoutMS: 60000,
    connectTimeoutMS: 60000,
};
module.exports = () => {
    if (!dbUri) {
        throw new Error('MONGODB_URI is not configured in environment variables.');
    }

    return mongoose.connect(dbUri, dbOptions);
};

