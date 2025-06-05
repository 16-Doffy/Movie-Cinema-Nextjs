"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Calendar,
  Percent,
  Tag,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

const API_BASE = "https://68352d96cd78db2058c0793b.mockapi.io/Promotion";

export default function PromotionsManagementPage() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    detail: "",
    discount_level: "",
    start_time: "",
    end_time: "",
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch promotions
  const fetchPromotions = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_BASE);
      const data = await response.json();
      setPromotions(data);
    } catch (error) {
      console.error("Error fetching promotions:", error);
      setError("Failed to load promotions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  // Handle form submission
  const handleSubmit = async () => {
    // Basic validation
    if (
      !formData.title ||
      !formData.discount_level ||
      !formData.start_time ||
      !formData.end_time
    ) {
      setError("Please fill in all required fields");
      return;
    }

    setSubmitLoading(true);
    setError("");

    try {
      const method = editingPromotion ? "PUT" : "POST";
      const url = editingPromotion
        ? `${API_BASE}/${editingPromotion.promotion_id}`
        : API_BASE;

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchPromotions();
        setIsModalOpen(false);
        setEditingPromotion(null);
        setFormData({
          title: "",
          detail: "",
          discount_level: "",
          start_time: "",
          end_time: "",
        });
      } else {
        throw new Error("Failed to save promotion");
      }
    } catch (error) {
      console.error("Error saving promotion:", error);
      setError("Failed to save promotion");
    } finally {
      setSubmitLoading(false);
    }
  };

  // Handle delete
  const handleDelete = async (promotionId) => {
    if (!window.confirm("Are you sure you want to delete this promotion?"))
      return;

    try {
      const response = await fetch(`${API_BASE}/${promotionId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchPromotions();
      } else {
        throw new Error("Failed to delete promotion");
      }
    } catch (error) {
      console.error("Error deleting promotion:", error);
      setError("Failed to delete promotion");
    }
  };

  // Handle edit
  const handleEdit = (promotion) => {
    setEditingPromotion(promotion);
    setFormData({
      title: promotion.title || "",
      detail: promotion.detail || "",
      discount_level: promotion.discount_level || "",
      start_time: promotion.start_time || "",
      end_time: promotion.end_time || "",
    });
    setIsModalOpen(true);
  };

  // Get promotion status
  const getPromotionStatus = (startTime, endTime) => {
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (now < start)
      return { status: "upcoming", color: "text-blue-600", icon: Clock };
    if (now > end)
      return { status: "expired", color: "text-gray-500", icon: XCircle };
    return { status: "active", color: "text-green-600", icon: CheckCircle };
  };

  // Filter promotions
  const filteredPromotions = promotions.filter(
    (promotion) =>
      promotion.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      promotion.detail?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-galaxy-gradient relative overflow-hidden">
      {/* Animated background patterns */}
      <div className="absolute inset-0 bg-bubble-pattern animate-bubble-shift opacity-40"></div>
      <div className="absolute inset-0 bg-stars-pattern animate-pulse-slow opacity-20"></div>

      <div className="relative z-10 p-8 space-y-8">
        {/* Header */}
        <div className="glass-effect-ultra rounded-2xl p-8 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Promotions Management</h1>
              <p className="text-muted-foreground text-lg">
                Manage promotional campaigns, discounts, and special offers
              </p>
            </div>
            <div className="animate-float">
              <Tag className="w-16 h-16 text-primary opacity-80" />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="glass-effect rounded-xl p-6 animate-fade-in animation-delay-200">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input
                type="text"
                placeholder="Search promotions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <button
              onClick={() => {
                setEditingPromotion(null);
                setFormData({
                  title: "",
                  detail: "",
                  discount_level: "",
                  start_time: "",
                  end_time: "",
                });
                setIsModalOpen(true);
              }}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:opacity-90 transition-all duration-300 hover-lift font-semibold"
            >
              <Plus className="w-5 h-5" />
              Add Promotion
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="glass-effect border border-destructive/50 rounded-xl p-4 animate-fade-in">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Promotions Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="glass-effect rounded-xl p-6 animate-shimmer"
              >
                <div className="space-y-4">
                  <div className="h-6 bg-muted rounded animate-pulse"></div>
                  <div className="h-4 bg-muted rounded animate-pulse"></div>
                  <div className="h-4 bg-muted rounded animate-pulse w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPromotions.map((promotion, index) => {
              const statusInfo = getPromotionStatus(
                promotion.start_time,
                promotion.end_time
              );
              const StatusIcon = statusInfo.icon;

              return (
                <div
                  key={promotion.promotion_id}
                  className="glass-effect rounded-xl p-6 hover-lift animate-fade-in hover:glass-effect-neon transition-all duration-300"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <StatusIcon className={`w-5 h-5 ${statusInfo.color}`} />
                      <span
                        className={`text-sm font-medium capitalize ${statusInfo.color}`}
                      >
                        {statusInfo.status}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(promotion)}
                        className="p-2 text-muted-foreground hover:text-primary transition-colors duration-200"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(promotion.promotion_id)}
                        className="p-2 text-muted-foreground hover:text-destructive transition-colors duration-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-2">
                    {promotion.title}
                  </h3>

                  <p className="text-muted-foreground mb-4 line-clamp-3 text-sm">
                    {promotion.detail}
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Percent className="w-4 h-4 text-primary" />
                      <span className="text-sm text-foreground">
                        <span className="font-semibold text-primary text-lg">
                          {promotion.discount_level}%
                        </span>{" "}
                        off
                      </span>
                    </div>

                    {promotion.start_time && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {new Date(promotion.start_time).toLocaleDateString()}{" "}
                          -{" "}
                          {promotion.end_time
                            ? new Date(promotion.end_time).toLocaleDateString()
                            : "Ongoing"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filteredPromotions.length === 0 && (
          <div className="glass-effect rounded-xl p-12 text-center animate-fade-in">
            <Tag className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-medium text-foreground mb-2">
              {searchTerm ? "No promotions found" : "No promotions yet"}
            </h3>
            <p className="text-muted-foreground mb-6">
              {searchTerm
                ? "Try adjusting your search terms"
                : "Create your first promotion to get started"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => {
                  setEditingPromotion(null);
                  setFormData({
                    title: "",
                    detail: "",
                    discount_level: "",
                    start_time: "",
                    end_time: "",
                  });
                  setIsModalOpen(true);
                }}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:opacity-90 transition-all duration-300 hover-lift font-semibold"
              >
                Create Promotion
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-effect-ultra rounded-2xl p-8 w-full max-w-md animate-fade-in-up">
            <h2 className="text-2xl font-bold text-foreground mb-6">
              {editingPromotion ? "Edit Promotion" : "Create New Promotion"}
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description
                </label>
                <textarea
                  value={formData.detail}
                  onChange={(e) =>
                    setFormData({ ...formData, detail: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground resize-none"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Discount Level (%) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.discount_level}
                  onChange={(e) =>
                    setFormData({ ...formData, discount_level: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Start Date *
                </label>
                <input
                  type="datetime-local"
                  value={formData.start_time}
                  onChange={(e) =>
                    setFormData({ ...formData, start_time: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  End Date *
                </label>
                <input
                  type="datetime-local"
                  value={formData.end_time}
                  onChange={(e) =>
                    setFormData({ ...formData, end_time: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-6 py-3 border border-border rounded-lg text-foreground hover:bg-accent transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitLoading}
                  className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-all duration-300 disabled:opacity-50 font-semibold"
                >
                  {submitLoading
                    ? "Saving..."
                    : editingPromotion
                    ? "Update"
                    : "Create"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
