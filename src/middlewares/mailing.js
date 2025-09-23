const nodemailer = require('nodemailer');
const { google } = require('googleapis');
const { OAuth2 } = google.auth;

const clientId = process.env.GMAIL_CLIENT_ID;
const clientSecret = process.env.GMAIL_CLIENT_SECRET;
const refreshToken = process.env.GMAIL_REFRESH_TOKEN;
const redirectURI = process.env.GMAIL_REDIRECT_URI;

const oAuth2Client = new OAuth2(clientId, clientSecret, redirectURI);

oAuth2Client.setCredentials({
    refresh_token: refreshToken
});

module.exports.sendEmail = async (to, subject, text) => {
    try {        
        const accessToken = await oAuth2Client.getAccessToken();

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                type: 'OAuth2',
                user: process.env.GMAIL_USER,
                clientId: clientId,
                clientSecret: clientSecret,
                refreshToken: refreshToken,
                accessToken: accessToken
            }
        });

        const mailOptions = {
            from: process.env.GMAIL_USER,
            to: to,
            subject: subject,
            text: text
        };
        
        const result = await transporter.sendMail(mailOptions);

        console.log('Email sent successfully', result);

        return result;
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
}