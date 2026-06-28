"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ImageUpload from "@/components/ImageUpload";
import { getPlaceholderImage } from '@/lib/placeholders'; 


let placeholderImageUrl = "";

const donationSchema = z.object({
  title: z.string().min(1, "Item title is required").max(30, "Title must be less than 30 characters"),
  category: z.string().min(1, "Please select a category"),
  description: z.string().min(1, "Description is required").max(200, "Description must be less than 200 characters"),
  location: z.string().min(1, "Pickup location is required"),
  quantity: z.number().min(1, "Quantity must be at least 1").max(99, "Quantity must be less than 100"),
  itemPicture: z.string().nullable().optional(),
});

type DonationFormValues = z.infer<typeof donationSchema>;

interface AddDonationFormProps {
  onSuccess?: () => void;
}

export default function AddDonationForm({ onSuccess }: AddDonationFormProps = {}) {
  const [uploading, setUploading] = useState(false);

  const form = useForm<DonationFormValues>({
    resolver: zodResolver(donationSchema),
    defaultValues: {
      title: "",
      category: "",
      description: "",
      location: "",
      quantity: 1,
      itemPicture: null,
    },
  });

  const onSubmit = async (values: DonationFormValues) => {
    try {
      setUploading(true);
      
      placeholderImageUrl = getPlaceholderImage(values.category);

      const imageUrl = values.itemPicture || placeholderImageUrl;

      const response = await fetch("/api/donations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: values.title,
          category: values.category.toUpperCase(),
          description: values.description,
          pickupLocation: values.location,
          quantity: values.quantity,
          itemPicture: imageUrl,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create donation");
      }

      const donation = await response.json();
      console.log("Donation created:", donation);

      toast.success("Donation added successfully!", {
        description: `${donation.name} has been added to your donations.`,
      });

      // Trigger notification refresh
      window.dispatchEvent(new CustomEvent("refreshNotifications"));

      form.reset();
      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      console.error("Error creating donation:", error);
      toast.error("Failed to create donation", {
        description: error.message || "Please try again later.",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-8 bg-white rounded-3xl shadow-lg border border-gray-100 space-y-6 flex flex-col w-full max-w-3xl">
      <h3 className="text-2xl font-bold text-black mb-4">Add a Donation Item</h3>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Item Photo Upload */}
          <FormField
            control={form.control}
            name="itemPicture"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black font-semibold">Item Photo (Optional)</FormLabel>
                <FormControl>
                  <ImageUpload
                    value={field.value}
                    onChange={field.onChange}
                    disabled={uploading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Item Title */}
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black font-semibold">Item Title</FormLabel>
                <FormControl>
                  <Input placeholder="Item name" className="text-black" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Category and Quantity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black font-semibold">Item Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="text-black w-full">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="clothing">Clothing</SelectItem>
                      <SelectItem value="food">Food</SelectItem>
                      <SelectItem value="electronics">Electronics</SelectItem>
                      <SelectItem value="furniture">Furniture</SelectItem>
                      <SelectItem value="books">Books</SelectItem>
                      <SelectItem value="toys">Toys</SelectItem>
                      <SelectItem value="household">Household</SelectItem>
                      <SelectItem value="other">Others</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black font-semibold">Quantity</FormLabel>
                  <FormControl>
                    <Input
                      type="text" // Allow free input, change from "number" to "text"
                      placeholder="Enter quantity"
                      className="text-black"
                      {...field}
                      onBlur={(e) => {
                        const value = e.target.value;
                        let parsedValue = parseFloat(value);

                        // If the value is NaN (i.e., not a number), set to 1
                        if (isNaN(parsedValue)) {
                          parsedValue = 1;
                        } else {
                          // Otherwise, round the number
                          parsedValue = Math.round(parsedValue);
                        }

                        // Ensure the value is at least 1
                        if (parsedValue < 1) {
                          parsedValue = 1;
                        }

                        field.onChange(parsedValue); // Update form field value
                      }}
                      onChange={(e) => field.onChange(e.target.value)} // Allow free typing
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Description */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black font-semibold">Item Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe the item, its condition, and any relevant details..."
                    className="text-black"
                    rows={4}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Pickup Location */}
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black font-semibold">Pick Up Location</FormLabel>
                <FormControl>
                  <Input placeholder="Enter pickup location" className="text-black" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            disabled={uploading}
          >
            Add Donation Item
          </Button>
        </form>
      </Form>
    </div>
  );
}