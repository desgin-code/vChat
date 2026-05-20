import React from "react";

const InnerLoader = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 xl:w-[400px] mx-auto">
      <div className="flex items-center justify-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-white animate-bounce [animation-delay:-0.3s]" />
        <span className="h-2.5 w-2.5 rounded-full bg-white animate-bounce [animation-delay:-0.15s]" />
        <span className="h-2.5 w-2.5 rounded-full bg-white animate-bounce" />
      </div>
    </div>
  );
};

export default InnerLoader;