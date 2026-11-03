/**
 * uploadUtils 회귀 테스트 — presigned URL 업로드
 *
 * 앱의 핵심 행위(사진 올리기)가 지나가는 길. S3 규약을 어기면 400이 나는데,
 * 실패가 화면에서 "업로드 실패"로만 보여서 원인을 좁히기 어렵다.
 */

const mockPostMediaPresignedUrl = jest.fn();
const mockPostImgUpload = jest.fn();
const mockPostChatFilePresignedUrl = jest.fn();
const mockPostFeedbackPresignedUrl = jest.fn();
const mockPostReportPresignedUrl = jest.fn();

jest.mock('@/apis/postMediaPresignedUrl', () => ({
  postMediaPresignedUrl: (...a: any[]) => mockPostMediaPresignedUrl(...a),
}));
jest.mock('@/apis/postImgUpload', () => ({
  postImgUpload: (...a: any[]) => mockPostImgUpload(...a),
}));
jest.mock('@/apis/postChatFilePresignedUrl', () => ({
  postChatFilePresignedUrl: (...a: any[]) => mockPostChatFilePresignedUrl(...a),
}));
jest.mock('@/apis/postFeedbackPresignedUrl', () => ({
  postFeedbackPresignedUrl: (...a: any[]) => mockPostFeedbackPresignedUrl(...a),
}));
jest.mock('@/apis/postReportPresignedUrl', () => ({
  postReportPresignedUrl: (...a: any[]) => mockPostReportPresignedUrl(...a),
}));

/** RN의 FormData는 append한 것을 그대로 들고 있는다 */
class MockFormData {
  entries: [string, any][] = [];
  append(k: string, v: any) {
    this.entries.push([k, v]);
  }
}
(globalThis as any).FormData = MockFormData;

const mockFetch = jest.fn();
(globalThis as any).fetch = (...a: any[]) => mockFetch(...a);

import {
  uploadPostMediaToS3,
  uploadProfileImageToS3,
  uploadChatMediaToS3,
  uploadFeedbackImageToS3,
  uploadReportImageToS3,
} from '../src/utils/uploadUtils';

/** S3 업로드 요청(두 번째 fetch)을 꺼낸다 */
const s3Call = () => mockFetch.mock.calls[mockFetch.mock.calls.length - 1];

beforeEach(() => {
  jest.clearAllMocks();
  // 기본: 파일 읽기(fetch→blob) 성공, 업로드 성공
  mockFetch.mockImplementation(async (_url: string) => ({
    status: 204,
    blob: async () => ({size: 1}),
    text: async () => '',
  }));
});

