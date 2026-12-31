import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useMemo, useRef, useState } from "react";
import { getProductCategories } from "../../../services/productService";
import default_thumbnail from "../../../assets/products/defaults/default-product-img.jpg";
import { TrashIcon, UploadCloudIcon } from "../../common/Icons";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const DEFAULT_VALUES = {
  thumbnail: undefined,
  title: "",
  slug: "",
  price: "",
  category: "",
  description: "",
  status: "active",
};

const productSchema = z.object({
  thumbnail: z
    .any()
    .optional()
    .refine(
      (files) => !files || files.length === 0 || files[0].size <= MAX_FILE_SIZE,
      { message: "Image must be 5MB or smaller" }
    )
    .refine(
      (files) =>
        !files ||
        files.length === 0 ||
        ACCEPTED_IMAGE_TYPES.includes(files[0].type),
      { message: "Only JPEG, PNG, and WebP images are allowed" }
    ),
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(120, "Title must be 120 characters or less"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be lowercase letters, numbers, and hyphens only"
    )
    .optional()
    .or(z.literal("")),
  price: z.coerce
    .number({ invalid_type_error: "Price must be a valid number" })
    .positive("Price must be greater than 0"),
  category: z.string().min(1, "Please select a category"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be 2000 characters or less"),
  status: z.enum(["active", "inactive"]),
});

function buildFileList(file) {
  if (typeof DataTransfer === "undefined") return undefined;
  const dt = new DataTransfer();
  dt.items.add(file);
  return dt.files;
}

function extractThumbnailUrl(payload) {
  if (!payload || typeof payload !== "object") return "";
  return (
    payload.thumbnail ||
    payload.thumbnailUrl ||
    payload.data?.thumbnail ||
    payload.data?.thumbnailUrl ||
    payload.product?.thumbnail ||
    ""
  );
}

export default function ProductForm({ onSubmitForm, initialData, editMode }) {
  const [productCategories, setProductCategories] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [currentThumbnail, setCurrentThumbnail] = useState(
    initialData?.thumbnail || ""
  );

  const fileInputRef = useRef(null);
  const sectionRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const { ref: registerThumbnailRef, ...thumbnailRegister } =
    register("thumbnail");

  const thumbnailFiles = watch("thumbnail");
  const selectedFile =
    thumbnailFiles instanceof FileList && thumbnailFiles.length > 0
      ? thumbnailFiles[0]
      : null;

  const previewUrl = useMemo(() => {
    if (!selectedFile) return null;
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const scrollToTop = () => {
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleRemoveThumbnail = () => {
    resetField("thumbnail", { defaultValue: undefined, keepError: false });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer?.files?.[0];
    if (!droppedFile) return;

    const fileList = buildFileList(droppedFile);
    if (fileList) {
      setValue("thumbnail", fileList, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  useEffect(() => {
    if (initialData) {
      reset({
        thumbnail: undefined,
        title: initialData.title ?? "",
        slug: initialData.slug ?? "",
        price: initialData.price ?? "",
        category: initialData.category ?? "",
        description: initialData.description ?? "",
        status: initialData.status ?? "active",
      });
      if (initialData.thumbnail) {
        setCurrentThumbnail(initialData.thumbnail);
      }
    } else {
      setCurrentThumbnail("");
    }
  }, [initialData, reset]);

  useEffect(() => {
    async function loadProductCategories() {
      try {
        const response = await getProductCategories();
        setProductCategories(response?.categories ?? response ?? []);
      } catch (err) {
        console.error(err);
      }
    }
    loadProductCategories();
  }, []);

  const onSubmit = async (data) => {
    setFeedback(null);

    const formData = new FormData();
    if (data.thumbnail?.[0]) {
      formData.append("thumbnail", data.thumbnail[0]);
    }
    formData.append("title", data.title);
    formData.append("slug", data.slug ?? "");
    formData.append("price", String(data.price));
    formData.append("category", data.category);
    formData.append("description", data.description);
    formData.append("status", data.status);

    try {
      let result = true;
      if (onSubmitForm) {
        result = await onSubmitForm(formData, data);
        if (result === false) {
          setFeedback({
            type: "error",
            message: editMode
              ? "Failed to update product. Please check your details."
              : "Failed to create product. Please check your details.",
          });
          scrollToTop();
          return;
        }
      } else {
        console.log("Validated data:", {
          ...data,
          thumbnail: data.thumbnail?.[0],
        });
      }

      const returnedThumbnail = extractThumbnailUrl(result);
      if (returnedThumbnail) {
        setCurrentThumbnail(returnedThumbnail);
      }

      if (!editMode) {
        reset(DEFAULT_VALUES);
        setCurrentThumbnail("");
        if (fileInputRef.current) fileInputRef.current.value = "";
      } else {
        reset({
          thumbnail: undefined,
          title: data.title,
          slug: data.slug ?? "",
          price: data.price,
          category: data.category,
          description: data.description,
          status: data.status,
        });
        if (fileInputRef.current) fileInputRef.current.value = "";
      }

      setFeedback({
        type: "success",
        message: editMode
          ? "Product Updated Successfully"
          : "Product Created Successfully",
      });
      scrollToTop();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err?.response?.data?.message ||
          err?.message ||
          (editMode
            ? "Failed to update product."
            : "Failed to create product."),
      });
      scrollToTop();
    }
  };

  const showCurrentThumbnail = Boolean(editMode && currentThumbnail);
  const categories = Array.isArray(productCategories)
    ? productCategories
    : [];

  return (
    <div
      ref={sectionRef}
      className={
        showCurrentThumbnail
          ? "mt-4 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]"
          : "mt-4 max-w-2xl"
      }
    >
      <section className="card overflow-hidden">
        <div className="card-title">
          <h2>Product Details</h2>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5 p-5"
        >
          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-tile border-2 px-4 py-3 text-body-md font-semibold ${
                feedback.type === "success"
                  ? "border-badge-active-border bg-badge-active-bg text-badge-active-text"
                  : "border-edge bg-surface-muted text-danger"
              }`}
            >
              {feedback.message}
            </div>
          )}

          {/* Thumbnail Dropzone + Preview */}
          <div>
            <label htmlFor="thumbnail" className="field-label">
              Thumbnail
            </label>

            <input
              type="file"
              id="thumbnail"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              {...thumbnailRegister}
              ref={(el) => {
                registerThumbnailRef(el);
                fileInputRef.current = el;
              }}
            />

            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-tile border-2 border-dashed px-4 py-8 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                isDragging
                  ? "border-edge bg-hover"
                  : "border-input-border bg-input hover:bg-surface-muted"
              }`}
            >
              <UploadCloudIcon className="mb-2 h-9 w-9 text-muted" />
              <p className="text-body-md font-semibold text-strong">
                Upload a File
              </p>
              <p className="text-label-md text-muted">
                Drag and drop files here
              </p>
            </div>

            {previewUrl && selectedFile && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-tile border-2 border-edge bg-surface-muted p-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={previewUrl}
                    alt="Selected thumbnail preview"
                    className="h-12 w-12 shrink-0 rounded-control border-2 border-edge bg-surface object-cover"
                  />
                  <span className="truncate text-body-md font-medium text-strong">
                    {selectedFile.name}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-control border border-line bg-surface px-2.5 py-1 text-label-md text-muted">
                    {(selectedFile.size / (1024 * 1024)).toFixed(1)}MB
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveThumbnail}
                    aria-label="Remove selected thumbnail"
                    className="icon-box"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {errors.thumbnail && (
              <p className="mt-1 text-body-md text-danger">
                {errors.thumbnail.message}
              </p>
            )}
          </div>

          {/* Title */}
          <div>
            <label htmlFor="title" className="field-label">
              Title <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              id="title"
              placeholder="Enter title"
              {...register("title")}
              className="field bg-input"
            />
            {errors.title && (
              <p className="mt-1 text-body-md text-danger">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Slug */}
          <div>
            <label htmlFor="slug" className="field-label">
              Slug
            </label>
            <input
              type="text"
              id="slug"
              placeholder="enter-slug-here"
              {...register("slug")}
              className="field bg-input"
            />
            {errors.slug && (
              <p className="mt-1 text-body-md text-danger">
                {errors.slug.message}
              </p>
            )}
          </div>

          {/* Price & Category Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="price" className="field-label">
                Price <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                id="price"
                step="1"
                min="0"
                placeholder="0.00"
                {...register("price")}
                className="field bg-input"
              />
              {errors.price && (
                <p className="mt-1 text-body-md text-danger">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="category" className="field-label">
                Category <span className="text-danger">*</span>
              </label>
              <select
                id="category"
                {...register("category")}
                className="field bg-input"
              >
                <option value="" disabled>
                  Select a category
                </option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-body-md text-danger">
                  {errors.category.message}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="field-label">
              Description <span className="text-danger">*</span>
            </label>
            <textarea
              id="description"
              rows="4"
              placeholder="Write a brief description..."
              {...register("description")}
              className="field h-auto bg-input py-2.5"
            />
            {errors.description && (
              <p className="mt-1 text-body-md text-danger">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Status */}
          <div>
            <label htmlFor="status" className="field-label">
              Status <span className="text-danger">*</span>
            </label>
            <select
              id="status"
              {...register("status")}
              className="field bg-input"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            {errors.status && (
              <p className="mt-1 text-body-md text-danger">
                {errors.status.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button type="submit" disabled={isSubmitting} className="btn w-full">
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </section>

      {showCurrentThumbnail && (
        <aside className="card overflow-hidden">
          <div className="card-title">
            <h2>Current Thumbnail</h2>
          </div>
          <div className="p-5">
            <img
              src={currentThumbnail || default_thumbnail}
              alt={initialData?.title || "Current product thumbnail"}
              className="aspect-square w-full rounded-tile border-2 border-edge bg-surface-muted object-cover"
            />
          </div>
        </aside>
      )}
    </div>
  );
}