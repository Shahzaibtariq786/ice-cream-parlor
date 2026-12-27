import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useState } from "react";
import { getProductCategories } from "../../../services/productService";



const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const productSchema = z.object({
  thumbnail: z
    .any()
    .refine((files) => files instanceof FileList && files.length > 0, {
      message: "Thumbnail image is required",
    })
    .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, {
      message: "Image must be 5MB or smaller",
    })
    .refine((files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type), {
      message: "Only JPEG, PNG, and WebP images are allowed",
    }),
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
      "Slug must be lowercase letters, numbers, and hyphens only",
    ),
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

export default function ProductForm({ onSubmitForm, initialData }) {

  const [productCategories, setProductCategories] = useState(["cone"]);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: "",
      slug: "",
      price: "",
      category: "",
      description: "",
      status: "active",
    },
  });

  useEffect(() => {
  if (initialData) {
    reset({
      title: initialData.title,
      slug: initialData.slug,
      price: initialData.price,
      category: initialData.category,
      description: initialData.description,
      status: initialData.status
    });
  }
}, [initialData, reset]);
useEffect(()=>{
    async function loadProductCategories(){
      try{
        const response = await getProductCategories();
        setProductCategories(response)
      }catch(err){
        console.error(err)
      }
  }
  console.log(productCategories)
 loadProductCategories();
}, [])


  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append("thumbnail", data.thumbnail[0]);
    formData.append("title", data.title);
    formData.append("slug", data.slug);
    formData.append("price", String(data.price));
    formData.append("category", data.category);
    formData.append("description", data.description);
    formData.append("status", data.status);

    if (onSubmitForm) {
      await onSubmitForm(formData, data);
    } else {
      console.log("Validated data:", { ...data, thumbnail: data.thumbnail[0] });
    }
  };

  return (
    <section className="card mt-4 mr-auto max-w-2xl overflow-hidden">
      <div className="card-title">
        <h2>Product Details</h2>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 p-5"
      >
        {/* Thumbnail */}
        {initialData?.thumbnail && (
  <div>
    <p className="font-medium mb-2">Current Thumbnail:</p>
    <img
      src={initialData.thumbnail}
      alt="Current product"
      className="w-20 h-20 object-cover  border-2 rounded-xl"
    />
  </div>
)}
        <div>
          <label htmlFor="thumbnail" className="field-label">
            Thumbnail 
          </label>
          <input
            type="file"
            id="thumbnail"
            accept="image/jpeg,image/png,image/webp"
            {...register("thumbnail")}
            className="field bg-input h-auto py-2 file:mr-4 file:rounded-control file:border-2 file:border-edge file:bg-surface-muted file:px-3 file:py-1.5 file:text-label-md file:font-semibold file:text-strong"
          />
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
            Slug <span className="text-danger">*</span>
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
          {/* Price */}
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

          {/* Category */}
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
             
             {
              productCategories.categories && productCategories.categories.map((cat)=>{
                  return <option value={cat}>{cat}</option>
                })
             }
           
            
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
            className="field bg-input h-auto py-2.5"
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
  );
}
