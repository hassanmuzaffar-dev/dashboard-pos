'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Separator } from "@/components/ui/separator"
import { createOrder } from "@/app/actions/orders"
import { PlusIcon, Trash2Icon } from "lucide-react"

interface Product {
    id: number
    name: string
    price: number
    stock: number
}

interface OrderItemRow {
    productId: string
    quantity: number
    price: number
}

interface TakeOrderProps {
    products: Product[]
}

export function TakeOrder({ products }: TakeOrderProps) {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    // Customer info
    const [customerName, setCustomerName] = useState("")
    const [customerPhone, setCustomerPhone] = useState("")
    const [customerAddress, setCustomerAddress] = useState("")

    // Order items
    const [items, setItems] = useState<OrderItemRow[]>([
        { productId: "", quantity: 1, price: 0 },
    ])

    // Errors
    const [errors, setErrors] = useState<Record<string, string>>({})

    function resetForm() {
        setCustomerName("")
        setCustomerPhone("")
        setCustomerAddress("")
        setItems([{ productId: "", quantity: 1, price: 0 }])
        setErrors({})
    }

    function handleProductChange(index: number, productId: string) {
        const product = products.find((p) => p.id === Number(productId))
        setItems((prev) =>
            prev.map((item, i) =>
                i === index
                    ? {
                        ...item,
                        productId,
                        price: product?.price ?? 0,
                    }
                    : item
            )
        )
    }

    function handleQuantityChange(index: number, quantity: number) {
        setItems((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, quantity } : item
            )
        )
    }

    function addItem() {
        setItems((prev) => [
            ...prev,
            { productId: "", quantity: 1, price: 0 },
        ])
    }

    function removeItem(index: number) {
        setItems((prev) => prev.filter((_, i) => i !== index))
    }

    function getTotal() {
        return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    }

    function validate(): boolean {
        const newErrors: Record<string, string> = {}

        if (!customerName.trim()) newErrors.customerName = "Name is required"
        if (!customerPhone.trim()) newErrors.customerPhone = "Phone is required"
        if (!customerAddress.trim())
            newErrors.customerAddress = "Address is required"

        if (items.length === 0) {
            newErrors.items = "At least one product is required"
        }

        items.forEach((item, i) => {
            if (!item.productId)
                newErrors[`item_${i}_product`] = "Select a product"
            if (item.quantity < 1)
                newErrors[`item_${i}_quantity`] = "Quantity must be at least 1"

            const product = products.find(
                (p) => p.id === Number(item.productId)
            )
            if (product && item.quantity > product.stock) {
                newErrors[`item_${i}_quantity`] =
                    `Only ${product.stock} in stock`
            }
        })

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    async function handleSubmit() {
        if (!validate()) return

        setSubmitting(true)
        try {
            await createOrder({
                customerName: customerName.trim(),
                customerPhone: customerPhone.trim(),
                customerAddress: customerAddress.trim(),
                items: items.map((item) => ({
                    productId: Number(item.productId),
                    quantity: item.quantity,
                    price: item.price,
                })),
            })
            resetForm()
            setOpen(false)
            router.refresh()
        } catch (error) {
            console.error("Failed to create order:", error)
        } finally {
            setSubmitting(false)
        }
    }

    // Products already selected in other rows
    function getAvailableProducts(currentIndex: number) {
        const selectedIds = items
            .filter((_, i) => i !== currentIndex)
            .map((item) => item.productId)
        return products.filter(
            (p) => !selectedIds.includes(String(p.id))
        )
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                setOpen(value)
                if (!value) resetForm()
            }}
        >
            <DialogTrigger asChild>
                <Button>Take Order</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Take Order</DialogTitle>
                    <DialogDescription>
                        Fill in customer details and select products for the
                        order.
                    </DialogDescription>
                </DialogHeader>

                <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4 space-y-4 py-2">
                    {/* Customer Info */}
                    <FieldGroup>
                        <Field
                            data-invalid={!!errors.customerName}
                        >
                            <FieldLabel htmlFor="customer-name">
                                Customer Name
                            </FieldLabel>
                            <Input
                                id="customer-name"
                                placeholder="John Doe"
                                value={customerName}
                                onChange={(e) =>
                                    setCustomerName(e.target.value)
                                }
                                aria-invalid={!!errors.customerName}
                            />
                            {errors.customerName && (
                                <FieldError
                                    errors={[
                                        { message: errors.customerName },
                                    ]}
                                />
                            )}
                        </Field>

                        <Field
                            data-invalid={!!errors.customerPhone}
                        >
                            <FieldLabel htmlFor="customer-phone">
                                Phone
                            </FieldLabel>
                            <Input
                                id="customer-phone"
                                placeholder="03XX-XXXXXXX"
                                value={customerPhone}
                                onChange={(e) =>
                                    setCustomerPhone(e.target.value)
                                }
                                aria-invalid={!!errors.customerPhone}
                            />
                            {errors.customerPhone && (
                                <FieldError
                                    errors={[
                                        { message: errors.customerPhone },
                                    ]}
                                />
                            )}
                        </Field>

                        <Field
                            data-invalid={!!errors.customerAddress}
                        >
                            <FieldLabel htmlFor="customer-address">
                                Address
                            </FieldLabel>
                            <Input
                                id="customer-address"
                                placeholder="123 Main Street"
                                value={customerAddress}
                                onChange={(e) =>
                                    setCustomerAddress(e.target.value)
                                }
                                aria-invalid={!!errors.customerAddress}
                            />
                            {errors.customerAddress && (
                                <FieldError
                                    errors={[
                                        {
                                            message:
                                                errors.customerAddress,
                                        },
                                    ]}
                                />
                            )}
                        </Field>
                    </FieldGroup>

                    <Separator />

                    {/* Order Items */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium">Products</h4>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addItem}
                                disabled={items.length >= (products?.length ?? 0)}
                            >
                                <PlusIcon className="size-4 mr-1" />
                                Add Product
                            </Button>
                        </div>

                        {errors.items && (
                            <p className="text-sm text-destructive">
                                {errors.items}
                            </p>
                        )}

                        {items.map((item, index) => {
                            const selectedProduct = products.find(
                                (p) => p.id === Number(item.productId)
                            )
                            return (
                                <div
                                    key={index}
                                    className="flex items-start gap-2 rounded-md border p-3"
                                >
                                    <div className="flex-1 space-y-2">
                                        <Field
                                            data-invalid={
                                                !!errors[
                                                `item_${index}_product`
                                                ]
                                            }
                                        >
                                            <FieldLabel>Product</FieldLabel>
                                            <Select
                                                value={item.productId}
                                                onValueChange={(value) =>
                                                    handleProductChange(
                                                        index,
                                                        value
                                                    )
                                                }
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Select a product" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {getAvailableProducts(
                                                        index
                                                    ).map((product) => (
                                                        <SelectItem
                                                            key={product.id}
                                                            value={String(
                                                                product.id
                                                            )}
                                                        >
                                                            {product.name}{" "}
                                                            — Rs.{" "}
                                                            {product.price.toFixed(
                                                                2
                                                            )}{" "}
                                                            (Stock:{" "}
                                                            {product.stock})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors[
                                                `item_${index}_product`
                                            ] && (
                                                    <FieldError
                                                        errors={[
                                                            {
                                                                message:
                                                                    errors[
                                                                    `item_${index}_product`
                                                                    ],
                                                            },
                                                        ]}
                                                    />
                                                )}
                                        </Field>

                                        <div className="flex gap-2">
                                            <Field
                                                className="flex-1"
                                                data-invalid={
                                                    !!errors[
                                                    `item_${index}_quantity`
                                                    ]
                                                }
                                            >
                                                <FieldLabel>Qty</FieldLabel>
                                                <Input
                                                    type="number"
                                                    min={1}
                                                    max={
                                                        selectedProduct?.stock ??
                                                        undefined
                                                    }
                                                    value={item.quantity}
                                                    onChange={(e) =>
                                                        handleQuantityChange(
                                                            index,
                                                            Number(
                                                                e.target.value
                                                            ) || 1
                                                        )
                                                    }
                                                />
                                                {errors[
                                                    `item_${index}_quantity`
                                                ] && (
                                                        <FieldError
                                                            errors={[
                                                                {
                                                                    message:
                                                                        errors[
                                                                        `item_${index}_quantity`
                                                                        ],
                                                                },
                                                            ]}
                                                        />
                                                    )}
                                            </Field>
                                            <Field className="flex-1">
                                                <FieldLabel>Price</FieldLabel>
                                                <Input
                                                    type="number"
                                                    value={item.price.toFixed(
                                                        2
                                                    )}
                                                    readOnly
                                                    className="bg-muted"
                                                />
                                            </Field>
                                        </div>

                                        {selectedProduct && (
                                            <p className="text-xs text-muted-foreground">
                                                Subtotal: Rs.{" "}
                                                {(
                                                    item.price * item.quantity
                                                ).toFixed(2)}
                                            </p>
                                        )}
                                    </div>

                                    {items.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="mt-6 text-destructive hover:text-destructive"
                                            onClick={() => removeItem(index)}
                                        >
                                            <Trash2Icon className="size-4" />
                                        </Button>
                                    )}
                                </div>
                            )
                        })}
                    </div>

                    <Separator />

                    {/* Total */}
                    <div className="flex items-center justify-between text-sm font-medium">
                        <span>Total</span>
                        <span className="text-lg font-bold">
                            Rs. {getTotal().toFixed(2)}
                        </span>
                    </div>
                </div>

                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button onClick={handleSubmit} disabled={submitting}>
                        {submitting ? "Placing Order..." : "Place Order"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
