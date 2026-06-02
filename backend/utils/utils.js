const mongoose = require('mongoose');
const errorLogModel = require('../models/errorlog.model');
const moment = require('moment-timezone');

const logError = async (apipath, error, createdby) => {

    const date = moment().tz('Asia/Kolkata').format('DD-MM-YYYY, hh:mm:ss A');

    const errorlogdata = await errorLogModel.create({
        apipath: apipath,
        error: error,
        createdby: createdby ? createdby : null,
        createdtimestamp: date
    })

}

module.exports = {
    logError,
};
