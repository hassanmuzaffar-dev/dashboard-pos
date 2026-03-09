'use client';

import { Button } from "@/components/ui/button";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";

export function Pagination({ totalPages }: { totalPages: number }) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const currentPage = Number(searchParams.get("page")) || 1;

    const createPageURL = (pageNumber: number) => {
        const params = new URLSearchParams(searchParams);
        params.set("page", pageNumber.toString());
        return `${pathname}?${params.toString()}`;
    };

    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-center gap-2 py-4">
            <Button
                variant="outline"
                size="sm"
                asChild
                disabled={currentPage <= 1}
            >
                <Link
                    href={createPageURL(currentPage - 1)}
                    aria-disabled={currentPage <= 1}
                    className={currentPage <= 1 ? "pointer-events-none opacity-50" : ""}
                >
                    <ChevronLeftIcon className="size-4" />
                    Previous
                </Link>
            </Button>

            <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                        <Button
                            key={page}
                            variant={page === currentPage ? "default" : "outline"}
                            size="sm"
                            asChild
                        >
                            <Link href={createPageURL(page)}>{page}</Link>
                        </Button>
                    )
                )}
            </div>

            <Button
                variant="outline"
                size="sm"
                asChild
                disabled={currentPage >= totalPages}
            >
                <Link
                    href={createPageURL(currentPage + 1)}
                    aria-disabled={currentPage >= totalPages}
                    className={currentPage >= totalPages ? "pointer-events-none opacity-50" : ""}
                >
                    Next
                    <ChevronRightIcon className="size-4" />
                </Link>
            </Button>
        </div>
    );
}
