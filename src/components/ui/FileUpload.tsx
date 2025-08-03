import React, { useState, useRef, useEffect } from "react";
import { Button } from "./button";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { uploadToCloudinary } from "@/lib/cloudinary";

interface FileUploadProps {
  onUpload: (url: string) => void;
  onRemove?: () => void;
  currentUrl?: string;
  label?: string;
  accept?: string;
  maxSize?: number; // in MB
  className?: string;
}

export function FileUpload({
  onUpload,
  onRemove,
  currentUrl,
  label = "Upload Image",
  accept = "image/*",
  maxSize = 5, // 5MB default
  className = "",
}: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    currentUrl || null
  );
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Watch for changes in currentUrl prop and update previewUrl accordingly
  useEffect(() => {
    setPreviewUrl(currentUrl || null);
    setError(null);
    // Reset file input when currentUrl changes
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [currentUrl]);

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    // Validate file size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`File size must be less than ${maxSize}MB`);
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      // Create preview
      const preview = URL.createObjectURL(file);
      setPreviewUrl(preview);

      // Upload to Cloudinary
      const uploadedUrl = await uploadToCloudinary(file);

      // Clean up preview URL
      URL.revokeObjectURL(preview);

      // Set the uploaded URL
      setPreviewUrl(uploadedUrl);
      onUpload(uploadedUrl);
    } catch (err) {
      setError("Upload failed. Please try again.");
      setPreviewUrl(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onRemove?.();
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">{label}</label>

        {/* File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading}
        />

        {/* Upload Area */}
        {!previewUrl && (
          <div
            onClick={handleClick}
            className={`
              border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer
              hover:border-primary/50 hover:bg-muted/20 transition-colors
              ${isUploading ? "opacity-50 cursor-not-allowed" : ""}
            `}
          >
            <div className="space-y-2">
              <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  {isUploading ? "Uploading..." : "Click to upload"}
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG, GIF up to {maxSize}MB
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Preview */}
        {previewUrl && (
          <div className="relative">
            <div className="relative rounded-lg overflow-hidden border border-border">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-48 object-cover"
              />
              <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center">
                <div className="opacity-0 hover:opacity-100 transition-opacity space-x-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleClick}
                    disabled={isUploading}
                  >
                    <ImageIcon className="h-4 w-4 mr-1" />
                    Change
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleRemove}
                    disabled={isUploading}
                  >
                    <X className="h-4 w-4 mr-1" />
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {/* Upload Progress */}
        {isUploading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            Uploading to Cloudinary...
          </div>
        )}
      </div>
    </div>
  );
}
