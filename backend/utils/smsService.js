const twilio = require('twilio');

const sendSMS = async (to, body) => {
    try {
        const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

        const message = await client.messages.create({
            body: body,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: to,
        });

        console.log('SMS sent: %s', message.sid);
        return message;
    } catch (error) {
        console.error('Error sending SMS:', error);
        // Don't throw error to prevent breaking main flow if SMS fails
        return null;
    }
};

module.exports = sendSMS;
