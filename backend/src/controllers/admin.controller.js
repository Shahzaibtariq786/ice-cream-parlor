const mongoose = require("mongoose");

const orderModel = require("../models/order.model");

/* const getAllOrders = async (req, res) => {
  try {
    const allOrders = await orderModel.find().sort({ createdAt: -1 });
    if (!allOrders) {
      return res.status(404).json({
        message: "No orders exist",
      });
    }
    return res.status(200).json({
      message: "All orders fetched successfully",
      allOrders,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: `Server error: ${error}`,
    });
  }
}; */



const getAllOrders = async (req, res) => {
  try {
    // 1. Get pagination values
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      100
    );

    // 2. Get filter values
    const { status, search, from, to } = req.query;

    // 3. Create MongoDB filter
    const filter = {};

    // Status filter
    if (status) {
      filter.status = status;
    }

    // Customer name/email search
    if (search && search.trim()) {
      const searchText = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        {
          "orderPlacer.name": {
            $regex: searchText,
            $options: "i",
          },
        },
        {
          "orderPlacer.email": {
            $regex: searchText,
            $options: "i",
          },
        },
      ];
    }

    // Date filter
    if (from || to) {
      const dateFilter = {};

      if (from) {
        const startDate = new Date(`${from}T00:00:00.000Z`);

        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(from) ||
          Number.isNaN(startDate.getTime()) ||
          startDate.toISOString().slice(0, 10) !== from
        ) {
          return res.status(400).json({
            message: "Invalid starting date. Use YYYY-MM-DD format.",
          });
        }

        dateFilter.$gte = startDate;
      }

      if (to) {
        const endDate = new Date(`${to}T00:00:00.000Z`);

        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(to) ||
          Number.isNaN(endDate.getTime()) ||
          endDate.toISOString().slice(0, 10) !== to
        ) {
          return res.status(400).json({
            message: "Invalid ending date. Use YYYY-MM-DD format.",
          });
        }

        // Move to the beginning of the next day
        endDate.setUTCDate(endDate.getUTCDate() + 1);

        dateFilter.$lt = endDate;
      }

      // Validate date range
      if (
        dateFilter.$gte &&
        dateFilter.$lt &&
        dateFilter.$gte >= dateFilter.$lt
      ) {
        return res.status(400).json({
          message: "Starting date cannot be after the ending date.",
        });
      }

      filter.createdAt = dateFilter;
    }

    // 4. Calculate skip
    const skip = (page - 1) * limit;

    // 5. Retrieve filtered orders and count
    const [orders, totalOrders] = await Promise.all([
      orderModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      orderModel.countDocuments(filter),
    ]);

    // 6. Calculate total pages
    const totalPages = Math.ceil(totalOrders / limit);

    // 7. Send response
    return res.status(200).json({
      message: "Orders fetched successfully",

      pagination: {
        currentPage: page,
        limit,
        totalOrders,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },

      orders,
    });

  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      message: "Failed to fetch orders",
    });
  }
};



const getSingleOrder = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({
        message: "Customer ID is missing. Please make sure to add customer ID",
      });
    }
    const order = await orderModel.findOne({
      _id: id,
    });
    if (!order) {
      return res.status(404).json({
        message: "No such order found. Please add correct details",
      });
    }
    return res.status(200).json({
      message: "Order fetched successfully",
      order,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: `Server error ${error}`,
    });
  }
};


const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status: newStatus } = req.body;

    // 1. Validate the order ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    // 2. Validate the submitted status
    const allowedStatuses = [
      "pending",
      "confirmed",
      "preparing",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(newStatus)) {
      return res.status(400).json({
        message: "Invalid order status",
        allowedStatuses,
      });
    }

    // 3. Find the order status
    const currentOrder = await orderModel.findById(id).select("status");

    // 4. Check whether the order exists
    if (!currentOrder) {
      return res.status(404).json({
        message: "Order not found",
      });
    }
    const currentOrderStatus = currentOrder.status;
    if (
      (currentOrderStatus === "pending" && newStatus === "confirmed") ||
      (currentOrderStatus === "pending" && newStatus === "cancelled") ||
      (currentOrderStatus === "confirmed" && newStatus === "preparing")||
      (currentOrderStatus === "confirmed" && newStatus === "cancelled") ||
      (currentOrderStatus === "preparing" && newStatus === "out_for_delivery") ||
      (currentOrderStatus === "preparing" && newStatus === "cancelled") ||
      (currentOrderStatus === "out_for_delivery" && newStatus === "delivered")
    ) {
      const updatedOrder = await orderModel.findByIdAndUpdate(
        id,
        { status: newStatus },
        {
          new: true,
          runValidators: true,
        },
      );

      // 5. Send the updated order
      return res.status(200).json({
        message: "Order status updated successfully",
        order: updatedOrder,
      });
    } else {
      return res.status(400).json({
        message: `Cannot change order status from ${currentOrderStatus} to ${newStatus}`,
      });
    }
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      message: "Failed to update order status",
    });
  }
};

module.exports = { getAllOrders, getSingleOrder, updateOrderStatus };
