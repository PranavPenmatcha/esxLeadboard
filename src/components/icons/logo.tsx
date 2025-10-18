import React from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  width?: number;
  height?: number;
}

export default function Logo({
  className,
  size = "md",
  width,
  height,
}: LogoProps) {
  // Default sizes for the logo - maintaining aspect ratio (115:34)
  const sizeClasses = {
    sm: { width: 92, height: 27 }, // ~80% of original
    md: { width: 115, height: 34 }, // Original size
    lg: { width: 138, height: 41 }, // ~120% of original
  };

  const logoSize = sizeClasses[size];
  const finalWidth = width || logoSize.width;
  const finalHeight = height || logoSize.height;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={finalWidth}
      height={finalHeight}
      viewBox="0 0 115 34"
      fill="none"
      className={cn("h-auto w-auto", className)}
    >
      {/* Define the gradient */}
      <defs>
        <linearGradient id="brandGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="-0.44%" stopColor="#DDB67D" />
          <stop offset="99.56%" stopColor="#F4DDB4" />
        </linearGradient>
      </defs>

      {/* E - The colored blocks using brand gradient */}
      <path
        d="M14.2023 8.81226H7.10107V34.0001H14.2023V8.81226Z"
        fill="url(#brandGradient)"
      />
      <path
        d="M21.3039 0H14.2026V8.8122H21.3039V0Z"
        fill="url(#brandGradient)"
      />
      <path d="M7.10127 0H0V8.8122H7.10127V0Z" fill="url(#brandGradient)" />
      <path
        d="M28.4147 8.81226H21.3135V34.0001H28.4147V8.81226Z"
        fill="url(#brandGradient)"
      />
      <path
        d="M35.5007 0H28.3994V8.8122H35.5007V0Z"
        fill="url(#brandGradient)"
      />

      {/* S - The letter S using white for contrast */}
      <path
        d="M73.8238 21.6209C73.9521 22.6425 74.5816 23.4846 75.7164 24.151C76.8492 24.8174 78.4662 25.1496 80.5673 25.1496C82.2302 25.1496 83.6424 24.9682 84.802 24.6016C85.9616 24.2369 86.5434 23.6621 86.5434 22.8774C86.5434 21.8749 85.466 21.1455 83.3094 20.6891L76.4837 19.1577C72.6623 18.3004 70.7545 16.5857 70.7545 14.0155C70.7545 12.1748 71.6232 10.7923 73.3589 9.87005C75.0945 8.94969 77.2874 8.4895 79.9377 8.4895C82.7698 8.4895 85.0986 9.01461 86.928 10.0629C88.7555 11.1112 89.7773 12.6025 89.9974 14.5349L85.9674 14.6991C85.82 13.8417 85.2134 13.1161 84.1437 12.5242C83.076 11.9323 81.6178 11.6344 79.7712 11.6344C78.382 11.6344 77.2453 11.8215 76.3574 12.1958C75.4714 12.57 75.0275 13.0932 75.0275 13.7692C75.0275 14.7545 76.0589 15.4648 78.1256 15.9021L84.5131 17.2979C86.6697 17.7714 88.2579 18.4054 89.2817 19.1978C90.3055 19.9921 90.8164 21.0996 90.8164 22.5222C90.8164 24.4546 89.9074 25.9 88.0895 26.8586C86.2716 27.8152 83.763 28.2945 80.5635 28.2945C73.7473 28.2945 70.1555 26.1063 69.79 21.7298L73.82 21.6209H73.8238Z"
        fill="white"
      />

      {/* X - The letter X using white for contrast */}
      <path
        d="M114.998 27.9681H109.9L103.211 20.6911L96.4403 27.9681H91.6162L100.746 18.2031L92.2477 8.81995H97.3454L103.239 15.6864L109.38 8.81995H114.233L105.817 18.0923L115 27.9681H114.998Z"
        fill="white"
      />

      {/* E (second E) - The stylized E using gradient and white */}
      <path
        d="M53.4292 24.6302V19.8165H64.6695V16.6429H57.5931H49.1523V27.968H68.2326V24.6302H53.4292Z"
        fill="white"
      />
      <path
        d="M64.1414 7.03833L63.6859 8.81987H60.5381V7.03833H56.3263V8.81987H53.1804L52.7231 7.03833H49.1523V8.81987V9.54546V12.1576H67.7121V9.54546V8.81987V7.03833H64.1414Z"
        fill="url(#brandGradient)"
      />
    </svg>
  );
}
