
"use client";

import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";

import { createPostThunk } from "@/redux/features/post/postThunks";
import { resetPostState } from "@/redux/features/post/postSlice";
import {
  getMyPostById,
  updatePost,
  uploadPostImage,
} from "@/lib/postApi";

const MAX_IMAGES = 5;

const CATEGORIES = [
  "Community Support",
  "Medical",
  "Education",
  "Food and Essentials",
  "Environment",
  "Blood Donation",
  "Animal Welfare",
  "Other",
];

function toLocalDateTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return local.toISOString().slice(0, 16);
}

export default function useCreatePost(editPostId = null) {
  const dispatch = useDispatch();
  const router = useRouter();

  const profile = useSelector((state) => state.user?.profile);

  const userId = profile?._id || profile?.id;

  const [type, setType] = useState("event");
  const [category, setCategory] = useState("");
  const [images, setImages] = useState([]);
  const [initialValues, setInitialValues] = useState({});
  const [loadingPost, setLoadingPost] = useState(Boolean(editPostId));
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState("");
  const [success, setSuccess] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);

  const isEditing = Boolean(editPostId);
  const loading = loadingPost || uploading || submitting;

  useEffect(() => {
    if (!editPostId) {
      setLoadingPost(false);
      return;
    }

    let active = true;

    async function loadPost() {
      setLoadingPost(true);
      setLocalError("");

      try {
        const post = await getMyPostById(editPostId);

        if (!active) return;

        if (!["event", "donation_request"].includes(post.type)) {
          throw new Error("Unsupported post type.");
        }

        const details =
          post.type === "event"
            ? post.eventDetails || {}
            : post.donationDetails || {};

        const existingCategory = details.category || "";

        const existingImages = [
          ...new Set(
            [
              post.coverImage,
              ...(Array.isArray(post.images) ? post.images : []),
            ].filter(
              (image) => typeof image === "string" && image.trim()
            )
          ),
        ].slice(0, MAX_IMAGES);

        const startAt = toLocalDateTime(details.startAt);
        const endAt = toLocalDateTime(details.endAt);

        setType(post.type);

        setCategory(
          CATEGORIES.includes(existingCategory)
            ? existingCategory
            : "Other"
        );

        setImages(existingImages);

        setInitialValues({
          title: post.title || "",
          description: post.description || "",
          location: details.location || details.address || "",
          eventDate: startAt.slice(0, 10),
          startTime: startAt.slice(11, 16),
          endTime: endAt.slice(11, 16),
          goal: details.goalAmount ?? "",
          customCategory: CATEGORIES.includes(existingCategory)
            ? ""
            : existingCategory,
        });
      } catch (err) {
        if (active) {
          setLocalError(err.message || "Unable to load this post.");
        }
      } finally {
        if (active) setLoadingPost(false);
      }
    }

    loadPost();

    return () => {
      active = false;
    };
  }, [editPostId]);

  const changeType = useCallback(
    (value) => {
      if (isEditing) return;

      setType(value);
      setCategory("");
      setLocalError("");
      setSuccess(false);
      setPendingPayload(null);
      dispatch(resetPostState());
    },
    [dispatch, isEditing]
  );

  const buildPostData = (formData) => {
    const title = formData.get("title")?.trim();
    const description = formData.get("description")?.trim();
    const location = formData.get("location")?.trim();

    const finalCategory =
      category === "Other"
        ? formData.get("customCategory")?.trim()
        : category;

    if (!title || !description || !location || !finalCategory) {
      throw new Error("Please complete all required fields.");
    }

    if (finalCategory.length > 60) {
      throw new Error("Category cannot exceed 60 characters.");
    }

    if (description.length < 20) {
      throw new Error("Description must contain at least 20 characters.");
    }

    if (type === "event") {
      const date = formData.get("eventDate");
      const startTime = formData.get("startTime");
      const endTime = formData.get("endTime");

      if (!date || !startTime || !endTime) {
        throw new Error("Please complete the event schedule.");
      }

      const startAt = new Date(`${date}T${startTime}`);
      const endAt = new Date(`${date}T${endTime}`);

      if (
        Number.isNaN(startAt.getTime()) ||
        Number.isNaN(endAt.getTime()) ||
        endAt <= startAt
      ) {
        throw new Error("Please enter a valid event schedule.");
      }

      return {
        type: "event",
        title,
        description,
        eventDetails: {
          category: finalCategory,
          location,
          address: location,
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
        },
      };
    }

    const goalAmount = Number(formData.get("goal"));

    if (!Number.isFinite(goalAmount) || goalAmount <= 0) {
      throw new Error("Please enter a valid fundraising goal.");
    }

    return {
      type: "donation_request",
      title,
      description,
      donationDetails: {
        goalAmount,
        currency: "BDT",
        category: finalCategory,
        location,
      },
    };
  };

  const submitPost = useCallback(
    (event) => {
      event.preventDefault();

      if (loading) return;

      setLocalError("");
      setSuccess(false);

      try {
        const postData = buildPostData(
          new FormData(event.currentTarget)
        );

        const fileImages = images.filter(
          (item) =>
            typeof File !== "undefined" && item instanceof File
        );

        const existingImages = images.filter(
          (item) => typeof item === "string" && item.trim()
        );

        if (images.length > MAX_IMAGES) {
          throw new Error("You can upload a maximum of 5 images.");
        }

        setPendingPayload({
          postData,
          existingImages,
          fileImages,
        });
      } catch (err) {
        setLocalError(
          err.message || "Please check your post details."
        );
      }
    },
    [images, loading, category, type]
  );

  const confirmSubmit = useCallback(async () => {
    if (!pendingPayload || loading) return;

    if (!userId) {
      setLocalError("Unable to identify your account. Please refresh and try again.");
      return;
    }

    setLocalError("");
    setUploading(true);

    try {
      const uploadedImages = await Promise.all(
        pendingPayload.fileImages.map((file) =>
          uploadPostImage(file)
        )
      );

      const finalImages = [
        ...pendingPayload.existingImages,
        ...uploadedImages,
      ].slice(0, MAX_IMAGES);

      const postData = {
        ...pendingPayload.postData,
        images: finalImages,
        coverImage: finalImages[0] || "",
      };

      setSubmitting(true);

      if (isEditing) {
        await updatePost(editPostId, postData);
      } else {
        await dispatch(createPostThunk(postData)).unwrap();
      }

      setSuccess(true);
      setPendingPayload(null);

      if (!isEditing) {
        setImages([]);
        setCategory("");
        setType("event");
        setInitialValues({});
        dispatch(resetPostState());
      }

      router.replace(`/user/${userId}/dashboard`);
      router.refresh();
    } catch (err) {
      setLocalError(
        typeof err === "string"
          ? err
          : err.message || "Unable to submit your post."
      );
    } finally {
      setUploading(false);
      setSubmitting(false);
    }
  }, [
    pendingPayload,
    loading,
    isEditing,
    editPostId,
    dispatch,
    router,
    userId,
  ]);

  const cancelConfirmation = useCallback(() => {
    if (loading) return;

    setPendingPayload(null);
    setLocalError("");
  }, [loading]);

  return {
    type,
    setType: changeType,
    category,
    setCategory,
    images,
    setImages,
    initialValues,
    isEditing,
    loading,
    loadingPost,
    error: localError,
    success,
    submitPost,
    confirmSubmit,
    cancelConfirmation,
    showConfirmation: Boolean(pendingPayload),
    setLocalError,
  };
}
