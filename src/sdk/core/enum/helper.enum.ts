export enum ContentTypeEnum {
  // Images
  JPEG = 'image/jpeg',
  PNG = 'image/png',
  GIF = 'image/gif',
  WEBP = 'image/webp',
  SVG = 'image/svg+xml',
  BMP = 'image/bmp',
  TIFF = 'image/tiff',
  ICO = 'image/x-icon',
  AVIF = 'image/avif',
  HEIC = 'image/heic',
  HEIF = 'image/heif',


  // Documents
  PDF = 'application/pdf',
  DOC = 'application/msword',
  DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  XLS = 'application/vnd.ms-excel',
  XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  PPT = 'application/vnd.ms-powerpoint',
  PPTX = 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  TXT = 'text/plain',
  RTF = 'application/rtf',
  CSV = 'text/csv',
  JSON = 'application/json',
  XML = 'application/xml',
  HANDLEBARS = 'text/x-handlebars-template',

  // Archives
  ZIP = 'application/zip',
  GZIP = 'application/gzip',
  TAR = 'application/x-tar',
  RAR = 'application/vnd.rar',
  _7Z = 'application/x-7z-compressed',

  // Audio
  MP3 = 'audio/mpeg',
  WAV = 'audio/wav',
  OGG = 'audio/ogg',
  AAC = 'audio/aac',
  FLAC = 'audio/flac',

  // Video
  MP4 = 'video/mp4',
  WEBM = 'video/webm',
  AVI = 'video/x-msvideo',
  MOV = 'video/quicktime',
  MKV = 'video/x-matroska',

  // Fallback
  OCTET_STREAM = 'application/octet-stream',
}


export const AllowedContentTypes = {
  IMAGES: [
    ContentTypeEnum.JPEG,
    ContentTypeEnum.PNG,
    ContentTypeEnum.GIF,
    ContentTypeEnum.WEBP,
    ContentTypeEnum.SVG,
    ContentTypeEnum.BMP,
    ContentTypeEnum.TIFF,
    ContentTypeEnum.ICO,
    ContentTypeEnum.AVIF,
    ContentTypeEnum.HEIC,
    ContentTypeEnum.HEIF,
  ],

  RESUMES: [
    ContentTypeEnum.PDF,
    ContentTypeEnum.DOC,
    ContentTypeEnum.DOCX,
    ContentTypeEnum.RTF,
    ContentTypeEnum.TXT,
  ],

  DOCUMENTS: [
    ContentTypeEnum.PDF,
    ContentTypeEnum.DOC,
    ContentTypeEnum.DOCX,
    ContentTypeEnum.XLS,
    ContentTypeEnum.XLSX,
    ContentTypeEnum.PPT,
    ContentTypeEnum.PPTX,
    ContentTypeEnum.TXT,
    ContentTypeEnum.RTF,
    ContentTypeEnum.CSV,
    ContentTypeEnum.JSON,
    ContentTypeEnum.XML,
    ContentTypeEnum.HANDLEBARS,
  ],

  ARCHIVES: [
    ContentTypeEnum.ZIP,
    ContentTypeEnum.GZIP,
    ContentTypeEnum.TAR,
    ContentTypeEnum.RAR,
    ContentTypeEnum._7Z,
  ],

  AUDIO: [
    ContentTypeEnum.MP3,
    ContentTypeEnum.WAV,
    ContentTypeEnum.OGG,
    ContentTypeEnum.AAC,
    ContentTypeEnum.FLAC,
  ],

  VIDEO: [
    ContentTypeEnum.MP4,
    ContentTypeEnum.WEBM,
    ContentTypeEnum.AVI,
    ContentTypeEnum.MOV,
    ContentTypeEnum.MKV,
  ],
};
