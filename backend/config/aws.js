const { SESClient, SendEmailCommand } = require("@aws-sdk/client-ses");
const { SNSClient, PublishCommand } = require("@aws-sdk/client-sns");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");

const region = process.env.AWS_REGION || "ap-south-1";

const awsConfig = {
  region: process.env.AWS_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
};

const sesClient = new SESClient(awsConfig);
const snsClient = new SNSClient(awsConfig);

// Send OTP via AWS SES (Email)
const sendEmailOtp = async (toEmail, otp) => {
  try {
    const params = {
      Source: process.env.EMAIL_FROM,
      Destination: {
        ToAddresses: [toEmail],
      },
      Message: {
        Subject: {
          Data: "VEC Admission Portal - Verification OTP",
          Charset: "UTF-8",
        },
        Body: {
          Text: {
            Data: `Your one-time password (OTP) is ${otp}. It is valid for 5 minutes.`,
            Charset: "UTF-8",
          },
          Html: {
            Data: `<p>Your one-time password (OTP) is <strong>${otp}</strong>.</p><p>It is valid for 5 minutes.</p>`,
            Charset: "UTF-8",
          },
        },
      },
    };

    const response = await sesClient.send(new SendEmailCommand(params));
    console.log(`[SUCCESS] SES OTP email sent to ${toEmail}`);
    return response;
  } catch (error) {
    console.error(`[ERROR] SES failed for ${toEmail}:`, error.message);
    throw error;
  }
};

// Send OTP via AWS SNS (SMS)
const sendSmsOtp = async (phone, otp) => {
  try {
    const formattedPhone = phone.startsWith("+") ? phone : `+91${phone}`;

    const params = {
      Message: `Your VEC Admission Portal OTP is ${otp}. Valid for 5 minutes.`,
      PhoneNumber: formattedPhone,
      MessageAttributes: {
        "AWS.SNS.SMS.SMSType": {
          DataType: "String",
          StringValue: "Transactional",
        },
      },
    };

    const response = await snsClient.send(new PublishCommand(params));
    console.log(`[SUCCESS] SNS OTP SMS sent to ${formattedPhone}`);
    return response;
  } catch (error) {
    console.error(`[ERROR] SNS failed for ${phone}:`, error.message);
    throw error;
  }
};

const uploadFileToS3 = async (file, folder = "applications") => {
  try {
    const bucketName = process.env.AWS_BUCKET_NAME;
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `${folder}/${file.fieldname}-${Date.now()}-${safeName}`;

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    await s3Client.send(command);
    const fileUrl = `https://${bucketName}.s3.${region}.amazonaws.com/${key}`;

    console.log(`[SUCCESS] S3 uploaded ${file.fieldname}: ${fileUrl}`);
    return fileUrl;
  } catch (error) {
    console.error(`[ERROR] S3 upload failed for ${file.fieldname}:`, error.message);
    throw error;
  }
};

module.exports = {
  sesClient,
  snsClient,
  sendEmailOtp,
  sendSmsOtp,
  uploadFileToS3,
};
