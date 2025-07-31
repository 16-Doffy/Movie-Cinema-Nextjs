"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Spinner from "@/components/ui/Spinner";
import {
  Building2,
  Plus,
  Edit,
  X,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import {
  CinemaRoom,
  CreateCinemaRoomDto,
  UpdateCinemaRoomDto,
} from "@/api/modules/cinema-rooms";

interface RoomFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCinemaRoomDto | UpdateCinemaRoomDto) => Promise<void>;
  editingRoom?: CinemaRoom | null;
  loading?: boolean;
}

export default function RoomForm({
  isOpen,
  onClose,
  onSubmit,
  editingRoom,
  loading = false,
}: RoomFormProps) {
  const [formData, setFormData] = useState<CreateCinemaRoomDto>({
    cinema_room_name: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [globalError, setGlobalError] = useState("");

  // Reset form when editing room changes
  useEffect(() => {
    if (editingRoom) {
      setFormData({
        cinema_room_name: editingRoom.cinema_room_name,
      });
    } else {
      setFormData({
        cinema_room_name: "",
      });
    }
    setErrors({});
    setTouched({});
  }, [editingRoom, isOpen]);

  // Validation
  const validateField = (name: string, value: string) => {
    switch (name) {
      case "cinema_room_name":
        if (!value.trim()) {
          return "Room name is required";
        }
        if (value.trim().length < 2) {
          return "Room name must be at least 2 characters";
        }
        if (value.trim().length > 50) {
          return "Room name must be less than 50 characters";
        }
        return "";
      default:
        return "";
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target;
  setFormData((prev) => ({ ...prev, [name]: value }));
  setErrors((prev) => ({ ...prev, [name]: "" }));
  setGlobalError(""); // clear backend error on input
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key as keyof typeof formData]);
      if (error) {
        newErrors[key] = error;
      }
    });

    setErrors(newErrors);
    setTouched({ cinema_room_name: true });

    if (Object.keys(newErrors).length === 0) {
      try {
        await onSubmit(formData);
        setGlobalError(""); // Clear error if successful
      } catch (err: any) {
        setGlobalError(err.message || "Something went wrong");
      }
    }
  };


  const handleClose = () => {
    setFormData({ cinema_room_name: "" });
    setErrors({});
    setTouched({});
    onClose();
  };

  if (!isOpen) return null;

  const isValid = !errors.cinema_room_name && formData.cinema_room_name.trim() && !globalError;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto relative overflow-hidden">
        {/* Header */}
        <CardHeader className="relative bg-gradient-to-r from-red-600/10 via-rose-600/10 to-red-600/10 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-600/20">
                {editingRoom ? (
                  <Edit className="h-5 w-5 text-red-400" />
                ) : (
                  <Plus className="h-5 w-5 text-red-400" />
                )}
              </div>
              <div>
                <CardTitle className="text-xl">
                  {editingRoom ? "Edit Cinema Room" : "Create Cinema Room"}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {editingRoom
                    ? "Update the cinema room information"
                    : "Add a new cinema room to your theater"}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              disabled={loading}
              aria-label="Close form"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <CardContent className="p-6 space-y-6">
            {/* Room Name Field */}
            <div className="space-y-2">
              <label
                htmlFor="cinema_room_name"
                className="text-sm font-medium flex items-center gap-2"
              >
                <Building2 className="h-4 w-4 text-red-500" />
                Room Name
                <span className="text-red-500">*</span>
              </label>
              <Input
                id="cinema_room_name"
                name="cinema_room_name"
                type="text"
                value={formData.cinema_room_name}
                onChange={handleInputChange}
                onBlur={handleBlur}
                placeholder="Enter room name (e.g., Room A, Hall 1, IMAX Theater)"
                className={`transition-all ${
                  (errors.cinema_room_name && touched.cinema_room_name) || globalError
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : isValid
                    ? "border-green-500 focus:border-green-500 focus:ring-green-500/20"
                    : ""
                }`}
                disabled={loading}
                autoFocus
              />

              {/* Field Status */}
              <div className="flex items-center gap-2 min-h-[20px]">
                {errors.cinema_room_name && touched.cinema_room_name ? (
                  <>
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm text-red-500">
                      {errors.cinema_room_name}
                    </span>
                  </>
                ) : globalError ? (
                  <>
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm text-red-500">{globalError}</span>
                  </>
                ) : isValid ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600">
                      Room name looks good!
                    </span>
                  </>
                ) : touched.cinema_room_name ? (
                  <>
                    <AlertCircle className="h-4 w-4 text-amber-500" />
                    <span className="text-sm text-muted-foreground">
                      Please enter a room name
                    </span>
                  </>
                ) : null}
              </div>

            </div>

            {/* Preview */}
            {formData.cinema_room_name.trim() && (
              <div className="p-4 rounded-lg bg-gradient-to-r from-red-50 to-rose-50 border border-red-100">
                <h4 className="text-sm font-medium text-red-800 mb-2">
                  Preview
                </h4>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-100">
                    <Building2 className="h-4 w-4 text-red-600" />
                  </div>
                  <div>
                    <p className="font-medium text-red-900">
                      {formData.cinema_room_name}
                    </p>
                    <p className="text-xs text-red-600">Cinema Room</p>
                  </div>
                  <Badge className="ml-auto bg-green-100 text-green-800 border-green-200">
                    {editingRoom ? "Updated" : "New"}
                  </Badge>
                </div>
              </div>
            )}
          </CardContent>

          {/* Actions */}
          <div className="flex gap-3 p-6 pt-0">
            <Button
              type="submit"
              disabled={loading || !isValid}
              aria-label={editingRoom ? "Update cinema room" : "Create cinema room"}
              className="flex-1 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Spinner />
                  <span>{editingRoom ? "Updating..." : "Creating..."}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {editingRoom ? (
                    <Edit className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>{editingRoom ? "Update Room" : "Create Room"}</span>
                </div>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
              aria-label="Cancel form"
              className="px-6"
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
