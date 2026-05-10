const { getNotifications } = require('../notificationRepository');

async function listNotifications(req, res) {
  const notifications = await getNotifications();
  return res.json({ data: notifications });
}

module.exports = {
  listNotifications
};
