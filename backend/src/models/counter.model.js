
const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
  },
  sequenceValue: {
    type: Number,
    required: true,
    default: 1009,
  },
});

module.exports = mongoose.model("Counter", counterSchema);
