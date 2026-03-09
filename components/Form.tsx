"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod/v3"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const productSchema = z.object({
    name: z
        .string()
        .min(1, "Product name is required.")
        .max(100, "Product name must be at most 100 characters."),
    price: z
        .coerce
        .number()
        .positive("Price must be a positive number."),
    stock: z
        .coerce
        .number()
        .int("Stock must be a whole number.")
        .min(0, "Stock cannot be negative."),
})

type ProductFormValues = z.infer<typeof productSchema>

interface ProductFormProps {
    mode: "create" | "edit"
    defaultValues?: ProductFormValues
    action: (formData: FormData) => void | Promise<void>
}

export function ProductForm({ mode, defaultValues, action }: ProductFormProps) {
    const isEdit = mode === "edit"

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: defaultValues ?? {
            name: "",
            price: 0,
            stock: 0,
        },
    })

    return (
        <Card className="w-full sm:max-w-md">
            <CardHeader>
                <CardTitle>{isEdit ? "Edit Product" : "Create Product"}</CardTitle>
                <CardDescription>
                    {isEdit
                        ? "Update the product details below."
                        : "Add a new product to your inventory."}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form id="product-form" onSubmit={(e) => {
                    e.preventDefault()
                    form.handleSubmit(async () => {
                        const formData = new FormData(e.target as HTMLFormElement)
                        await action(formData)
                    })(e)
                }}>
                    <FieldGroup>
                        <Controller
                            name="name"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="product-name">
                                        Product Name
                                    </FieldLabel>
                                    <Input
                                        {...field}
                                        id="product-name"
                                        name="name"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="e.g. Wireless Mouse"
                                        autoComplete="off"
                                    />
                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )}
                        />
                        <Controller
                            name="price"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="product-price">
                                        Price
                                    </FieldLabel>
                                    <Input
                                        {...field}
                                        id="product-price"
                                        name="price"
                                        type="number"
                                        value={field.value === 0 ? " " : field.value}
                                        step="0.01"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="0.00"
                                        autoComplete="off"
                                        onChange={(e) => field.onChange(e.target.valueAsNumber || 0)}
                                    />
                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )}
                        />
                        <Controller
                            name="stock"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="product-stock">
                                        Stock
                                    </FieldLabel>
                                    <Input
                                        {...field}
                                        id="product-stock"
                                        name="stock"
                                        type="number"
                                        value={field.value === 0 ? " " : field.value}
                                        step="1"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="0"
                                        autoComplete="off"
                                        onChange={(e) => field.onChange(e.target.valueAsNumber || 0)}
                                    />
                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )}
                        />
                    </FieldGroup>
                </form>
            </CardContent>
            <CardFooter>
                <Field orientation="horizontal">
                    <Button type="submit" form="product-form">
                        {isEdit ? "Update Product" : "Create Product"}
                    </Button>
                </Field>
            </CardFooter>
        </Card>
    )
}
