export const toPosixPath = (path: string): string => path.replaceAll("\\", "/");

export const getFileBasename = (filename: string): string => toPosixPath(filename).split("/").pop() ?? filename;

const TEST_FILE_PATTERN = /\.(test|spec)\.[cm]?[jt]sx?$/;

export const isTestFile = (filename: string): boolean => TEST_FILE_PATTERN.test(filename);

export const getTestSubjectName = (filename: string): string =>
  getFileBasename(filename).replace(TEST_FILE_PATTERN, "");

export const isTsxFile = (filename: string): boolean => filename.endsWith(".tsx");
