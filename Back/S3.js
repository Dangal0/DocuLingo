const AWS = require('aws-sdk');
const dotenv = require('dotenv');

dotenv.config();

const crypto = require('crypto')
const { promisify } = require('util');
const randomBytes = promisify(crypto.randomBytes)

const region = 'eu-north-1'
const bucketName = 'dangal-upload-docs'

// Configure AWS with environment variables
const s3 = new AWS.S3({
    region,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    signatureVersion: 'v4',
});

// Add error handling for missing credentials
if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    console.error('AWS credentials are missing. Please check your .env file');
    console.error('AWS_ACCESS_KEY_ID:', process.env.AWS_ACCESS_KEY_ID ? '***' : 'MISSING');
    console.error('AWS_SECRET_ACCESS_KEY:', process.env.AWS_SECRET_ACCESS_KEY ? '***' : 'MISSING');
}

// Function to get content type based on file extension
function getContentType(filename) {
    const extension = filename.split('.').pop().toLowerCase();
    const contentTypes = {
        'pdf': 'application/pdf',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'doc': 'application/msword',
        'txt': 'text/plain',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png'
    };
    return contentTypes[extension] || 'application/octet-stream';
}

async function generateUploadURL(filename) {
    try {
        const rawBytes = await randomBytes(16);
        const imageName = rawBytes.toString('hex') + '_' + filename;
        const contentType = getContentType(filename);
        
        const params = {
            Bucket: bucketName,
            Key: imageName,
            Expires: 60,
            ContentType: contentType,
        };
        const uploadUrl = await s3.getSignedUrlPromise('putObject', params);
        return uploadUrl;
    } catch (error) {
        console.error('Error generating upload URL:', error);
        throw error;
    }
}

module.exports = { generateUploadURL };