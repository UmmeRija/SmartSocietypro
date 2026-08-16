const Payment = require("../Models/Payment");
const MaintenanceBill = require("../Models/MaintenanceBill");
const Flat = require("../Models/Flat");
const mongoose = require("mongoose");


// =====================================================
// Create Payment
// Resident Only
// =====================================================

const createPayment = async (req, res) => {
    try {
        const {
            bill,
            amount,
            paymentMethod,
            transactionId
        } = req.body;


        if (!bill || !amount || !transactionId) {
            return res.status(400).json({
                success: false,
                message: "Bill, amount and transaction ID are required"
            });
        }


        // Validate bill ID
        if (!mongoose.Types.ObjectId.isValid(bill)) {
            return res.status(400).json({
                success: false,
                message: "Invalid bill ID"
            });
        }


        // Find bill
        const billExists = await MaintenanceBill.findById(bill);

        if (!billExists) {
            return res.status(404).json({
                success: false,
                message: "Maintenance bill not found"
            });
        }


        // Find resident's flat
        const residentFlat = await Flat.findOne({
            residents: req.user._id
        });


        if (!residentFlat) {
            return res.status(400).json({
                success: false,
                message: "You are not assigned to any flat"
            });
        }


        // Make sure bill belongs to resident's flat
        if (
            residentFlat._id.toString() !==
            billExists.flat.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to pay this bill"
            });
        }


        // Validate amount
        const paymentAmount = Number(amount);

        if (paymentAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Payment amount must be greater than zero"
            });
        }


        if (paymentAmount > billExists.totalAmount) {
            return res.status(400).json({
                success: false,
                message: "Payment amount cannot exceed bill amount"
            });
        }


        // Check transaction ID
        const existingTransaction = await Payment.findOne({
            transactionId: transactionId.trim()
        });


        if (existingTransaction) {
            return res.status(400).json({
                success: false,
                message: "Transaction ID already exists"
            });
        }


        // Check whether already paid
        if (billExists.paymentStatus === "Paid") {
            return res.status(400).json({
                success: false,
                message: "This bill has already been paid"
            });
        }


        const payment = await Payment.create({
            bill: billExists._id,
            flat: residentFlat._id,
            resident: req.user._id,
            amount: paymentAmount,
            paymentMethod: paymentMethod || "Simulated Gateway",
            transactionId: transactionId.trim(),
            paymentStatus: "Success",
            paidAt: new Date()
        });


        // Update bill payment status
        if (paymentAmount >= billExists.totalAmount) {
            billExists.paymentStatus = "Paid";
        } else {
            billExists.paymentStatus = "Partial";
        }


        await billExists.save();


        const populatedPayment = await Payment.findById(payment._id)
            .populate("bill")
            .populate("flat", "blockName flatNumber floor")
            .populate("resident", "name username email");


        return res.status(201).json({
            success: true,
            message: "Payment completed successfully",
            payment: populatedPayment
        });

    } catch (error) {

        console.error("Create Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while processing payment",
            error: error.message
        });
    }
};


// =====================================================
// Get My Payments
// Resident Only
// =====================================================

const getMyPayments = async (req, res) => {
    try {

        const payments = await Payment.find({
            resident: req.user._id
        })
            .populate("bill")
            .populate("flat", "blockName flatNumber floor")
            .sort({ paidAt: -1 });


        return res.status(200).json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {

        console.error("Get My Payments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching payments",
            error: error.message
        });
    }
};


// =====================================================
// Get All Payments
// Admin / Staff
// =====================================================

const getAllPayments = async (req, res) => {
    try {

        const payments = await Payment.find()
            .populate("bill")
            .populate("flat", "blockName flatNumber floor")
            .populate("resident", "name username email role")
            .sort({ createdAt: -1 });


        return res.status(200).json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {

        console.error("Get All Payments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching payments",
            error: error.message
        });
    }
};


// =====================================================
// Get Payment By ID
// Admin / Staff / Payment Owner
// =====================================================

const getPaymentById = async (req, res) => {
    try {

        const { id } = req.params;


        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment ID"
            });
        }


        const payment = await Payment.findById(id)
            .populate("bill")
            .populate("flat", "blockName flatNumber floor")
            .populate("resident", "name username email role");


        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }


        // Resident can only view own payment
        if (
            req.user.role === "Resident" &&
            payment.resident._id.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view this payment"
            });
        }


        return res.status(200).json({
            success: true,
            payment
        });

    } catch (error) {

        console.error("Get Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching payment",
            error: error.message
        });
    }
};


// =====================================================
// Get Payments By Bill
// Admin / Staff / Resident
// =====================================================

const getPaymentsByBill = async (req, res) => {
    try {

        const { billId } = req.params;


        if (!mongoose.Types.ObjectId.isValid(billId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid bill ID"
            });
        }


        const bill = await MaintenanceBill.findById(billId);


        if (!bill) {
            return res.status(404).json({
                success: false,
                message: "Maintenance bill not found"
            });
        }


        // Resident can only access own bill
        if (req.user.role === "Resident") {

            const residentFlat = await Flat.findOne({
                residents: req.user._id
            });


            if (
                !residentFlat ||
                residentFlat._id.toString() !== bill.flat.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You are not allowed to view these payments"
                });
            }
        }


        const payments = await Payment.find({
            bill: billId
        })
            .populate("flat", "blockName flatNumber floor")
            .populate("resident", "name username email role")
            .sort({ createdAt: -1 });


        return res.status(200).json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {

        console.error("Get Payments By Bill Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching bill payments",
            error: error.message
        });
    }
};


// =====================================================
// Delete Payment
// Admin Only
// =====================================================

const deletePayment = async (req, res) => {
    try {

        const { id } = req.params;


        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment ID"
            });
        }


        const payment = await Payment.findById(id);


        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }


        await Payment.findByIdAndDelete(id);


        // Recalculate bill payment status
        const bill = await MaintenanceBill.findById(payment.bill);


        if (bill) {

            const remainingPayments = await Payment.find({
                bill: bill._id,
                paymentStatus: "Success"
            });


            const totalPaid = remainingPayments.reduce(
                (sum, item) => sum + item.amount,
                0
            );


            if (totalPaid >= bill.totalAmount) {
                bill.paymentStatus = "Paid";
            } else if (totalPaid > 0) {
                bill.paymentStatus = "Partial";
            } else {
                bill.paymentStatus = "Pending";
            }


            await bill.save();
        }


        return res.status(200).json({
            success: true,
            message: "Payment deleted successfully"
        });

    } catch (error) {

        console.error("Delete Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting payment",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createPayment,
    getMyPayments,
    getAllPayments,
    getPaymentById,
    getPaymentsByBill,
    deletePayment
};