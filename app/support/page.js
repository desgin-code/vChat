"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"

export default function SupportPage() {
  const [user, setUser] = useState({ name: "", phone: "" })
  const [form, setForm] = useState({
    category: "",
    priority: "medium",
    message: "",
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"))
    if (storedUser) {
      setUser({
        name: storedUser.name || "",
        phone: storedUser.phoneNumber || "",
      })
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // ✅ Word count function
  const getWordCount = (text) => {
    return text.trim().split(/\s+/).filter(Boolean).length
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const wordCount = getWordCount(form.message)

    if (wordCount === 0) {
      setError("❌ Message is required")
      return
    }

    if (wordCount > 500) {
      setError("❌ Message must be less than 500 words")
      return
    }

    setLoading(true)
    setError("")
    setSuccess("")

    try {
      await axios.post(
        "https://testing-demo.com/jaichand/mail/vchat-support.php",
        {
          name: user.name,
          phone: user.phone,
          category: form.category,
          priority: form.priority,
          message: form.message,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      )

      setSuccess("✅ Your request has been submitted.")
      setForm({ category: "", priority: "medium", message: "" })

    } catch (err) {
      console.error(err?.response?.data || err.message)
      setError("❌ Failed to submit request.")
    } finally {
      setLoading(false)
    }
  }

  const wordCount = getWordCount(form.message)

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-6 space-y-5">

        <div>
          <h2 className="text-2xl font-bold text-gray-800">💬 Help & Support</h2>
          <p className="text-sm text-gray-500">
            Facing an issue? Fill out the form and we’ll get back to you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Category */}
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          >
            <option value="">Select Issue Type</option>
            <option value="OTP Issue">OTP Issue</option>
            <option value="Account Issue">Account Issue</option>
            <option value="Bug Report">Bug Report</option>
            <option value="other">Other</option>
          </select>

          {/* Priority */}
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>

          {/* Message */}
          <textarea
            name="message"
            placeholder="Describe your issue..."
            value={form.message}
            onChange={handleChange}
            className="w-full border p-2 rounded h-28"
            required
          />

          {/* Word Counter */}
          <p className="text-xs text-gray-500">
            {wordCount} / 500 words
          </p>

          {/* Errors */}
          {error && <p className="text-red-500 text-sm">{error}</p>}
          {success && <p className="text-green-600 text-sm">{success}</p>}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#124d48] text-white py-2 rounded-lg"
          >
            {loading ? "Submitting..." : "Submit Request"}
          </button>

          {/* Back */}
          <button
            type="button"
            onClick={() => router.back()}
            className="w-full text-gray-500 text-sm"
          >
            ← Back
          </button>
        </form>
      </div>
    </div>
  )
}