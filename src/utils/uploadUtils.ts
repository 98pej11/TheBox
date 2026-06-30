export const uploadImageToS3 = async (
  imageUri: string,
  fileName: string,
  fileSize: number,
  fileType: string,
  getPreSignedUrlFn: Function,
) => {
  try {
    // 1단계: Pre-signed URL 받기
    const {filePath, preSignedUrl} = await getPreSignedUrlFn(
      fileName,
      fileSize,
      fileType,
    );

    if (!filePath || !preSignedUrl) {
      throw new Error('Pre-signed URL 요청 실패');
    }

    // 2단계: 이미지를 blob으로 변환
    const fetchResponse = await fetch(imageUri);
    const blob = await fetchResponse.blob();

    // 3단계: S3에 업로드
    const response = await fetch(preSignedUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': fileType,
        'Content-Length': fileSize.toString(),
      },
      body: blob,
    });

    if (response.status === 200) {
      return filePath;
    } else {
      throw new Error(`Failed to upload file. Status: ${response.status}`);
    }
  } catch (error: any) {
    throw error;
  }
};
