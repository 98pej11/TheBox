export const uploadImageToS3 = async (
  imageUri: string,
  fileName: string,
  fileSize: number,
  fileType: string,
  getPreSignedUrlFn: Function,
) => {
  try {
    console.log('🔄 1단계: Pre-signed URL 요청 시작');
    console.log('파라미터:', {fileName, fileSize, fileType});

    // 1단계: Pre-signed URL 받기
    const {filePath, preSignedUrl} = await getPreSignedUrlFn(
      fileName,
      fileSize,
      fileType,
    );

    console.log('✅ 1단계 성공:', {filePath, preSignedUrl});

    if (!filePath || !preSignedUrl) {
      throw new Error('Pre-signed URL 요청 실패');
    }

    console.log('🔄 2단계: 이미지 blob 변환 시작');
    // 2단계: 이미지를 blob으로 변환
    const fetchResponse = await fetch(imageUri);
    const blob = await fetchResponse.blob();
    console.log('✅ 2단계 성공, blob 크기:', blob.size);

    console.log('🔄 3단계: S3 업로드 시작');
    // 3단계: S3에 업로드
    const response = await fetch(preSignedUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': fileType,
        'Content-Length': fileSize.toString(),
      },
      body: blob,
    });

    console.log('✅ 3단계 응답:', response.status);

    if (response.status === 200) {
      console.log('File uploaded successfully');
      return filePath;
    } else {
      throw new Error(`Failed to upload file. Status: ${response.status}`);
    }
  } catch (error: any) {
    if (error.response) {
      // 서버가 응답을 보냈지만 에러 상태 코드
      console.error('🔍 응답 상태:', error.response.status);
      console.error('🔍 응답 헤더:', error.response.headers);
      console.error('🔍 응답 데이터:', error.response.data); // 👈 이게 가장 중요!
      console.error('🔍 요청 URL:', error.config?.url);
      console.error('🔍 요청 방법:', error.config?.method);
      console.error('🔍 요청 데이터:', error.config?.data);
    } else if (error.request) {
      // 요청은 보냈지만 응답을 받지 못함
      console.error('🔍 요청 정보:', error.request);
    } else {
      // 요청 설정 중에 에러 발생
      console.error('🔍 에러 메시지:', error.message);
    }
  }
};
