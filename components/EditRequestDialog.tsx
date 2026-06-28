"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

const requestSchema = z.object({
  title: z.string().min(1, "Item title is required"),
  category: z.string().min(1, "Please select a category"),
  description: z.string().min(1, "Description is required"),
  location: z.string().min(1, "Pickup location is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  itemPicture: z.string().nullable().optional(),
});

type RequestFormValues = z.infer<typeof requestSchema>;

interface Request {
  id: string;
  name: string;
  description: string;
  category: string;
  pickupLocation: string;
  quantity: number;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  itemPicture?: string | null;
}

interface EditRequestDialogProps {
  request: Request | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditRequestDialog({
  request,
  open,
  onClose,
  onSuccess,
}: EditRequestDialogProps) {
  const [updating, setUpdating] = useState(false);

  const form = useForm<RequestFormValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      title: "",
      category: "",
      description: "",
      location: "",
      quantity: 1,
      priority: "MEDIUM",
      itemPicture: null,
    },
  });

  // Reset form when request changes
  useEffect(() => {
    if (request) {
      form.reset({
        title: request.name,
        category: request.category.toLowerCase(),
        description: request.description,
        location: request.pickupLocation,
        quantity: request.quantity,
        priority: request.priority,
        itemPicture: request.itemPicture || null,
      });
    }
  }, [request, form]);

  const onSubmit = async (values: RequestFormValues) => {
    if (!request) return;

    try {
      setUpdating(true);
      const response = await fetch(`/api/requests/${request.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: values.title,
          category: values.category.toUpperCase(),
          description: values.description,
          pickupLocation: values.location,
          quantity: values.quantity,
          priority: values.priority,
          itemPicture: values.itemPicture,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update request");
      }

      toast.success("Request updated successfully!", {
        description: "Your request has been updated.",
      });
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error updating request:", error);
      toast.error("Failed to update request", {
        description: error.message || "Please try again later.",
      });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Request</DialogTitle>
          <DialogDescription>
            Update the details of your request item.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Item Photo Upload */}
            <FormField
              control={form.control}
              name="itemPicture"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black font-semibold">
                    Item Photo (Optional)
                  </FormLabel>
                  <FormControl>
                    <ImageUpload
                      value={field.value}
                      onChange={field.onChange}
                      disabled={updating}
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
                  <FormLabel className="text-black font-semibold">
                    Item Title
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Item name"
                      className="text-black"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Category, Quantity, and Priority */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-black font-semibold">
                      Item Category
                    </FormLabel>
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
                        <SelectItem value="other">Other</SelectItem>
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
                    <FormLabel className="text-black font-semibold">
                      Quantity
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        placeholder="Enter quantity"
                        className="text-black"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value) || 1)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-black font-semibold">
                      Priority
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="text-black w-full">
                          <SelectValue placeholder="Select Priority" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="URGENT">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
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
                  <FormLabel className="text-black font-semibold">
                    Item Description
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the item you need, its condition, and any relevant details..."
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
                  <FormLabel className="text-black font-semibold">
                    Pick Up Location
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter pickup location"
                      className="text-black"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
                disabled={updating}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updating}>
                {updating ? "Updating..." : "Update Request"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
