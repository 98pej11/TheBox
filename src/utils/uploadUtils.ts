import {
  postMediaPresignedUrl,
  PostFileExtension,
  PostMediaType,
} from '@/apis/postMediaPresignedUrl';
import {postImgUpload} from '@/apis/postImgUpload';
import {postChatFilePresignedUrl} from '@/apis/postChatFilePresignedUrl';
import {
  postFeedbackPresignedUrl,
  FeedbackFileExtension,
} from '@/apis/postFeedbackPresignedUrl';
import {postReportPresignedUrl} from '@/apis/postReportPresignedUrl';
import {toFileUri} from '@/utils/fileUtils';

// 프로필 이미지 / 채팅 파일용 — 서버가 presigned PUT URL을 발급한다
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

  const uri = toFileUri(fileUri);
  const fileName = fields.key?.split('/').pop() ?? 'upload';
  formData.append('file', {
    uri,
    name: fileName,
    type: contentType,
  } as unknown as Blob);

  // Content-Type을 직접 지정하면 multipart boundary가 빠져 S3가 400을 낸다
  const response = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
  });

  // presigned POST 성공은 기본이 204 No Content
  if (
    response.status !== 200 &&
    response.status !== 201 &&
    response.status !== 204
  ) {
    // S3는 실패 사유를 XML 본문으로 돌려주므로 메시지에 실어 원인 파악을 돕는다
    const body = await response.text().catch(() => '');
    throw new Error(
      `Failed to upload file. Status: ${response.status} ${body.slice(0, 300)}`,
    );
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
  const {uploadUrl, fields, mediaKey} = await postMediaPresignedUrl(
    mediaType,
    fileExtension,
  );

  if (!uploadUrl || !fields || !mediaKey) {
    throw new Error('Pre-signed URL 요청 실패');
  }

  // fields의 Content-Type이 policy에 서명돼 있으므로 그 값을 우선한다
  await postToS3(fileUri, uploadUrl, fields, fields['Content-Type'] || mimeType);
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

// 피드백/문의·신고 presigned-url은 jpg / png / heic만 허용
const toFeedbackExtension = (mimeType: string): FeedbackFileExtension => {
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/heic') return 'heic';
  return 'jpg';
};

// 업로드 후 받은 mediaKey를 POST /feedback/create의 imageKey로 전달한다
export const uploadFeedbackImageToS3 = async (
  fileUri: string,
  mimeType: string,
): Promise<string> => {
  const {uploadUrl, fields, mediaKey} = await postFeedbackPresignedUrl(
    toFeedbackExtension(mimeType),
  );

  if (!uploadUrl || !fields || !mediaKey) {
    throw new Error('Pre-signed URL 요청 실패');
  }

  await postToS3(fileUri, uploadUrl, fields, fields['Content-Type'] || mimeType);
  return mediaKey;
};

// 업로드 후 받은 mediaKey를 POST /reports/create의 imageKey로 전달한다
export const uploadReportImageToS3 = async (
  fileUri: string,
  mimeType: string,
): Promise<string> => {
  const {uploadUrl, fields, mediaKey} = await postReportPresignedUrl(
    toFeedbackExtension(mimeType),
  );

  if (!uploadUrl || !fields || !mediaKey) {
    throw new Error('Pre-signed URL 요청 실패');
  }

  await postToS3(fileUri, uploadUrl, fields, fields['Content-Type'] || mimeType);
  return mediaKey;
};
