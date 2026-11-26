const {
  getUserNotifications,
  markNotificationAsRead,
} = require("../services/notificationService");

async function getNotifications(req, res) {
  try {
    const notifications = await getUserNotifications(req.user._id);

    return res.status(200).json({
      success: true,
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

async function markAsRead(req, res) {
  try {
    const notification = await markNotificationAsRead(
      req.params.notificationId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      notification,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
}

module.exports = {
  getNotifications,
  markAsRead,
};