require("dotenv").config();

const sendEmail = require("./src/services/email.service");

const testEmail = async () => {
    try {
        const response = await sendEmail({
            to: "shapkotaramit47@gmail.com",
            subject: "Amazon SES Test Email",
            message: "Hello! This is a test email sent using Amazon SES and Node.js."
        });

        console.log("Email sent successfully!");
        console.log("Message ID:", response.MessageId);

    } catch (error) {
        console.error("Failed to send email:", error.message);
    }
};

testEmail();