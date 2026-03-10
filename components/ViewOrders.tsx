'use client'

import { useEffect, useState, useRef, useCallback } from "react"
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
import { ChevronDownIcon, ChevronRightIcon, PackageIcon, Loader2Icon } from "lucide-react"
import { OrderItemWithProduct } from "@/types/order"

interface OrderFromAPI {
    id: number
    customerName: string
    customerPhone: string
    customerAddress: string
    totalAmount: number
    createdAt: string
    OrderItems: OrderItemWithProduct[]
}

interface PaginatedResponse {
    orders: OrderFromAPI[]
    nextCursor: number | null
}

const PAGE_SIZE = 10

function OrderSkeleton() {
    return (
        <div className="rounded-md border animate-pulse">
            <div className="flex w-full items-center justify-between p-3">
                <div className="space-y-2 flex-1">
                    <div className="h-4 w-32 rounded bg-muted" />
                    <div className="h-3 w-48 rounded bg-muted" />
                </div>
                <div className="h-4 w-16 rounded bg-muted" />
            </div>
        </div>
    )
}

export function ViewOrders() {
    const [open, setOpen] = useState(false)
    const [orders, setOrders] = useState<OrderFromAPI[]>([])
    const [loading, setLoading] = useState(false)
    const [loadingMore, setLoadingMore] = useState(false)
    const [nextCursor, setNextCursor] = useState<number | null>(null)
    const [hasMore, setHasMore] = useState(true)
    const [expandedId, setExpandedId] = useState<number | null>(null)
    const [initialLoad, setInitialLoad] = useState(true)

    const sentinelRef = useRef<HTMLDivElement>(null)
    const scrollContainerRef = useRef<HTMLDivElement>(null)

    const fetchOrders = useCallback(async (cursor?: number | null) => {
        const isInitial = cursor === undefined || cursor === null
        if (isInitial) {
            setLoading(true)
        } else {
            setLoadingMore(true)
        }

        try {
            const params = new URLSearchParams({ limit: String(PAGE_SIZE) })
            if (cursor) params.set("cursor", String(cursor))

            const res = await fetch(`/api/orders?${params.toString()}`)
            const data: PaginatedResponse = await res.json()

            setOrders((prev) =>
                isInitial && !cursor ? data.orders : [...prev, ...data.orders]
            )
            setNextCursor(data.nextCursor)
            setHasMore(data.nextCursor !== null)
        } catch (error) {
            console.error("Failed to fetch orders:", error)
        } finally {
            setLoading(false)
            setLoadingMore(false)
            setInitialLoad(false)
        }
    }, [])

    // Load initial data when dialog opens
    useEffect(() => {
        if (open) {
            setOrders([])
            setNextCursor(null)
            setHasMore(true)
            setExpandedId(null)
            setInitialLoad(true)
            fetchOrders()
        }
    }, [open, fetchOrders])

    // Intersection Observer for infinite scroll
    useEffect(() => {
        if (!open || loading || !hasMore) return

        const sentinel = sentinelRef.current
        if (!sentinel) return

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0]
                if (entry.isIntersecting && hasMore && !loadingMore && nextCursor) {
                    fetchOrders(nextCursor)
                }
            },
            {
                root: scrollContainerRef.current,
                rootMargin: "100px",
                threshold: 0,
            }
        )

        observer.observe(sentinel)
        return () => observer.disconnect()
    }, [open, loading, loadingMore, hasMore, nextCursor, fetchOrders])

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

                <div
                    ref={scrollContainerRef}
                    className="orders-scroll-container -mx-4 max-h-[60vh] overflow-y-auto px-4"
                >
                    {loading && initialLoad ? (
                        <div className="space-y-2 py-2">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <OrderSkeleton key={i} />
                            ))}
                        </div>
                    ) : orders.length === 0 && !loading ? (
                        <div className="flex flex-col items-center justify-center py-8 gap-2">
                            <PackageIcon className="size-10 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">
                                No orders yet.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2 py-2">
                            {orders.map((order, index) => (
                                <div
                                    key={order.id}
                                    className="order-card-enter rounded-md border"
                                    style={{
                                        animationDelay: `${(index % PAGE_SIZE) * 50}ms`,
                                    }}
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
                                                <ChevronDownIcon className="size-4 text-muted-foreground transition-transform duration-200" />
                                            ) : (
                                                <ChevronRightIcon className="size-4 text-muted-foreground transition-transform duration-200" />
                                            )}
                                        </div>
                                    </button>

                                    {/* Expanded Details */}
                                    {expandedId === order.id && (
                                        <div className="order-details-enter border-t px-3 py-2 space-y-2">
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

                            {/* Loading more indicator */}
                            {loadingMore && (
                                <div className="flex items-center justify-center py-3 gap-2">
                                    <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">
                                        Loading more orders…
                                    </span>
                                </div>
                            )}

                            {/* Sentinel element for Intersection Observer */}
                            {hasMore && !loadingMore && (
                                <div ref={sentinelRef} className="h-1" />
                            )}

                            {/* End of list */}
                            {!hasMore && orders.length > 0 && (
                                <p className="text-center text-xs text-muted-foreground py-3">
                                    All orders loaded
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