describe('게시글 미디어 (presigned POST)', () => {
  const presigned = {
    uploadUrl: 'https://s3/bucket',
    fields: {key: 'media/abc.jpg', 'Content-Type': 'image/jpeg', policy: 'p'},
    mediaKey: 'media/abc.jpg',
  };

  it('mediaKey를 돌려준다 (게시물 생성에 그대로 쓴다)', async () => {
    mockPostMediaPresignedUrl.mockResolvedValue(presigned);

    await expect(uploadPostMediaToS3('file:///a.jpg', 'image/jpeg')).resolves.toBe(
      'media/abc.jpg',
    );
  });

  it.each([
    ['image/jpeg', 'image', 'jpg'],
    ['image/png', 'image', 'jpg'],
    ['image/heic', 'image', 'heic'],
    ['video/mp4', 'video', 'mp4'],
    ['video/quicktime', 'video', 'mov'],
  ])('%s → 서버가 허용하는 (%s, %s) 조합으로 요청한다', async (mime, type, ext) => {
    mockPostMediaPresignedUrl.mockResolvedValue(presigned);

    await uploadPostMediaToS3('file:///a', mime);

    expect(mockPostMediaPresignedUrl).toHaveBeenCalledWith(type, ext);
  });

  it('file 필드가 반드시 마지막이어야 한다 (S3 규약)', async () => {
    mockPostMediaPresignedUrl.mockResolvedValue(presigned);

    await uploadPostMediaToS3('file:///a.jpg', 'image/jpeg');

    const form: MockFormData = s3Call()[1].body;
    const keys = form.entries.map(([k]) => k);
    expect(keys[keys.length - 1]).toBe('file');
    expect(keys).toEqual(expect.arrayContaining(['key', 'policy']));
  });

  it('Content-Type 헤더를 직접 지정하지 않는다 (multipart boundary가 빠져 400이 난다)', async () => {
    mockPostMediaPresignedUrl.mockResolvedValue(presigned);

    await uploadPostMediaToS3('file:///a.jpg', 'image/jpeg');

    expect(s3Call()[1].headers).toBeUndefined();
    expect(s3Call()[1].method).toBe('POST');
  });

  it('policy에 서명된 fields의 Content-Type을 우선한다', async () => {
    mockPostMediaPresignedUrl.mockResolvedValue({
      ...presigned,
      fields: {...presigned.fields, 'Content-Type': 'image/heic'},
    });

    await uploadPostMediaToS3('file:///a.jpg', 'image/jpeg');

    const form: MockFormData = s3Call()[1].body;
    const file = form.entries.find(([k]) => k === 'file')![1];
    expect(file.type).toBe('image/heic');
  });

  it('맨 경로에는 file:// 을 붙이고, 이미 붙어 있으면 그대로 둔다', async () => {
    mockPostMediaPresignedUrl.mockResolvedValue(presigned);

    await uploadPostMediaToS3('/var/mobile/a.jpg', 'image/jpeg');
    let form: MockFormData = s3Call()[1].body;
    expect(form.entries.find(([k]) => k === 'file')![1].uri).toBe('file:///var/mobile/a.jpg');

    await uploadPostMediaToS3('file:///var/mobile/a.jpg', 'image/jpeg');
    form = s3Call()[1].body;
    expect(form.entries.find(([k]) => k === 'file')![1].uri).toBe('file:///var/mobile/a.jpg');
  });

  it.each([200, 201, 204])('%s는 성공으로 본다', async status => {
    mockPostMediaPresignedUrl.mockResolvedValue(presigned);
    mockFetch.mockResolvedValue({status, blob: async () => ({}), text: async () => ''});

    await expect(uploadPostMediaToS3('file:///a.jpg', 'image/jpeg')).resolves.toBeTruthy();
  });

  it('실패하면 S3가 준 XML 본문을 에러 메시지에 싣는다', async () => {
    mockPostMediaPresignedUrl.mockResolvedValue(presigned);
    mockFetch.mockResolvedValue({
      status: 400,
      blob: async () => ({}),
      text: async () => '<Error><Code>EntityTooLarge</Code></Error>',
    });

    await expect(uploadPostMediaToS3('file:///a.jpg', 'image/jpeg')).rejects.toThrow(
      /400.*EntityTooLarge/,
    );
  });

  it.each([
    ['uploadUrl', {fields: {}, mediaKey: 'k'}],
    ['fields', {uploadUrl: 'u', mediaKey: 'k'}],
    ['mediaKey', {uploadUrl: 'u', fields: {}}],
  ])('발급 응답에 %s가 없으면 업로드를 시도하지 않는다', async (_l, res) => {
    mockPostMediaPresignedUrl.mockResolvedValue(res);

    await expect(uploadPostMediaToS3('file:///a.jpg', 'image/jpeg')).rejects.toThrow(
      'Pre-signed URL 요청 실패',
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

describe('프로필 이미지 (presigned PUT)', () => {
  it('CDN URL을 돌려준다 (프로필 저장에 그대로 쓴다)', async () => {
    mockPostImgUpload.mockResolvedValue({uploadUrl: 'https://s3/put', imageUrl: 'https://cdn/x.jpg'});
    mockFetch.mockResolvedValue({status: 200, blob: async () => ({}), text: async () => ''});

    await expect(uploadProfileImageToS3('file:///a.jpg', 'image/jpeg')).resolves.toBe(
      'https://cdn/x.jpg',
    );
  });

  it('PUT으로 Content-Type을 실어 보낸다', async () => {
    mockPostImgUpload.mockResolvedValue({uploadUrl: 'https://s3/put', imageUrl: 'u'});
    mockFetch.mockResolvedValue({status: 200, blob: async () => ({}), text: async () => ''});

    await uploadProfileImageToS3('file:///a.jpg', 'image/png');

    expect(s3Call()[1].method).toBe('PUT');
    expect(s3Call()[1].headers['Content-Type']).toBe('image/png');
  });

  it('PUT은 200만 성공으로 본다', async () => {
    mockPostImgUpload.mockResolvedValue({uploadUrl: 'https://s3/put', imageUrl: 'u'});
    mockFetch.mockResolvedValue({status: 204, blob: async () => ({}), text: async () => ''});

    await expect(uploadProfileImageToS3('file:///a.jpg', 'image/jpeg')).rejects.toThrow(
      /Status: 204/,
    );
  });

  it('발급이 실패하면 업로드를 시도하지 않는다', async () => {
    mockPostImgUpload.mockResolvedValue({});

    await expect(uploadProfileImageToS3('file:///a.jpg', 'image/jpeg')).rejects.toThrow(
      'Pre-signed URL 요청 실패',
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

describe('채팅 미디어 (presigned PUT)', () => {
  it('CDN URL이 아니라 mediaKey를 돌려준다 (소켓 SEND에 그대로 실어야 한다)', async () => {
    mockPostChatFilePresignedUrl.mockResolvedValue({
      uploadUrl: 'https://s3/put',
      mediaKey: 'chat/abc.jpg',
    });
    mockFetch.mockResolvedValue({status: 200, blob: async () => ({}), text: async () => ''});

    await expect(uploadChatMediaToS3('file:///a.jpg', 'image/jpeg')).resolves.toBe(
      'chat/abc.jpg',
    );
  });

  it('발급이 실패하면 업로드를 시도하지 않는다', async () => {
    mockPostChatFilePresignedUrl.mockResolvedValue({uploadUrl: 'u'});

    await expect(uploadChatMediaToS3('file:///a.jpg', 'image/jpeg')).rejects.toThrow(
      'Pre-signed URL 요청 실패',
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

describe('피드백/문의 첨부 이미지 (presigned POST)', () => {
  const presigned = {
    uploadUrl: 'https://s3/bucket',
    fields: {key: 'feedback/abc.jpg', 'Content-Type': 'image/jpeg', policy: 'p'},
    mediaKey: 'feedback/abc.jpg',
  };

  it('mediaKey를 돌려준다 (피드백 생성의 imageKey로 그대로 쓴다)', async () => {
    mockPostFeedbackPresignedUrl.mockResolvedValue(presigned);

    await expect(
      uploadFeedbackImageToS3('file:///a.jpg', 'image/jpeg'),
    ).resolves.toBe('feedback/abc.jpg');
  });

  it.each([
    ['image/jpeg', 'jpg'],
    ['image/png', 'png'],
    ['image/heic', 'heic'],
    ['image/webp', 'jpg'],
  ])('%s → 서버가 허용하는 확장자 %s로 요청한다', async (mime, ext) => {
    mockPostFeedbackPresignedUrl.mockResolvedValue(presigned);

    await uploadFeedbackImageToS3('file:///a', mime);

    expect(mockPostFeedbackPresignedUrl).toHaveBeenCalledWith(ext);
  });

  it('multipart POST로 올리고 file 필드가 마지막이다 (S3 규약)', async () => {
    mockPostFeedbackPresignedUrl.mockResolvedValue(presigned);

    await uploadFeedbackImageToS3('file:///a.jpg', 'image/jpeg');

    const [url, init] = s3Call();
    expect(url).toBe('https://s3/bucket');
    expect(init.method).toBe('POST');
    const entries = init.body.entries;
    expect(entries[entries.length - 1][0]).toBe('file');
  });

  it('발급이 실패하면 업로드를 시도하지 않는다', async () => {
    mockPostFeedbackPresignedUrl.mockResolvedValue({});

    await expect(
      uploadFeedbackImageToS3('file:///a.jpg', 'image/jpeg'),
    ).rejects.toThrow('Pre-signed URL 요청 실패');
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

describe('신고 증거 이미지 (presigned POST)', () => {
  const presigned = {
    uploadUrl: 'https://s3/bucket',
    fields: {key: 'reports/abc.png', 'Content-Type': 'image/png', policy: 'p'},
    mediaKey: 'reports/abc.png',
  };

  it('reports/ mediaKey를 돌려준다 (신고 생성의 imageKey로 그대로 쓴다)', async () => {
    mockPostReportPresignedUrl.mockResolvedValue(presigned);

    await expect(
      uploadReportImageToS3('file:///a.png', 'image/png'),
    ).resolves.toBe('reports/abc.png');
    expect(mockPostReportPresignedUrl).toHaveBeenCalledWith('png');
    expect(mockPostFeedbackPresignedUrl).not.toHaveBeenCalled();
  });

  it('발급이 실패하면 업로드를 시도하지 않는다', async () => {
    mockPostReportPresignedUrl.mockResolvedValue({});

    await expect(
      uploadReportImageToS3('file:///a.png', 'image/png'),
    ).rejects.toThrow('Pre-signed URL 요청 실패');
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
