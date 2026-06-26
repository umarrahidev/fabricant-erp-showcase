// server/src/config/mailer.js
import nodemailer from "nodemailer";

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// 🟢 Forgot Password Mailer
export const sendForgotPassword = async (email, code) => {
  try {
    const transporter = createTransporter();

    // Verify connection
    await transporter.verify();

    const info = await transporter.sendMail({
      from: `"Waqar Steel Fabrication" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Password Reset Code",
      text: `Your password reset code is: ${code}\n\nThis code will expire in 15 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Request</h2>
          <p>You requested to reset your password. Use the code below to complete the process:</p>
          <div style="background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
            ${code}
          </div>
          <p>This code will expire in <strong>15 minutes</strong>.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">Waqar Steel Fabrication</p>
        </div>
      `,
    });

    console.log(`✅ Reset code sent to ${email}: ${code} (Message ID: ${info.messageId})`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to send email to ${email}:`, error);
    throw new Error("Email sending failed");
  }
};

// 🟢 Welcome Mailer
export const sendWelcomeEmail = async (email, name) => {
  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"Waqar Steel Fabrication" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Welcome to Waqar Steel Fabrication",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome, ${name}!</h2>
          <p>Thank you for joining Waqar Steel Fabrication. You now have full access to our platform.</p>
          <p>You can now:</p>
          <ul>
            <li>Create and manage orders</li>
            <li>Track your fabrication progress</li>
            <li>Manage your customers</li>
            <li>View detailed reports</li>
          </ul>
          <p>If you have any questions, feel free to contact our support team.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">Waqar Steel Fabrication</p>
        </div>
      `,
    });

    console.log(`✅ Welcome email sent to ${email}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to send welcome email to ${email}:`, error);
    throw new Error("Welcome email sending failed");
  }
};

// 🟢 Order Confirmation Mailer
export const sendOrderConfirmation = async (email, orderDetails) => {
  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"Waqar Steel Fabrication" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Order #${orderDetails.orderNumber} Confirmed`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Order Confirmed!</h2>
          <p>Your order <strong>#${orderDetails.orderNumber}</strong> has been confirmed and is now being processed.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; margin: 20px 0;">
            <p><strong>Order Number:</strong> #${orderDetails.orderNumber}</p>
            <p><strong>Order Date:</strong> ${orderDetails.orderDate}</p>
            <p><strong>Total Amount:</strong> $${orderDetails.totalAmount}</p>
            <p><strong>Advance Amount:</strong> $${orderDetails.advanceAmount}</p>
            <p><strong>Remaining Amount:</strong> $${orderDetails.remainingAmount}</p>
          </div>

          <p>Our team will notify you once your order is ready for delivery.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">Waqar Steel Fabrication</p>
        </div>
      `,
    });

    console.log(`✅ Order confirmation email sent for order #${orderDetails.orderNumber}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to send order confirmation for order #${orderDetails.orderNumber}:`, error);
    throw new Error("Order confirmation email sending failed");
  }
};

// 🟢 Order Status Update Mailer
export const sendOrderStatusUpdate = async (email, orderDetails) => {
  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"Waqar Steel Fabrication" <${process.env.SMTP_USER}>`,
      to: email,
      subject: `Order #${orderDetails.orderNumber} Status Update`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Order Status Update</h2>
          <p>Your order <strong>#${orderDetails.orderNumber}</strong> has been updated.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; margin: 20px 0;">
            <p><strong>Order Number:</strong> #${orderDetails.orderNumber}</p>
            <p><strong>Current Status:</strong> ${orderDetails.status}</p>
            <p><strong>Last Updated:</strong> ${new Date().toLocaleString()}</p>
          </div>

          <p>We will notify you when your order is ready for delivery.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">Waqar Steel Fabrication</p>
        </div>
      `,
    });

    console.log(`✅ Order status update email sent for order #${orderDetails.orderNumber}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to send order status update for order #${orderDetails.orderNumber}:`, error);
    throw new Error("Order status update email sending failed");
  }
};

// 🟢 Payment Received Mailer
export const sendPaymentReceived = async (email, paymentDetails) => {
  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"Waqar Steel Fabrication" <${process.env.SMTP_USER}>`,
      to: email,
      subject: `Payment Received for Order #${paymentDetails.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Payment Received!</h2>
          <p>We have received your payment of <strong>$${paymentDetails.amount}</strong> for order <strong>#${paymentDetails.orderNumber}</strong>.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; margin: 20px 0;">
            <p><strong>Order Number:</strong> #${paymentDetails.orderNumber}</p>
            <p><strong>Payment Date:</strong> ${paymentDetails.paymentDate}</p>
            <p><strong>Payment Method:</strong> ${paymentDetails.paymentMethod}</p>
            <p><strong>Amount Received:</strong> $${paymentDetails.amount}</p>
            <p><strong>Remaining Balance:</strong> $${paymentDetails.remainingBalance}</p>
          </div>

          <p>Thank you for your business.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">Waqar Steel Fabrication</p>
        </div>
      `,
    });

    console.log(`✅ Payment received email sent for order #${paymentDetails.orderNumber}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to send payment received email for order #${paymentDetails.orderNumber}:`, error);
    throw new Error("Payment received email sending failed");
  }
};