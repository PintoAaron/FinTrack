'use client'
import React, { useState } from 'react'
import { Trash } from 'lucide-react'
import {
  Dialog,
  DialogTitle,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { RData } from '@/@types/table.types'
import { useRoleManager } from '@/hooks/useRoleManager'

const DeleteRole = ({ rowData }: { rowData: RData }) => {
  const [open, setOpen] = useState(false)
  const { deleteRole } = useRoleManager()

  const handleDelete = () => {
    deleteRole.mutate(rowData.id, {
      onSuccess: () => setOpen(false),
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Trash className="h-4 w-4 text-destructive" />
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>
          <p className="text-center mb-5">
            Are you sure you want to delete{' '}
            <strong className="text-destructive">
              {rowData.role_name.toUpperCase()}
            </strong>
            ?
          </p>
        </DialogTitle>
        <div className="flex space-x-2">
          <Button
            onClick={handleDelete}
            disabled={deleteRole.isPending}
            variant="destructive"
            className="w-full"
          >
            {deleteRole.isPending ? 'Deleting...' : 'Delete'}
          </Button>
          <DialogClose asChild>
            <Button variant="outline" className="w-full">
              Cancel
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteRole
