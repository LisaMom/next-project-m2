"use client"

import Image from "next/image"
import { createColumnHelper, type ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { type DataTableFeatures } from "./data-table-features"

export type ProductTableType = {
  id?: number
  sku: string
  title: string
  price: number
  category: string
  images: string[]
  stock: number
}

const columnHelper = createColumnHelper<DataTableFeatures, ProductTableType>()

interface ColumnsOptions {
  onEditRow?: (product: ProductTableType, rowIndex: number) => void
  onDeleteRow?: (product: ProductTableType, rowIndex: number) => void
}

export function createColumns({
  onEditRow,
  onDeleteRow,
}: ColumnsOptions = {}): ColumnDef<DataTableFeatures, ProductTableType>[] {
  return [
    columnHelper.display({
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={
            table.getIsSomePageRowsSelected() &&
            !table.getIsAllPageRowsSelected()
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    }),
    columnHelper.accessor("sku", {
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          SKU
          <ArrowUpDown className="ml-1.5 size-3.5" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.getValue("sku")}</span>
      ),
    }),
    columnHelper.accessor("title", {
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Title
          <ArrowUpDown className="ml-1.5 size-3.5" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="max-w-[240px] truncate font-medium">
          {row.getValue("title")}
        </div>
      ),
    }),
    columnHelper.accessor("price", {
      header: ({ column }) => (
        <div className="text-right">
          <Button
            variant="ghost"
            size="sm"
            className="-mr-2"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Price
            <ArrowUpDown className="ml-1.5 size-3.5" />
          </Button>
        </div>
      ),
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("price"))
        const formatted = new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(amount)
        return <div className="text-right font-medium">{formatted}</div>
      },
    }),
    columnHelper.accessor("category", {
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Category
          <ArrowUpDown className="ml-1.5 size-3.5" />
        </Button>
      ),
      filterFn: "equalsString",
      cell: ({ row }) => (
        <Badge variant="secondary" className="capitalize">
          {row.getValue("category")}
        </Badge>
      ),
    }),
    columnHelper.accessor("images", {
      header: "Image",
      enableSorting: false,
      cell: ({ row }) => {
        const images: string[] = row.getValue("images")
        const firstImage = images?.[0]

        if (!firstImage) return null

        return (
          <Image
            src={firstImage}
            alt={row.original.title || "product image"}
            width={44}
            height={44}
            className="size-11 rounded-md object-cover"
          />
        )
      },
    }),
    columnHelper.accessor("stock", {
      header: ({ column }) => (
        <div className="text-right">
          <Button
            variant="ghost"
            size="sm"
            className="-mr-2"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Stock
            <ArrowUpDown className="ml-1.5 size-3.5" />
          </Button>
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-right">{row.getValue("stock")}</div>
      ),
    }),
    columnHelper.display({
      id: "actions",
      enableHiding: false,
      enableSorting: false,
      cell: ({ row }) => {
        const product = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-sm" className="size-8 p-0" />
              }
            >
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(product.sku)}
              >
                Copy SKU
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onEditRow?.(product, row.index)}
              >
                <Pencil className="mr-1.5 size-3.5" />
                Update
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => onDeleteRow?.(product, row.index)}
              >
                <Trash2 className="mr-1.5 size-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    }),
  ] as ColumnDef<DataTableFeatures, ProductTableType>[]
}

export const columns = createColumns()
