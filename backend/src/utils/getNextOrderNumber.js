
const Counter = require("../models/counter.model");

const getNextOrderNumber = async () => {
  const counter = await Counter.findOneAndUpdate(
    { _id: "orderNumber" },
    [
      {
        $set: {
          sequenceValue: {
            $add: [
              { $ifNull: ["$sequenceValue", 1009] },
              1,
            ],
          },
        },
      },
    ],
    {
      new: true,
      upsert: true,
      updatePipeline: true,
    }
  );

  return counter.sequenceValue;
};

module.exports = getNextOrderNumber;
