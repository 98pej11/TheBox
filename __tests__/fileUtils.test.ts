/**
 * 파일/URI 유틸 회귀 테스트
 *
 * expo-camera가 주는 uri는 이미 file://로 시작한다. 여기에 또 붙이면
 * file://file:///... 이 되어 업로드가 조용히 실패한다.
 */
import {
  toFileUri,
  getMimeTypeFromPath,
  generateFileName,
} from '../src/utils/fileUtils';

describe('toFileUri', () => {
  it('이미 file://로 시작하면 그대로 둔다 (이중 접두사 방지)', () => {
    expect(toFileUri('file:///var/mobile/a.jpg')).toBe('file:///var/mobile/a.jpg');
  });

  it('맨 경로에는 file://를 붙인다', () => {
    expect(toFileUri('/var/mobile/a.jpg')).toBe('file:///var/mobile/a.jpg');
  });
});

describe('getMimeTypeFromPath', () => {
  it.each([
    ['photo.jpg', 'image/jpeg'],
    ['photo.jpeg', 'image/jpeg'],
    ['photo.png', 'image/png'],
    ['photo.gif', 'image/gif'],
    ['photo.webp', 'image/webp'],
    ['photo.heic', 'image/heic'],
    ['clip.mp4', 'video/mp4'],
    ['clip.mov', 'video/quicktime'],
    ['clip.avi', 'video/x-msvideo'],
  ])('%s → %s', (path, mime) => {
    expect(getMimeTypeFromPath(path)).toBe(mime);
  });

  it('대문자 확장자도 같게 본다 (iOS가 .JPG를 준다)', () => {
    expect(getMimeTypeFromPath('IMG_0001.JPG')).toBe('image/jpeg');
    expect(getMimeTypeFromPath('IMG_0001.HEIC')).toBe('image/heic');
  });

  it('경로에 점이 여러 개여도 마지막 확장자를 본다', () => {
    expect(getMimeTypeFromPath('/a.b/c.d/photo.final.png')).toBe('image/png');
  });

  it('모르는/없는 확장자는 image/jpeg로 떨어진다', () => {
    expect(getMimeTypeFromPath('file.xyz')).toBe('image/jpeg');
    expect(getMimeTypeFromPath('noextension')).toBe('image/jpeg');
  });
});

describe('generateFileName', () => {
  it.each([
    ['image/jpeg', /^photo_\d+_[a-z0-9]+\.jpg$/],
    ['image/png', /^photo_\d+_[a-z0-9]+\.png$/],
    ['image/heic', /^photo_\d+_[a-z0-9]+\.heic$/],
    ['video/mp4', /^video_\d+_[a-z0-9]+\.mp4$/],
    ['video/quicktime', /^video_\d+_[a-z0-9]+\.mov$/],
  ])('%s → 접두사와 확장자가 맞는다', (mime, pattern) => {
    expect(generateFileName(mime)).toMatch(pattern);
  });

  it('모르는 image/* 는 jpg로 떨어진다', () => {
    expect(generateFileName('image/tiff')).toMatch(/^photo_\d+_[a-z0-9]+\.jpg$/);
  });

  it('모르는 video/* 는 mp4로 떨어진다', () => {
    expect(generateFileName('video/webm')).toMatch(/^video_\d+_[a-z0-9]+\.mp4$/);
  });

  it('이미지도 비디오도 아니면 file_ 접두사', () => {
    expect(generateFileName('application/pdf')).toMatch(
      /^file_\d+_[a-z0-9]+\.jpg$/,
    );
  });

  it('연달아 불러도 서로 다른 이름이 나온다 (업로드 키 충돌 방지)', () => {
    const names = new Set(
      Array.from({length: 50}, () => generateFileName('image/jpeg')),
    );
    expect(names.size).toBe(50);
  });
});
