// Client-side Cloudinary upload utility
// Note: We don't import the cloudinary SDK here to avoid Node.js dependencies

// Upload file to Cloudinary
export const uploadToCloudinary = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append(
      "upload_preset",
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "ml_default"
    );
    formData.append(
      "cloud_name",
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || ""
    );

    fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    )
      .then((response) => response.json())
      .then((data) => {
        if (data.secure_url) {
          resolve(data.secure_url);
        } else {
          reject(new Error("Upload failed"));
        }
      })
      .catch((error) => {
        reject(error);
      });
  });
};

// Get public ID from URL
export const getPublicIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/v\d+\/([^/]+)\./);
  return match ? match[1] : null;
};
