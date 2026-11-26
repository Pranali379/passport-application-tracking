const Notification = require("../models/Notification");

async function createNotification({
  recipientId,
  applicationId,
  title,
  message,
  type = "general",
}) {
  return await Notification.create({
    recipientId,
    applicationId,
    title,
    message,
    type,
  });
}

async function getUserNotifications(userId) {
  return await Notification.find({
    recipientId: userId,
  }).sort({ createdAt: -1 });
}

async function markNotificationAsRead(notificationId, userId) {
  const notification = await Notification.findOne({
    _id: notificationId,
    recipientId: userId,
  });

  if (!notification) {
    throw new Error("Notification not found or access denied.");
  }

  notification.isRead = true;
  notification.readAt = new Date();

  await notification.save();

  return notification;
}

module.exports = {
  createNotification,
  getUserNotifications,
  markNotificationAsRead,
};