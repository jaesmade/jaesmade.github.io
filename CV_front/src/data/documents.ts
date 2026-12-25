export const resumeFile = "Josh-Andrew-Esmade-Resume.pdf";
export const resumeUrl = import.meta.env.BASE_URL + resumeFile;

export const previewImage = (file: string, thumb = false) =>
  import.meta.env.BASE_URL + file.replace(/\.pdf$/, thumb ? "-thumb.webp" : ".webp");
