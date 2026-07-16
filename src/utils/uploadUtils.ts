import {putFileUpload, PostFileExtension, PostMediaType} from '@/apis/putFileUpload';
import {postImgUpload} from '@/apis/postImgUpload';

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
  const {uploadUrl, mediaKey} = await putFileUpload(mediaType, fileExtension);

  if (!uploadUrl || !mediaKey) {
    throw new Error('Pre-signed URL 요청 실패');
  }

  await putToS3(fileUri, uploadUrl, mimeType);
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
