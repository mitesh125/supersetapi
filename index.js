var mongoose = require('mongoose');
mongoose.connect("mongodb://127.0.0.1:27017/nielsen_db")

const express = require('express');
var cors = require('cors')
const app = express();

const supersetRoute = require("./routes/supersetRoute");

app.use(cors())
app.use('/',supersetRoute)

app.listen(1234,function () {
  console.log('app is running');
})