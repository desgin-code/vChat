'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Loader from './components/Loader'
import api from './services/api'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const accessToken = localStorage.getItem('accessToken')

        if (accessToken) {
          router.replace('/chat')
          return
        }

        if (!accessToken) {
          router.replace('/login')
          return
        }

        const res = await api.post('/auth/refresh')

        if (res.data?.accessToken) {
          localStorage.setItem('accessToken', res.data.accessToken)
          router.replace('/chat')
        } else {
          router.replace('/login')
        }
      } catch (err) {
        router.replace('/login')
      }
    }

    // small splash delay (optional)
    const timer = setTimeout(checkAuth, 1000)

    return () => clearTimeout(timer)
  }, [router])

  return <Loader />
}
