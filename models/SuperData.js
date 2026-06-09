var mongoose = require("mongoose");

var SuperDataSchema = new mongoose.Schema({
  // sr_no:{type:String},
  work_item_identifier: { type: String },
  parent_title: { type: String },
  parent_title_language: { type: String },
  child_title: { type: String },
  child_title_language: { type: String },
  allocated_dt: { type: Date },
  assigned_employee_id: { type: Number },
  username: { type: String },
  email_address: { type: String },
  priority_score: { type: Number },
  priority_bucket_tag: { type: String },
  remaining_work: { type: String },
  completed_dt: { type: Date },
  completion_state: { type: String },
  transition_reason: { type: String },
  unique_id_identifier: { type: String },
  snoozed_days: { type: Number },
  program_id: { type: Number },
  original_air_date: { type: Date },
  original_air_time: { type: String },
  finale_date: { type: Date },
  call_sign_text: { type: String },
  uploadedBy: { type: String, default: "Mitesh.Chauhan" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("superset", SuperDataSchema);
