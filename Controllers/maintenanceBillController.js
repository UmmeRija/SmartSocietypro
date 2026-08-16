const MaintenanceBill = require("../Models/MaintenanceBill");
const Flat = require("../Models/Flat");
const mongoose = require("mongoose");


// =====================================================
// Create Maintenance Bill
// Admin Only
// =====================================================

const createMaintenanceBill = async (req, res) => {
    try {
        const {
            flat,
            billNumber,
            billingMonth,
            waterCharges,
            securityCharges,
            repairCharges,
            otherCharges,
            penalty,
            dueDate
        } = req.body;


        // Required fields
        if (!flat || !billNumber || !billingMonth || !dueDate) {
            return res.status(400).json({
                success: false,
                message: "Flat, bill number, billing month and due date are required"
            });
        }


        // Validate IDs
        if (!mongoose.Types.ObjectId.isValid(flat)) {
            return res.status(400).json({
                success: false,
                message: "Invalid flat ID"
            });
        }


        // Check flat
        const flatExists = await Flat.findById(flat);

        if (!flatExists) {
            return res.status(404).json({
                success: false,
                message: "Flat not found"
            });
        }


        // Check duplicate bill number
        const existingBill = await MaintenanceBill.findOne({
            billNumber: billNumber.trim()
        });

        if (existingBill) {
            return res.status(400).json({
                success: false,
                message: "Bill number already exists"
            });
        }


        // Check duplicate monthly bill
        const existingMonthlyBill = await MaintenanceBill.findOne({
            flat,
            billingMonth
        });

        if (existingMonthlyBill) {
            return res.status(400).json({
                success: false,
                message: "A maintenance bill already exists for this flat and billing month"
            });
        }


        // Charges
        const water = Number(waterCharges) || 0;
        const security = Number(securityCharges) || 0;
        const repair = Number(repairCharges) || 0;
        const other = Number(otherCharges) || 0;
        const penaltyAmount = Number(penalty) || 0;


        const subtotal =
            water +
            security +
            repair +
            other;


        const totalAmount =
            subtotal +
            penaltyAmount;


        const bill = await MaintenanceBill.create({
            flat,
            billNumber: billNumber.trim(),
            billingMonth,
            waterCharges: water,
            securityCharges: security,
            repairCharges: repair,
            otherCharges: other,
            subtotal,
            penalty: penaltyAmount,
            totalAmount,
            dueDate,
            generatedBy: req.user._id
        });


        const populatedBill = await MaintenanceBill.findById(bill._id)
            .populate("flat", "blockName flatNumber floor occupancyType")
            .populate("generatedBy", "name username email role");


        return res.status(201).json({
            success: true,
            message: "Maintenance bill created successfully",
            bill: populatedBill
        });

    } catch (error) {

        console.error("Create Maintenance Bill Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating maintenance bill",
            error: error.message
        });
    }
};


// =====================================================
// Get All Maintenance Bills
// Admin / Staff
// =====================================================

const getAllMaintenanceBills = async (req, res) => {
    try {

        const bills = await MaintenanceBill.find()
            .populate("flat", "blockName flatNumber floor occupancyType")
            .populate("generatedBy", "name username email role")
            .sort({ createdAt: -1 });


        return res.status(200).json({
            success: true,
            count: bills.length,
            bills
        });

    } catch (error) {

        console.error("Get All Maintenance Bills Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching maintenance bills",
            error: error.message
        });
    }
};


// =====================================================
// Get My Bills
// Resident Only
// =====================================================

const getMyMaintenanceBills = async (req, res) => {
    try {

        // Find resident's flat
        const flat = await Flat.findOne({
            residents: req.user._id
        });


        if (!flat) {
            return res.status(400).json({
                success: false,
                message: "You are not assigned to any flat"
            });
        }


        const bills = await MaintenanceBill.find({
            flat: flat._id
        })
            .populate("flat", "blockName flatNumber floor occupancyType")
            .populate("generatedBy", "name username role")
            .sort({ billingMonth: -1 });


        return res.status(200).json({
            success: true,
            count: bills.length,
            bills
        });

    } catch (error) {

        console.error("Get My Maintenance Bills Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching your bills",
            error: error.message
        });
    }
};


// =====================================================
// Get Single Maintenance Bill
// Admin / Staff / Resident
// =====================================================

const getMaintenanceBillById = async (req, res) => {
    try {

        const { id } = req.params;


        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance bill ID"
            });
        }


        const bill = await MaintenanceBill.findById(id)
            .populate("flat", "blockName flatNumber floor occupancyType")
            .populate("generatedBy", "name username email role");


        if (!bill) {
            return res.status(404).json({
                success: false,
                message: "Maintenance bill not found"
            });
        }


        // Resident can only view his own flat's bill
        if (req.user.role === "Resident") {

            const residentFlat = await Flat.findOne({
                residents: req.user._id
            });


            if (
                !residentFlat ||
                residentFlat._id.toString() !== bill.flat._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You are not allowed to view this bill"
                });
            }
        }


        return res.status(200).json({
            success: true,
            bill
        });

    } catch (error) {

        console.error("Get Maintenance Bill Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching maintenance bill",
            error: error.message
        });
    }
};


// =====================================================
// Update Payment Status
// Admin / Staff
// =====================================================

const updatePaymentStatus = async (req, res) => {
    try {

        const { paymentStatus } = req.body;


        const allowedStatuses = [
            "Pending",
            "Paid",
            "Overdue",
            "Partial"
        ];


        if (!allowedStatuses.includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
            });
        }


        const bill = await MaintenanceBill.findById(req.params.id);


        if (!bill) {
            return res.status(404).json({
                success: false,
                message: "Maintenance bill not found"
            });
        }


        bill.paymentStatus = paymentStatus;

        await bill.save();


        const updatedBill = await MaintenanceBill.findById(bill._id)
            .populate("flat", "blockName flatNumber floor occupancyType")
            .populate("generatedBy", "name username email role");


        return res.status(200).json({
            success: true,
            message: "Payment status updated successfully",
            bill: updatedBill
        });

    } catch (error) {

        console.error("Update Payment Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating payment status",
            error: error.message
        });
    }
};


// =====================================================
// Delete Maintenance Bill
// Admin Only
// =====================================================

const deleteMaintenanceBill = async (req, res) => {
    try {

        const bill = await MaintenanceBill.findById(req.params.id);


        if (!bill) {
            return res.status(404).json({
                success: false,
                message: "Maintenance bill not found"
            });
        }


        await MaintenanceBill.findByIdAndDelete(req.params.id);


        return res.status(200).json({
            success: true,
            message: "Maintenance bill deleted successfully"
        });

    } catch (error) {

        console.error("Delete Maintenance Bill Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting maintenance bill",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createMaintenanceBill,
    getAllMaintenanceBills,
    getMyMaintenanceBills,
    getMaintenanceBillById,
    updatePaymentStatus,
    deleteMaintenanceBill
};