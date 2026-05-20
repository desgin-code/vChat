"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import api from "@/app/services/api"
import Cookies from "js-cookie"

export default function DeleteAccountDialog({ open, setOpen }) {
  const [confirmText, setConfirmText] = useState("")
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    if (confirmText !== "DELETE") return

    try {
      setLoading(true)

      // ✅ Call your backend delete API
      await api.delete("/users/delete-account")

      // ✅ Clear auth
      localStorage.removeItem("accessToken")
      Cookies.remove("accessToken")

      // ✅ Redirect
      window.location.href = "/login"

    } catch (err) {
      console.error(err)
      alert("Failed to delete account")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Account</DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will permanently delete your
            account and all data including chats, messages, and contacts.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Type <span className="font-semibold">DELETE</span> to confirm.
          </p>
          <Input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="Type DELETE to confirm"
          />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>

          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={confirmText !== "DELETE" || loading}
          >
            {loading ? "Deleting..." : "Delete Permanently"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}