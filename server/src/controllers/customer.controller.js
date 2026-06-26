import { Customer } from "../models/associations.model.js";

// -------------------------------------
// Create Customer
// -------------------------------------
export const createCustomer = async (req, res) => {
  try {
    const { name, phone_number, address, city, notes } = req.body;

    if (!name || !phone_number) {
      return res.status(400).json({
        success: false,
        message: "Name and Phone Number are required.",
      });
    }

    // check if customer already exists with same phone number
    const existingCustomer = await Customer.findOne({ where: { phone_number } });
    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        message: "Customer already exists with this phone number",
      });
    }

    const customer = await Customer.create({
      name,
      phone_number,
      address,
      city,
      notes,
      created_by: req.user.id,
      updated_by: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Customer created",
      customer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create customer",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Customers
// -------------------------------------
export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.findAll({
      order: [["created_at", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Customers retrieved",
      customers,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve customers",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Customer
// -------------------------------------
export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await Customer.findByPk(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer retrieved",
      customer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve customer",
      error: error.message,
    });
  }
};

// -------------------------------------
// Update Customer
// -------------------------------------
export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await Customer.findByPk(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }
    
    const updateData = { ...req.body, updated_by: req.user.id };
    await customer.update(updateData);

    return res.status(200).json({
      success: true,
      message: "Customer updated",
      customer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update customer",
      error: error.message,
    });
  }
};

// -------------------------------------
// Delete Customer
// -------------------------------------
export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await Customer.findByPk(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    await customer.destroy();

    return res.status(200).json({
      success: true,
      message: "Customer deleted",
      //  {} // Empty data object as per previous pattern when no specific data is returned
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete customer",
      error: error.message,
    });
  }
};
