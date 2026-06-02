const express = require('express');
var cors = require('cors');
const connectDb = require('./db');
require('dotenv').config();


const PORT = Number(process.env.PORT) || 8000;

const authRoutes = require('./controller/auth/auth.controller');
const employeeRoutes = require('./controller/employee/employee.controller');
const app = express();

app.use(cors());
app.use(express.json());     
app.use(express.urlencoded({ extended: true })); 

if (!process.env.JWT_SECRET && !process.env.SESSION_SECRET) {
        console.warn('JWT_SECRET is not set. Using a development fallback secret.');
}

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);

app.get('/',(req,res)=>{
    res.send('Welcome to the Employee Management API');
});


connectDb()
    .then(async()=>{
        console.log('db connection succeeded');
        app.listen(PORT, ()=>console.log(`Server started at ${PORT}`))

    })
    .catch(err => console.log(err))

