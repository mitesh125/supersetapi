const supersetModel = require("../models/SuperData");
const csv = require("csvtojson");
const moment = require("moment-timezone");

// var SuperDataSchema = new mongoose.Schema({
//   // sr_no:{type:String},
//   work_item_identifier:{type:String},
//   parent_title:{type:String},
//   parent_title_language:{type:String},
//   child_title:{type:String},
//   child_title_language:{type:String},
//   allocated_dt:{type:Date},
//   assigned_employee_id:{type:Number},
//   username:{type:String},
//   email_address:{type:String},
//   priority_score:{type:Number},
//   priority_bucket_tag:{type:String},
//   remaining_work:{type:String},
//   completed_dt:{type:Date},
//   completion_state:{type:String},
//   transition_reason:{type:String},
//   });

function removeTimezoneOffset(data) {
  // console.log(data);
  return data.map((obj) => ({
    ...obj,
    allocated_dt: ConverttoUTC(obj.allocated_dt.slice(0, -6)), // Adjust for -5:30 offset
    completed_dt: ConverttoUTC(
      obj.completed_dt ? obj.completed_dt.slice(0, -6) : null
    ), // Handle missing completed_dt
    unique_id_identifier: [
      obj.work_item_identifier,
      obj.allocated_dt,
      obj.email_address,
      obj.completed_dt,
      obj.completion_state,
    ].join(""),
  }));
}

async function removeDuplicates(data, collection) {
  const existingIds = await collection.find(
    {},
    { unique_id_identifier: 1, _id: 0 }
  ); // Replace '_id' with your actual unique identifier
  const newIds = existingIds.map(function (obj) {
    return obj.unique_id_identifier;
  });
  // console.log(newIds.slice(0,5));
  return data.filter((item) => !newIds.includes(item.unique_id_identifier)); // Replace '_id' with your actual unique identifier
}

function ConverttoUTC(dateString) {
  if (!dateString) {
    return null; // Return null for missing completed_dt
  }
  // const date = dateString
  // const date = moment.tz(dateString, "utc");
  const istDate = dateString.clone().tz("Asia/Kolkata");
  // const istDate = date.clone().tz("Asia/Kolkata");
  // console.log(istDate);
  return istDate; // Remove timezone offset
}

// Function to create a UTC Date object from ISO 8601 string
function createUtcDate(data) {
  // return new Date(`${isoString}+00:00`); // This will create a UTC Date object
  return data.map((obj) => ({
    ...obj,
    allocated_dt: new Date(`${obj.allocated_dt}+00:00`), // Adjust for -5:30 offset
    completed_dt: obj.completed_dt ? new Date(`${obj.completed_dt}+00:00`) : null, // Handle missing completed_dt
    unique_id_identifier: [
      obj.work_item_identifier,
      obj.allocated_dt,
      obj.email_address,
      obj.completed_dt,
      obj.completion_state,
    ].join(""),
  }));
}

const importData = async (req, res) => {
  let results_msg = "";
  try {
    // let superData = []
    csv()
      .fromFile(req.file.path)
      .then(async (response) => {
        // let newResponse = await removeTimezoneOffset(response);
        let newResponse = await createUtcDate(response);
        // let newResponse
        // if (true) {
          // Replace with your actual function call
          // newResponse = await removeDuplicates(newResponse, supersetModel);
        // }
        // let newdata = response.map(item => {})
        const results = await supersetModel.insertMany(newResponse);
        if (results.length > 0) {
          results_msg = `Total ${results.length} unique ids are uploaded`;
        } else {
          results_msg = `Total ${
            response.length - results.length
          } ids are Duplicate and not uploaded`;
        }
        res.send({ status: 200, success: true, msg: results_msg });
      });
  } catch (error) {
    res.send({ status: 400, success: false, msg: error.message });
  }
};

const fetchData = async (req, res) => {
  const { completed_dt, sort, ...otherFilters } = req.query;
  const query = { ...otherFilters };
  if (completed_dt) {
    query.completed_dt = {
      $gte: completed_dt.gte,
      $lte: completed_dt.lte,
    };
  }

  // Exclude "Unallocated" completion_state data
  // query.completion_state = { $ne: "UNALLOCATED" };


  const sortOptions = sort ? JSON.parse(sort) : {}; // Parse sort options from query string
  console.log(query);
  try {
    const cursor = supersetModel
      .find(query)
      .collation({locale: 'en', strength:2})
      .select(["-_id","-unique_id_identifier","-__v","-child_title_language"])
      .sort(sortOptions)
      .then((ids) => res.json(ids))
      .catch((error) => res.json(error.message));
    // const data = await cursor.toArray();
   
  } catch (e) {
    console.error(e);
    res.status(500).send("Error fetching data");
  }
  // const startDate = new Date("2024-05-02");
  //   const endDate = new Date("2024-05-28");
  // supersetModel.find({completed_dt:{$gte:startDate,$lte:endDate}}).limit(10).then(ids => res.json(ids)).catch(error => res.json(error.message))
  // res.send({ status: 200, success: true, msg:"this fetch is working"});
};

module.exports = { importData, fetchData };
