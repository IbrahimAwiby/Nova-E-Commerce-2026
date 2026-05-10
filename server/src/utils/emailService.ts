import nodemailer from "nodemailer";
import { config } from "../config/config";

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: false,
    auth: {
      user: config.SMTP_USER,
      pass: config.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

// Test email configuration
export const testEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log("✅ Email service is ready");
    return true;
  } catch (error) {
    console.error("❌ Email service error:", error);
    return false;
  }
};

// Send email function
export const sendEmail = async ({
  to,
  subject,
  html,
  from,
}: {
  to: string;
  subject: string;
  html: string;
  from?: string;
}) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: from || `"E-Commerce" <${config.SENDER_EMAIL}>`,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("❌ Error sending email:", error);
    throw error;
  }
};

// Welcome email
export const sendWelcomeEmail = async (email: string, name: string) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">Welcome to E-Commerce! 🎉</h1>
      </div>
      
      <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #333;">Dear ${name},</p>
        
        <p style="font-size: 16px; color: #333;">Thank you for registering with us! We're excited to have you on board.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #667eea; margin-top: 0;">What's Next?</h3>
          <ul style="color: #555; line-height: 1.8;">
            <li>Browse our product catalog</li>
            <li>Add items to your wishlist</li>
            <li>Place your first order</li>
          </ul>
        </div>
        
        <p style="font-size: 16px; color: #333;">
          Best regards,<br>
          <strong>E-Commerce Team</strong>
        </p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject: "Welcome to E-Commerce! 🎉", html });
};

// Contact confirmation email
export const sendContactConfirmationEmail = async (
  email: string,
  name: string,
  subject: string,
  message: string,
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #28a745; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">Message Received! 📨</h1>
      </div>
      
      <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #333;">Dear ${name},</p>
        
        <p style="font-size: 16px; color: #333;">We've received your message and will get back to you soon.</p>
        
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong> ${message}</p>
        </div>
        
        <p style="font-size: 16px; color: #333;">
          Best regards,<br>
          <strong>Support Team</strong>
        </p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject: "We received your message", html });
};

// Order confirmation email
export const sendOrderConfirmationEmail = async (
  email: string,
  name: string,
  orderId: string,
  totalAmount: number,
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">Order Confirmed! ✅</h1>
      </div>
      
      <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #333;">Dear ${name},</p>
        
        <p style="font-size: 16px; color: #333;">Your order has been placed successfully!</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #28a745; margin-top: 0;">Order Details</h3>
          <p><strong>Order ID:</strong> #${orderId}</p>
          <p><strong>Total Amount:</strong> $${totalAmount}</p>
        </div>
        
        <p style="font-size: 16px; color: #333;">
          Best regards,<br>
          <strong>E-Commerce Team</strong>
        </p>
      </div>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: `Order Confirmed - #${orderId}`,
    html,
  });
};

// Password reset email
export const sendPasswordResetEmail = async (
  email: string,
  name: string,
  resetToken: string,
) => {
  const resetUrl = `${config.FRONTEND_URL}/reset-password/${resetToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #dc3545 0%, #fd7e14 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">Password Reset 🔐</h1>
      </div>
      
      <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #333;">Dear ${name},</p>
        
        <p style="font-size: 16px; color: #333;">Click the button below to reset your password:</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-size: 16px;">
            Reset Password
          </a>
        </div>
        
        <p style="font-size: 14px; color: #666;">This link will expire in 1 hour.</p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject: "Password Reset Request", html });
};

// Verification email
export const sendVerificationEmail = async (
  email: string,
  name: string,
  verificationToken: string,
) => {
  const verificationUrl = `${config.FRONTEND_URL}/verify-email/${verificationToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">Verify Your Email ✉️</h1>
      </div>
      
      <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #333;">Dear ${name},</p>
        
        <p style="font-size: 16px; color: #333;">Thank you for registering! Please verify your email address by clicking the button below:</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" style="background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-size: 16px; display: inline-block;">
            Verify Email
          </a>
        </div>
        
        <p style="font-size: 14px; color: #666;">This link will expire in 24 hours.</p>
        
        <p style="font-size: 14px; color: #666;">If you didn't create an account, please ignore this email.</p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject: "Verify Your Email Address", html });
};

export default sendEmail;
