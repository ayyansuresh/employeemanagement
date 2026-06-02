const firebaseAdmin = require('firebase-admin')
const { firebaseConfig1  } = require('../utils/FirebaseConfig')

let mobileapp;
try {
  mobileapp = firebaseAdmin.app('mobileApp');
} catch (err) {
  mobileapp = firebaseAdmin.initializeApp(
    {
      credential: firebaseAdmin.credential.cert(firebaseConfig1),
    },
    'mobileApp'
  );
}

const sendNotificationMobileApp = async (token, title, body, url = '') => {
  const message = {
    notification: {
      title: title,
      body: body,
    },
    data: {
      name: "Beehive",
      url: url || ''
    },
    token: token
  };

  console.log("FCM Message Payload:", message);

  try {
    const response = await mobileapp.messaging().send(message);
    console.log("✅ Notification sent successfully:", response);
  } catch (error) {
    console.error("❌ Error sending notification:", error.message);

    // Handle invalid or unregistered tokens
    if (
      error.errorInfo &&
      error.errorInfo.code === 'messaging/registration-token-not-registered'
    ) {
      console.warn("⚠️ Token is invalid or app is uninstalled:", token);
      // TODO: Remove token from your DB if necessary
    }
  }
};

const sendMultiDeviceNotificationMobileApp  = async (tokens, title, body, url) => {
    const message = {
        notification: {
            title: title,
            body: body,
        },
        data: {
            name: "Beehive",
        },
    };

    try {

        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i]; 
            const response = await mobileapp.messaging().send({
                ...message,
                token: token,  // Specify the current token
            });

            console.log("Notification sent successfully to token:", token, response);
        }
    } catch (error) {
        console.error("Error sending notifications:", error);
    }
};


module.exports = {
    sendNotificationMobileApp,
    sendMultiDeviceNotificationMobileApp
};

