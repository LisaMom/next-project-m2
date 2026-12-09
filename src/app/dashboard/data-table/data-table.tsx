"use client"

import * as React from "react"
import {
  useTable,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import {
  ChevronDown,
  Filter,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { createColumns, type ProductTableType } from "./columns"
import { features } from "./data-table-features"

interface DataTableProps {
  data: ProductTableType[]
}

export function DataTable({ data: initialData }: DataTableProps) {
  const [rows, setRows] = React.useState<ProductTableType[]>(initialData)
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  )
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [columnVisibility, setColumnVisibility] =
    React.useState<ColumnVisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  // Edit dialog state
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null)
  const [editForm, setEditForm] = React.useState({
    sku: "",
    title: "",
    price: "",
    category: "",
    stock: "",
  })

  React.useEffect(() => {
    setRows(initialData)
  }, [initialData])

  const openEditDialog = React.useCallback(
    (product: ProductTableType, rowIndex: number) => {
      setEditingIndex(rowIndex)
      setEditForm({
        sku: product.sku,
        title: product.title,
        price: String(product.price),
        category: product.category,
        stock: String(product.stock),
      })
    },
    []
  )

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingIndex === null) return

    setRows((prev) =>
      prev.map((item, idx) =>
        idx === editingIndex
          ? {
              ...item,
              sku: editForm.sku.trim() || item.sku,
              title: editForm.title.trim() || item.title,
              price: Number.isNaN(parseFloat(editForm.price))
                ? item.price
                : parseFloat(editForm.price),
              category: editForm.category.trim() || item.category,
              stock: Number.isNaN(parseInt(editForm.stock, 10))
                ? item.stock
                : parseInt(editForm.stock, 10),
            }
          : item
      )
    )
    setEditingIndex(null)
  }

  const handleDeleteRow = React.useCallback(
    (_product: ProductTableType, rowIndex: number) => {
      setRows((prev) => prev.filter((_, idx) => idx !== rowIndex))
      setRowSelection({})
    },
    []
  )

  const columns = React.useMemo(
    () =>
      createColumns({
        onEditRow: openEditDialog,
        onDeleteRow: handleDeleteRow,
      }),
    [openEditDialog, handleDeleteRow]
  )

  const table = useTable({
    features,
    data: rows,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
      rowSelection,
      pagination,
    },
  })

  const categories = React.useMemo(() => {
    const unique = new Set(rows.map((item) => item.category).filter(Boolean))
    return Array.from(unique).sort()
  }, [rows])

  const activeCategory =
    (table.getColumn("category")?.getFilterValue() as string | undefined) ?? ""

  const selectedRows = table.getFilteredSelectedRowModel().rows
  const selectedCount = selectedRows.length

  const handleUpdateSelected = () => {
    if (selectedRows.length !== 1) return
    const selected = selectedRows[0]
    openEditDialog(selected.original, selected.index)
  }

  const handleDeleteSelected = () => {
    if (selectedRows.length === 0) return
    const selectedIndices = new Set(selectedRows.map((row) => row.index))
    setRows((prev) => prev.filter((_, idx) => !selectedIndices.has(idx)))
    setRowSelection({})
  }

  return (
    <div className="space-y-4">
      {/* Toolbar: Search, Category Filter, Column Visibility, Selected Row Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {/* 4. Search */}
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products (title, SKU, category)..."
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              className="pl-8 pr-8"
            />
            {globalFilter && (
              <button
                type="button"
                onClick={() => setGlobalFilter("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* 3. Filter by Category */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="default" />}
            >
              <Filter className="mr-1.5 size-4" />
              {activeCategory ? (
                <span className="capitalize">{activeCategory}</span>
              ) : (
                "Category"
              )}
              <ChevronDown className="ml-1.5 size-4 opacity-50" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuLabel>Filter by category</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={!activeCategory}
                onCheckedChange={() =>
                  table.getColumn("category")?.setFilterValue(undefined)
                }
              >
                All Categories
              </DropdownMenuCheckboxItem>
              {categories.map((category) => (
                <DropdownMenuCheckboxItem
                  key={category}
                  className="capitalize"
                  checked={activeCategory === category}
                  onCheckedChange={(checked) =>
                    table
                      .getColumn("category")
                      ?.setFilterValue(checked ? category : undefined)
                  }
                >
                  {category}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {(globalFilter || activeCategory) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setGlobalFilter("")
                table.getColumn("category")?.setFilterValue(undefined)
              }}
            >
              Reset
              <X className="ml-1 size-3.5" />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* 5. Selected Row Actions (Update, Delete) */}
          {selectedCount > 0 && (
            <div className="flex items-center gap-2 rounded-lg border bg-muted/50 px-2.5 py-1">
              <span className="text-xs font-medium text-muted-foreground">
                {selectedCount} selected
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={selectedCount !== 1}
                onClick={handleUpdateSelected}
                title={
                  selectedCount === 1
                    ? "Update selected product"
                    : "Select exactly 1 row to update"
                }
              >
                <Pencil className="mr-1 size-3.5" />
                Update
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeleteSelected}
              >
                <Trash2 className="mr-1 size-3.5" />
                Delete
              </Button>
            </div>
          )}

          {/* Column Visibility */}
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
              Columns
              <ChevronDown className="ml-1.5 size-4 opacity-50" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* 1. Pagination & Selection Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-2">
        <div className="text-sm text-muted-foreground">
          {selectedCount} of {table.getFilteredRowModel().rows.length} row(s)
          selected.
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page</span>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="outline" size="sm" />}
              >
                {table.state.pagination.pageSize}
                <ChevronDown className="ml-1 size-3.5 opacity-50" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {[5, 10, 20, 30].map((size) => (
                  <DropdownMenuItem
                    key={size}
                    onClick={() => table.setPageSize(size)}
                  >
                    {size}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="text-sm font-medium">
            Page {table.state.pagination.pageIndex + 1} of{" "}
            {table.getPageCount() || 1}
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Update Row Dialog */}
      <Dialog
        open={editingIndex !== null}
        onOpenChange={(open) => {
          if (!open) setEditingIndex(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Product</DialogTitle>
            <DialogDescription>
              Edit the selected product details and save your changes.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-sku">SKU</Label>
              <Input
                id="edit-sku"
                value={editForm.sku}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, sku: e.target.value }))
                }
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                value={editForm.title}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, title: e.target.value }))
                }
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="edit-price">Price ($)</Label>
                <Input
                  id="edit-price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={editForm.price}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, price: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-stock">Stock</Label>
                <Input
                  id="edit-stock"
                  type="number"
                  min="0"
                  value={editForm.stock}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, stock: e.target.value }))
                  }
                  required
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-category">Category</Label>
              <Input
                id="edit-category"
                value={editForm.category}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, category: e.target.value }))
                }
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingIndex(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
