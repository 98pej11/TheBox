import {putFileUpload, PostFileExtension, PostMediaType} from '@/apis/putFileUpload';
import {postImgUpload} from '@/apis/postImgUpload';
import {postChatFilePresignedUrl} from '@/apis/postChatFilePresignedUrl';

// 프로필 이미지 등 presigned PUT 방식 업로드용
const putToS3 = async (
  fileUri: string,
  uploadUrl: string,
  contentType: string,
) => {
  const fetchResponse = await fetch(fileUri);
  const blob = await fetchResponse.blob();

  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': contentType,
    },
    body: blob,
  });

  if (response.status !== 200) {
    throw new Error(`Failed to upload file. Status: ${response.status}`);
  }
};

// 게시글 미디어는 presigned POST(multipart/form-data) 방식 — S3 규약상 file 필드가 반드시 마지막이어야 한다
const postToS3 = async (
  fileUri: string,
  uploadUrl: string,
  fields: Record<string, string>,
  contentType: string,
) => {
  const formData = new FormData();

  Object.entries(fields).forEach(([key, value]) => {
    formData.append(key, value);
  });

  const fileName = fields.key?.split('/').pop() ?? 'upload';
  formData.append('file', {
    uri: fileUri,
    name: fileName,
    type: contentType,
  } as unknown as Blob);

  const response = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
  });

  if (response.status !== 200 && response.status !== 204) {
    throw new Error(`Failed to upload file. Status: ${response.status}`);
  }
};

// 게시글 presigned-url은 (image,jpg)/(image,heic)/(video,mp4)/(video,mov) 조합만 허용
const toPostMedia = (
  mimeType: string,
): {mediaType: PostMediaType; fileExtension: PostFileExtension} => {
  if (mimeType.startsWith('video/')) {
    return {
      mediaType: 'video',
      fileExtension: mimeType === 'video/quicktime' ? 'mov' : 'mp4',
    };
  }
  return {
    mediaType: 'image',
    fileExtension: mimeType === 'image/heic' ? 'heic' : 'jpg',
  };
};

// 업로드 후 받은 mediaKey를 POST /posts/create의 content.contentUrl에 그대로 사용해야 한다
export const uploadPostMediaToS3 = async (
  fileUri: string,
  mimeType: string,
): Promise<string> => {
  const {mediaType, fileExtension} = toPostMedia(mimeType);
  const {uploadUrl, fields, mediaKey} = await putFileUpload(
    mediaType,
    fileExtension,
  );

  if (!uploadUrl || !fields || !mediaKey) {
    throw new Error('Pre-signed URL 요청 실패');
  }

  await postToS3(fileUri, uploadUrl, fields, mimeType);
  return mediaKey;
};

// 업로드 후 받은 imageUrl(CDN)을 PATCH /users/me의 profileImageUrl로 전달한다
export const uploadProfileImageToS3 = async (
  fileUri: string,
  contentType: string,
): Promise<string> => {
  const {uploadUrl, imageUrl} = await postImgUpload(contentType);

  if (!uploadUrl || !imageUrl) {
    throw new Error('Pre-signed URL 요청 실패');
  }

  await putToS3(fileUri, uploadUrl, contentType);
  return imageUrl;
};

// 업로드 후 받은 mediaKey(CDN URL 아님)를 WebSocket SEND의 content로 그대로 전송해야 한다 —
// 서버가 발신자 본인에게 발급된 키인지 검증한 뒤 브로드캐스트/이력 조회 시점에 CDN URL로 변환한다
export const uploadChatMediaToS3 = async (
  fileUri: string,
  contentType: string,
): Promise<string> => {
  const {uploadUrl, mediaKey} = await postChatFilePresignedUrl(contentType);

  if (!uploadUrl || !mediaKey) {
    throw new Error('Pre-signed URL 요청 실패');
  }

  await putToS3(fileUri, uploadUrl, contentType);
  return mediaKey;
};
