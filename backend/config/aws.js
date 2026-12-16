const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');
const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const region = process.env.AWS_REGION || 'ap-south-1';

const awsConfig = {
  region,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
};

const sesClient = new SESClient(awsConfig);
const snsClient = new SNSClient(awsConfig);
const s3Client = new S3Client(awsConfig);

const sendEmailOtp = async (toEmail, otp) => {
  const params = {
    Source: process.env.EMAIL_FROM,
    Destination: {
      ToAddresses: [toEmail]
    },
    Message: {
      Subject: {
        Data: 'VEC Admission Portal - Login OTP',
        Charset: 'UTF-8'
      },
      Body: {
        Text: {
          Data: `Your one-time password (OTP) is ${otp}. It is valid for 5 minutes.`,
          Charset: 'UTF-8'
        },
        Html: {
          Data: `<p>Your one-time password (OTP) is <strong>${otp}</strong>.</p><p>It is valid for 5 minutes.</p>`,
          Charset: 'UTF-8'
        }
      }
    }
  };

  const command = new SendEmailCommand(params);
  return await sesClient.send(command);
};

const sendSmsOtp = async (phone, otp) => {
  const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;

  const params = {
    Message: `Your VEC Admission Portal OTP is ${otp}. Valid for 5 minutes.`,
    PhoneNumber: formattedPhone,
    MessageAttributes: {
      'AWS.SNS.SMS.SMSType': {
        DataType: 'String',
        StringValue: 'Transactional'
      }
    }
  };

  const command = new PublishCommand(params);
  return await snsClient.send(command);
};

const uploadFileToS3 = async (file, folder = 'applications') => {
  const bucketName = process.env.AWS_BUCKET_NAME;
  const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
  const key = `${folder}/${file.fieldname}-${Date.now()}-${safeName}`;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype
  });

  await s3Client.send(command);

  return `https://${bucketName}.s3.${region}.amazonaws.com/${key}`;
};

module.exports = {
  sesClient,
  snsClient,
  s3Client,
  sendEmailOtp,
  sendSmsOtp,
  uploadFileToS3
};
