import { Request, Response } from "express";
import Contact from "../models/Contact";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import { AppError } from "../middlewares/errorHandler";
import { sendEmail, sendContactConfirmationEmail } from "../utils/emailService";
import { config } from "../config/config";

// @desc    Submit contact form (Public)
// @route   POST /api/v1/contact
// @access  Public
export const submitContact = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, email, phone, subject, message } = req.body;

    const contactData: any = {
      name,
      email,
      subject,
      message,
    };

    if (phone) {
      contactData.phone = phone;
    }

    if (req.user) {
      contactData.user = req.user._id;
    }

    const contact = await Contact.create(contactData);

    // Send confirmation email to user (don't wait - fire and forget)
    sendContactConfirmationEmail(email, name, subject, message)
      .then(() => console.log("✅ Contact confirmation email sent to:", email))
      .catch((err) =>
        console.error("❌ Error sending confirmation:", err.message),
      );

    // Send notification to admin (don't wait - fire and forget)
    sendEmail({
      to: config.SENDER_EMAIL,
      subject: `📬 New Contact: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #dc3545; padding: 20px; border-radius: 10px 10px 0 0;">
            <h2 style="color: white; margin: 0;">New Contact Message</h2>
          </div>
          <div style="background: #f8f9fa; padding: 20px; border: 1px solid #dee2e6; border-radius: 0 0 10px 10px;">
            <p><strong>👤 Name:</strong> ${name}</p>
            <p><strong>📧 Email:</strong> ${email}</p>
            ${phone ? `<p><strong>📞 Phone:</strong> ${phone}</p>` : ""}
            <p><strong>📝 Subject:</strong> ${subject}</p>
            <p><strong>💬 Message:</strong></p>
            <p style="background: white; padding: 15px; border-left: 4px solid #dc3545;">${message}</p>
            <hr>
            <p><strong>Status:</strong> Pending Review</p>
          </div>
        </div>
      `,
    }).catch((err) =>
      console.error("❌ Error sending admin notification:", err.message),
    );

    res.status(201).json(
      ApiResponse.success(
        {
          id: contact._id,
          subject: contact.subject,
          status: contact.status,
        },
        "Your message has been sent successfully! We will get back to you soon.",
      ),
    );
  },
);

// @desc    Get all contact messages (Admin only)
// @route   GET /api/v1/contact
// @access  Private/Admin
export const getAllContacts = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const query: any = {};

    if (req.query.status) {
      query.status = req.query.status;
    }

    if (req.query.startDate && req.query.endDate) {
      query.createdAt = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }

    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { email: { $regex: req.query.search, $options: "i" } },
        { subject: { $regex: req.query.search, $options: "i" } },
      ];
    }

    let sortOption: any = { createdAt: -1 };
    if (req.query.sort === "oldest") {
      sortOption = { createdAt: 1 };
    } else if (req.query.sort === "status") {
      sortOption = { status: 1, createdAt: -1 };
    }

    const contacts = await Contact.find(query)
      .populate("user", "firstName lastName email")
      .populate("repliedBy", "firstName lastName email")
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    const total = await Contact.countDocuments(query);
    const unreadCount = await Contact.countDocuments({ status: "unread" });

    res.json(
      ApiResponse.success({
        contacts,
        unreadCount,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
          hasMore: page * limit < total,
        },
      }),
    );
  },
);

// @desc    Get single contact message
// @route   GET /api/v1/contact/:id
// @access  Private/Admin
export const getContactById = asyncHandler(
  async (req: Request, res: Response) => {
    const contact = await Contact.findById(req.params.id)
      .populate("user", "firstName lastName email")
      .populate("repliedBy", "firstName lastName email");

    if (!contact) {
      throw new AppError("Contact message not found", 404);
    }

    // Auto-mark as read when viewed
    if (contact.status === "unread") {
      contact.status = "read";
      await contact.save();
    }

    res.json(ApiResponse.success(contact));
  },
);

// @desc    Reply to contact message (Admin only)
// @route   POST /api/v1/contact/:id/reply
// @access  Private/Admin
export const replyToContact = asyncHandler(
  async (req: Request, res: Response) => {
    const { replyMessage } = req.body;

    if (!replyMessage) {
      throw new AppError("Reply message is required", 400);
    }

    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      throw new AppError("Contact message not found", 404);
    }

    // Save reply to database
    contact.replyMessage = replyMessage;
    contact.repliedBy = req.user._id;
    contact.repliedAt = new Date();
    contact.status = "replied";
    await contact.save();

    // Send reply email to user (fire and forget)
    sendEmail({
      to: contact.email,
      subject: `Re: ${contact.subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #007bff; padding: 20px; border-radius: 10px 10px 0 0;">
            <h2 style="color: white; margin: 0;">Response to Your Message</h2>
          </div>
          <div style="background: #ffffff; padding: 20px; border: 1px solid #dee2e6; border-radius: 0 0 10px 10px;">
            <p>Dear ${contact.name},</p>
            
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Your message:</strong></p>
              <p style="color: #666;">${contact.message}</p>
            </div>
            
            <div style="background: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #007bff;">
              <p><strong>Our response:</strong></p>
              <p style="line-height: 1.6;">${replyMessage}</p>
            </div>
            
            <p>Best regards,<br><strong>Support Team</strong></p>
          </div>
        </div>
      `,
    }).catch((err) =>
      console.error("❌ Error sending reply email:", err.message),
    );

    await contact.populate("repliedBy", "firstName lastName email");

    res.json(ApiResponse.success(contact, "Reply sent successfully"));
  },
);

// @desc    Update contact status (Admin only)
// @route   PATCH /api/v1/contact/:id/status
// @access  Private/Admin
export const updateContactStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { status } = req.body;

    if (!["unread", "read", "replied", "closed"].includes(status)) {
      throw new AppError("Invalid status", 400);
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );

    if (!contact) {
      throw new AppError("Contact message not found", 404);
    }

    res.json(ApiResponse.success(contact, `Status updated to ${status}`));
  },
);

// @desc    Delete contact message (Admin only)
// @route   DELETE /api/v1/contact/:id
// @access  Private/Admin
export const deleteContact = asyncHandler(
  async (req: Request, res: Response) => {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      throw new AppError("Contact message not found", 404);
    }

    res.json(ApiResponse.success(null, "Contact message deleted"));
  },
);

// @desc    Get contact statistics (Admin only)
// @route   GET /api/v1/contact/stats
// @access  Private/Admin
export const getContactStats = asyncHandler(
  async (req: Request, res: Response) => {
    const [totalMessages, unreadCount, readCount, repliedCount, closedCount] =
      await Promise.all([
        Contact.countDocuments(),
        Contact.countDocuments({ status: "unread" }),
        Contact.countDocuments({ status: "read" }),
        Contact.countDocuments({ status: "replied" }),
        Contact.countDocuments({ status: "closed" }),
      ]);

    // Messages from last 7 days
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const recentMessages = await Contact.aggregate([
      {
        $match: {
          createdAt: { $gte: last7Days },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(
      ApiResponse.success({
        totalMessages,
        unreadCount,
        readCount,
        repliedCount,
        closedCount,
        recentMessages,
      }),
    );
  },
);
