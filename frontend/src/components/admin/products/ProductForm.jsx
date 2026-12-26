import React, { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

const EMPTY_VALUES = {
  thumbnail: undefined,
  title: '',
  slug: '',
  price: '',
  category: '',
  description: '',
  status: 'active',
};

function createProductSchema(isEditMode) {
  const thumbnailSchema = z
    .any()
    .superRefine((files, ctx) => {
      const hasNewFile =
        typeof FileList !== 'undefined' &&
        files instanceof FileList &&
        files.length > 0;

      if (!hasNewFile) {
        if (!isEditMode) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Thumbnail image is required',
          });
        }
        return;
      }

      const file = files[0];
      if (file.size > MAX_FILE_SIZE) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Image must be 5MB or smaller',
        });
      }
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Only JPEG, PNG, and WebP images are allowed',
        });
      }
    });

  return z.object({
    thumbnail: thumbnailSchema,
    title: z
      .string()
      .trim()
      .min(2, 'Title must be at least 2 characters')
      .max(120, 'Title must be 120 characters or less'),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Slug must be lowercase letters, numbers, and hyphens only'
      ),
    price: z.coerce
      .number({ invalid_type_error: 'Price must be a valid number' })
      .positive('Price must be greater than 0'),
    category: z.string().min(1, 'Please select a category'),
    description: z
      .string()
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(2000, 'Description must be 2000 characters or less'),
    status: z.enum(['active', 'inactive']),
  });
}

function toFormValues(product) {
  if (!product) return EMPTY_VALUES;
  return {
    thumbnail: undefined,
    title: product.title ?? '',
    slug: product.slug ?? '',
    price: product.price ?? '',
    category: product.category ?? '',
    description: product.description ?? '',
    status: product.status === 'inactive' ? 'inactive' : 'active',
  };
}

export default function ProductForm({
  initialProduct = null,
  onSubmitForm,
  resetOnSuccess = true,
  onCancel,
}) {
  const isEditMode = Boolean(initialProduct?._id || initialProduct?.id);
  const schema = useMemo(() => createProductSchema(isEditMode), [isEditMode]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(initialProduct),
  });

  // Keep form synced when switching products or entering/exiting edit mode
  useEffect(() => {
    reset(toFormValues(initialProduct));
  }, [initialProduct, reset]);

  const watchedFiles = watch('thumbnail');
  const previewUrl = useMemo(() => {
    if (watchedFiles?.[0] instanceof File) {
      return URL.createObjectURL(watchedFiles[0]);
    }
    return initialProduct?.thumbnailUrl || '';
  }, [watchedFiles, initialProduct?.thumbnailUrl]);

  useEffect(() => {
    if (!(watchedFiles?.[0] instanceof File) || !previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [watchedFiles, previewUrl]);

  const onSubmit = async (data) => {
    const formData = new FormData();
    const newFile = data.thumbnail?.[0];

    if (newFile) {
      formData.append('thumbnail', newFile);
    }
    formData.append('title', data.title);
    formData.append('slug', data.slug);
    formData.append('price', String(data.price));
    formData.append('category', data.category);
    formData.append('description', data.description);
    formData.append('status', data.status);

    const result = onSubmitForm
      ? await onSubmitForm(formData, data, { isEditMode })
      : true;

    // Parent can return false (or throw) to keep form state on failure
    if (result !== false && resetOnSuccess) {
      reset(isEditMode ? toFormValues(data) : EMPTY_VALUES);
    }
  };

  return (
    <section className="card mx-auto max-w-2xl overflow-hidden">
      <div className="card-title flex items-center justify-between gap-3">
        <h2>{isEditMode ? 'Edit Product' : 'Create Product'}</h2>
        {isEditMode && (
          <span className="rounded-control border-2 border-badge-active-border bg-badge-active-bg px-2.5 py-0.5 text-label-md font-semibold text-badge-active-text">
            Editing
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 p-5">
        {/* Thumbnail */}
        <div>
          <label htmlFor="thumbnail" className="field-label">
            Thumbnail {!isEditMode && <span className="text-danger">*</span>}
          </label>

          {previewUrl && (
            <div className="mb-3 flex items-center gap-3">
              <img
                src={previewUrl}
                alt="Product thumbnail preview"
                className="h-16 w-16 rounded-tile border-2 border-edge object-cover bg-surface-muted"
              />
              <span className="text-body-md text-muted">
                {watchedFiles?.[0]
                  ? 'New image selected'
                  : 'Current saved thumbnail'}
              </span>
            </div>
          )}

          <input
            type="file"
            id="thumbnail"
            accept="image/jpeg,image/png,image/webp"
            {...register('thumbnail')}
            className="field bg-input h-auto py-2 file:mr-4 file:rounded-control file:border-2 file:border-edge file:bg-surface-muted file:px-3 file:py-1.5 file:text-label-md file:font-semibold file:text-strong"
          />
          {errors.thumbnail && (
            <p className="mt-1 text-body-md text-danger">{errors.thumbnail.message}</p>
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
            {...register('title')}
            className="field bg-input"
          />
          {errors.title && (
            <p className="mt-1 text-body-md text-danger">{errors.title.message}</p>
          )}
        </div>

        {/* Slug */}
        <div>
          <label htmlFor="slug" className="field-label">
            Slug <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            id="slug"
            placeholder="enter-slug-here"
            {...register('slug')}
            className="field bg-input"
          />
          {errors.slug && (
            <p className="mt-1 text-body-md text-danger">{errors.slug.message}</p>
          )}
        </div>

        {/* Price & Category Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Price */}
          <div>
            <label htmlFor="price" className="field-label">
              Price <span className="text-danger">*</span>
            </label>
            <input
              type="number"
              id="price"
              step="0.01"
              min="0"
              placeholder="0.00"
              {...register('price')}
              className="field bg-input"
            />
            {errors.price && (
              <p className="mt-1 text-body-md text-danger">{errors.price.message}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className="field-label">
              Category <span className="text-danger">*</span>
            </label>
            <select
              id="category"
              {...register('category')}
              className="field bg-input"
            >
              <option value="" disabled>
                Select a category
              </option>
              <option value="electronics">Electronics</option>
              <option value="clothing">Clothing</option>
              <option value="accessories">Accessories</option>
              <option value="other">Other</option>
            </select>
            {errors.category && (
              <p className="mt-1 text-body-md text-danger">{errors.category.message}</p>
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
            {...register('description')}
            className="field bg-input h-auto py-2.5"
          />
          {errors.description && (
            <p className="mt-1 text-body-md text-danger">{errors.description.message}</p>
          )}
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status" className="field-label">
            Status <span className="text-danger">*</span>
          </label>
          <select
            id="status"
            {...register('status')}
            className="field bg-input"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          {errors.status && (
            <p className="mt-1 text-body-md text-danger">{errors.status.message}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <button type="submit" disabled={isSubmitting} className="btn flex-1">
            {isSubmitting
              ? isEditMode
                ? 'Saving...'
                : 'Submitting...'
              : isEditMode
                ? 'Update Product'
                : 'Create Product'}
          </button>

          <button
            type="button"
            disabled={isSubmitting || !isDirty}
            onClick={() => reset(toFormValues(initialProduct))}
            className="btn-outline"
          >
            Reset
          </button>

          {onCancel && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onCancel}
              className="btn-outline"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}