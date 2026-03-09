'use client'

import { useEffect, useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { getOrders } from "@/app/actions/orders"
import { ChevronDownIcon, ChevronRightIcon, PackageIcon } from "lucide-react"
import { OrderItem, OrderItemWithProduct } from "@/types/order"

type OrderWithItems = Awaited<ReturnType<typeof getOrders>>[number]

export function ViewOrders() {
    const [open, setOpen] = useState(false)
    const [orders, setOrders] = useState<OrderWithItems[]>([])
    const [loading, setLoading] = useState(false)
    const [expandedId, setExpandedId] = useState<number | null>(null)

    useEffect(() => {
        if (open) {
            setLoading(true)
            getOrders()
                .then(setOrders)
                .finally(() => setLoading(false))
        }
    }, [open])

    function toggleExpand(id: number) {
        setExpandedId((prev) => (prev === id ? null : id))
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">View Orders</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Orders</DialogTitle>
                    <DialogDescription>
                        All orders placed in the system.
                    </DialogDescription>
                </DialogHeader>

                <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4">
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <p className="text-sm text-muted-foreground">
                                Loading orders...
                            </p>
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 gap-2">
                            <PackageIcon className="size-10 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">
                                No orders yet.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2 py-2">
                            {orders.map((order) => (
                                <div
                                    key={order.id}
                                    className="rounded-md border"
                                >
                                    {/* Order Header */}
                                    <button
                                        type="button"
                                        onClick={() => toggleExpand(order.id)}
                                        className="flex w-full items-center justify-between p-3 text-left hover:bg-muted/50 transition-colors rounded-md"
                                    >
                                        <div className="space-y-0.5">
                                            <p className="text-sm font-medium">
                                                {order.customerName}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {order.customerPhone} ·{" "}
                                                {new Date(
                                                    order.createdAt
                                                ).toLocaleDateString("en-PK", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold">
                                                Rs.{" "}
                                                {order.totalAmount.toFixed(2)}
                                            </span>
                                            {expandedId === order.id ? (
                                                <ChevronDownIcon className="size-4 text-muted-foreground" />
                                            ) : (
                                                <ChevronRightIcon className="size-4 text-muted-foreground" />
                                            )}
                                        </div>
                                    </button>

                                    {/* Expanded Details */}
                                    {expandedId === order.id && (
                                        <div className="border-t px-3 py-2 space-y-2">
                                            <p className="text-xs text-muted-foreground">
                                                📍 {order.customerAddress}
                                            </p>
                                            <Separator />
                                            <div className="space-y-1">
                                                {order.OrderItems.map(
                                                    (item: OrderItemWithProduct) => (
                                                        <div
                                                            key={item.id}
                                                            className="flex items-center justify-between text-sm"
                                                        >
                                                            <span>
                                                                {item.product
                                                                    .name}{" "}
                                                                × {item.quantity}
                                                            </span>
                                                            <span className="text-muted-foreground">
                                                                Rs.{" "}
                                                                {(
                                                                    item.price *
                                                                    item.quantity
                                                                ).toFixed(2)}
                                                            </span>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
