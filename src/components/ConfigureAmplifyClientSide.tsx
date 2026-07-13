"use client";

import { Amplify } from "aws-amplify";

const userPoolId =
  process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;

const userPoolClientId =
  process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;

if (!userPoolId) {
  throw new Error(
    "Thiếu NEXT_PUBLIC_COGNITO_USER_POOL_ID trong .env.local"
  );
}

if (!userPoolClientId) {
  throw new Error(
    "Thiếu NEXT_PUBLIC_COGNITO_CLIENT_ID trong .env.local"
  );
}

Amplify.configure(
  {
    Auth: {
      Cognito: {
        userPoolId,
        userPoolClientId,
        loginWith: {
          email: true,
        },
      },
    },
  },
  {
    ssr: true,
  }
);

console.log("Cognito runtime config:", {
  userPoolId,
  userPoolClientId,
});

export default function ConfigureAmplifyClientSide() {
  return null;
}