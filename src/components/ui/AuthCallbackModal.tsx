import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "react-oidc-context";

type AuthCallbackModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const AuthCallbackModal = ({ isOpen, onClose }: AuthCallbackModalProps) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const auth = useAuth();
  const [message, setMessage] = useState("");
  const [type, setType] = useState("info");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const error = searchParams.get("error");
    const errorDesc = searchParams.get("error_description");
    const code = searchParams.get("code");

    if (error) {
      let errorMessage = "An error occurred during login.";
      if (errorDesc) {
        // Decode URL-encoded error description
        const decodedError = decodeURIComponent(errorDesc.replace(/\+/g, " "));
        // Check if it's the specific PreSignUp email error and replace with friendly message
        if (
          decodedError.includes(
            "PreSignUp failed with error Email already in use"
          )
        ) {
          errorMessage = "Email already in use. Try to login with username.";
        } else {
          errorMessage = decodedError;
        }
      }
      setMessage(errorMessage);
      setType("error");
      setIsProcessing(true);
      // Auto redirect after 3 seconds
      const timeoutId = setTimeout(() => {
        auth.signinRedirect();
      }, 3000);
      return () => clearTimeout(timeoutId);
    } else if (code) {
      setMessage("Login successful!");
      setType("success");
      setIsProcessing(true);
      // Auto redirect to home after 2 seconds
      const timeoutId = setTimeout(() => {
        router.push("/");
        onClose();
      }, 2000);
      return () => clearTimeout(timeoutId);
    } else {
      setMessage("Invalid callback request");
      setType("error");
    }
  }, [isOpen, searchParams, auth, router, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-black border-2 border-red-500 rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-lg font-semibold text-white">
              {type === "success" ? "Success" : "Notification"}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ×
          </button>
        </div>
        <div className="mb-6">
          <p
            className={`text-sm ${
              type === "success" ? "text-green-400" : "text-red-400"
            }`}
          >
            {message}
          </p>
        </div>
        <div className="flex justify-end space-x-3">
          {type === "error" && (
            <button
              onClick={() => auth.signinRedirect()}
              className="border border-red-500 text-red-400 px-4 py-2 rounded hover:bg-red-500 hover:text-white"
            >
              Try again
            </button>
          )}
          <button
            onClick={onClose}
            className={
              type === "success"
                ? "bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
                : "bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
            }
          >
            {isProcessing ? "Redirecting..." : "Close"}
          </button>
        </div>
        {isProcessing && (
          <div className="mt-4 text-center">
            <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-red-500"></div>
            <p className="text-xs text-gray-400 mt-2">
              {type === "success"
                ? "Redirecting to homepage..."
                : "Redirecting to login..."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthCallbackModal;
