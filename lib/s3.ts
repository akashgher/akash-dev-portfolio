import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
export const s3 = new S3Client({ region: process.env.AWS_REGION });
export async function getUploadUrl(key: string, contentType: string) { return getSignedUrl(s3, new PutObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key, ContentType: contentType }), { expiresIn: 300 }); }
export async function getDownloadUrl(key: string) { return getSignedUrl(s3, new GetObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key }), { expiresIn: 120 }); }
