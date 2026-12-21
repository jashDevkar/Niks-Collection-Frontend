// Delivery links for product media stored on Cloudinary. The stored URL is the original;
// these ask Cloudinary for a resized, browser-friendly copy instead. Other links (like the
// sample photos in /public) are returned unchanged.
const isCloudinary = (url) => typeof url === "string" && url.startsWith("https://res.cloudinary.com/");
const withTransform = (url, t) => url.replace("/upload/", `/upload/${t}/`);

// imageUrl(url, { width: 600 }) → best format and quality for the browser, scaled down.
// With both width and height the photo is cropped to fill that box.
export function imageUrl(url, { width, height } = {}) {
  if (!isCloudinary(url)) return url;
  const crop = width && height ? "c_fill" : width || height ? "c_limit" : null;
  const t = ["f_auto", "q_auto", crop, width && `w_${width}`, height && `h_${height}`].filter(Boolean).join(",");
  return withTransform(url, t);
}

// An MP4 copy, which plays in every browser (iPhone clips often don't without converting).
export function videoUrl(url) {
  if (!isCloudinary(url)) return url;
  return withTransform(url, "q_auto").replace(/\.\w+$/, ".mp4");
}
