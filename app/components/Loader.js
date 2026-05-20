'use client'
import React from 'react';

export default function Loader() {
  return (
    <div
      id="preloader"
      className="flex min-h-screen flex-col items-center justify-center bg-white"
    >
      <div className="flex flex-col items-center">
        <img
          src="/img/v-logo.png"
          alt="Logo"
          className="mb-3 h-20 w-auto"
        />

        <span className="text-sm text-gray-600">Loading...</span>

        <p className="mt-4 text-sm text-gray-700">
          Welcome To <b>vChat.AI.in</b>
        </p>
      </div>
    </div>
  );
}
