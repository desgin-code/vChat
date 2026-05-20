'use client'
import React from 'react'
import Header from '../components/auth/Header'
import Footer from '../components/auth/Footer'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen xl:w-[400px] xl:m-auto flex flex-col bg-gray-100">
      <Header title="Privacy Policy" />

      <div className="flex-1 p-4">
        <div className="bg-white rounded-lg shadow-md p-5 space-y-4 text-sm text-gray-700">

          <section>
            <h2 className="font-semibold text-gray-900 mb-1">
              1. Information We Collect
            </h2>
            <p>
              We collect basic information such as your name, phone number,
              profile photo, language preferences, and chat messages to provide
              messaging services.
            </p>
          </section>

          <section>
            <h2 className="font-semibold text-gray-900 mb-1">
              2. Message Privacy
            </h2>
            <p>
              Your messages are private. We do not read or share your messages
              with third parties. Translation is performed automatically only to
              improve communication.
            </p>
          </section>

          <section>
            <h2 className="font-semibold text-gray-900 mb-1">
              3. Data Usage
            </h2>
            <p>
              Your data is used only to operate core features such as chat,
              contact syncing, language translation, and notifications.
            </p>
          </section>

          <section>
            <h2 className="font-semibold text-gray-900 mb-1">
              4. Data Security
            </h2>
            <p>
              We use secure servers and encryption where applicable to protect
              your personal data from unauthorized access.
            </p>
          </section>

          <section>
            <h2 className="font-semibold text-gray-900 mb-1">
              5. Account Deletion
            </h2>
            <p>
              You may request account deletion at any time. Once deleted, your
              data will be permanently removed from our systems.
            </p>
          </section>

          <section>
            <h2 className="font-semibold text-gray-900 mb-1">
              6. Changes to Policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time. Changes will
              be reflected inside the app.
            </p>
          </section>

          <section className="pt-2 text-xs text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </section>

        </div>
      </div>

      <Footer />
    </div>
  )
}