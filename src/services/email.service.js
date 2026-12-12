const sesClient = require("../config/ses");
const { SendEmailCommand } = require("@aws-sdk/client-sesv2");

const sendEmail = async ({ to, subject, message }) => {
    try {
        const command = new SendEmailCommand({
            FromEmailAddress: process.env.AWS_SES_FROM_EMAIL,

            Destination: {
                ToAddresses: [to]
            },

            Content: {
                Simple: {
                    Subject: {
                        Data: subject,
                        Charset: "UTF-8"
                    },
                    Body: {
                        Text: {
                            Data: message,
                            Charset: "UTF-8"
                        }
                    }
                }
            }
        });

        const response = await sesClient.send(command);

        console.log("Email sent successfully!");

        return response;

    } catch (error) {
        console.error("SES Error:", error.message);
        throw error;
    }
};

module.exports = sendEmail;