import { Vendor } from "../models/associations.model.js";

// -------------------------------------
// Create Vendor
// -------------------------------------
export const createVendor = async (req, res) => {
  try {
    const { name, phone, address } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    const existingVendor = await Vendor.findOne({
      where: {
        phone: phone,
      },
    });

    if (existingVendor) {
      return res.status(400).json({
        success: false,
        message: "Vendor with this phone number already exists.",
      });
    }

    const vendor = await Vendor.create({
      name,
      phone,
      address,
      created_by: req.user.id,
      updated_by: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Vendor created successfully",
      vendor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create vendor",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Vendors
// -------------------------------------
export const getVendors = async (req, res) => {
  try {
    const vendors = await Vendor.findAll({
      order: [["name", "ASC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Vendors retrieved",
      vendors,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve vendors",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Vendor By ID
// -------------------------------------
export const getVendorById = async (req, res) => {
  try {
    const { id } = req.params;
    const vendor = await Vendor.findByPk(id);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor retrieved",
      vendor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve vendor",
      error: error.message,
    });
  }
};

// -------------------------------------
// Update Vendor
// -------------------------------------
export const updateVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, address } = req.body;

    const vendor = await Vendor.findByPk(id);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found",
      });
    }

    vendor.name = name || vendor.name;
    vendor.phone = phone !== undefined ? phone : vendor.phone;
    vendor.address = address !== undefined ? address : vendor.address;
    vendor.updated_by = req.user.id;

    await vendor.save();

    return res.status(200).json({
      success: true,
      message: "Vendor updated",
      vendor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update vendor",
      error: error.message,
    });
  }
};

// -------------------------------------
// Delete Vendor
// -------------------------------------
export const deleteVendor = async (req, res) => {
  try {
    const { id } = req.params;

    const vendor = await Vendor.findByPk(id);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found",
      });
    }

    await vendor.destroy();

    return res.status(200).json({
      success: true,
      message: "Vendor deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete vendor",
      error: error.message,
    });
  }
};
